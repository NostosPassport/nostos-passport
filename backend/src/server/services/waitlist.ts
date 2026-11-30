import { z } from "zod";

import type { Db } from "@/lib/db";
import { ServiceError, tooMany } from "@/server/errors";

export const WAITLIST_SOURCES = ["hero", "footer", "beta"] as const;
export type WaitlistSource = (typeof WAITLIST_SOURCES)[number];

const ATTEMPT_WINDOW_MS = 60 * 60_000;
const MAX_ATTEMPTS_PER_IP = 8;
const ATTEMPT_RETENTION_MS = 24 * 60 * 60_000;

// Deliberately plain: one @, something before it, a dotted domain after it, no spaces. Anything stricter rejects real addresses.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const waitlistInput = z
  .object({
    email: z.string().max(320),
    source: z.enum(WAITLIST_SOURCES).catch("hero"),
    // Honeypot. Real people never see or fill this field; most form-filling bots do.
    company: z.string().max(500).optional(),
  })
  .strip();

export type WaitlistInput = z.input<typeof waitlistInput>;

export function normalizeWaitlistEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  if (email.length < 3 || email.length > 254 || !EMAIL_SHAPE.test(email)) return null;
  return email;
}

export const invalidEmail = () => new ServiceError(400, "invalid_email", "That doesn't look like an email address.");

/**
 * Adds an email to the beta waitlist.
 *
 * The result never says whether the address was already on the list, so the endpoint can't be used to check
 * who has signed up. `created` is for the caller's own follow-up (an optional confirmation email sent after the
 * response) and must not change the response.
 */
export async function joinWaitlist(
  db: Db,
  raw: unknown,
  ctx: { ip: string; now?: Date },
): Promise<{ accepted: true; created: boolean; email: string | null }> {
  const input = waitlistInput.safeParse(raw);
  if (!input.success) throw invalidEmail();

  const now = ctx.now ?? new Date();
  const ip = ctx.ip.slice(0, 64) || "unknown";

  await db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`waitlist:${ip}`}))`;
    const recent = await tx.waitlistAttempt.count({ where: { ip, createdAt: { gt: new Date(now.getTime() - ATTEMPT_WINDOW_MS) } } });
    if (recent >= MAX_ATTEMPTS_PER_IP) throw tooMany("Too many tries from this connection. Try again in an hour.");
    await tx.waitlistAttempt.create({ data: { ip, createdAt: now } });
  });

  // A filled honeypot gets the same answer as a real signup and stores nothing.
  if (input.data.company?.trim()) return { accepted: true, created: false, email: null };

  const email = normalizeWaitlistEmail(input.data.email);
  if (!email) throw invalidEmail();

  const { count } = await db.waitlistSignup.createMany({
    data: [{ email, source: input.data.source, createdAt: now }],
    skipDuplicates: true,
  });
  return { accepted: true, created: count === 1, email };
}

export function waitlistConfirmationEnabled(): boolean {
  return process.env.WAITLIST_CONFIRMATION_EMAIL?.trim().toLowerCase() === "true";
}

export async function pruneWaitlistAttempts(db: Db, now = new Date()): Promise<number> {
  const { count } = await db.waitlistAttempt.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - ATTEMPT_RETENTION_MS) } } });
  return count;
}
