import { afterEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { POST as waitlistRoute } from "@/app/api/waitlist/route";
import { POST as cronRoute } from "@/app/api/cron/maintenance/route";
import { joinWaitlist, normalizeWaitlistEmail, pruneWaitlistAttempts } from "@/server/services/waitlist";

const nextAfter = vi.hoisted(() => ({ calls: [] as Array<() => unknown> }));
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, after: (task: () => unknown) => { nextAfter.calls.push(task); } };
});

let ipCounter = 0;
function post(body: unknown, headers: Record<string, string> = {}) {
  ipCounter += 1;
  return new Request("http://localhost/api/waitlist", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${ipCounter % 250}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

afterEach(() => {
  nextAfter.calls.length = 0;
  delete process.env.WAITLIST_CONFIRMATION_EMAIL;
});

describe("beta waitlist", () => {
  it("stores a normalized email with its source", async () => {
    const res = await waitlistRoute(post({ email: "  Ada@Example.COM ", source: "beta" }), undefined);
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({ ok: true, message: "You're on the list. We'll email you when the beta opens." });
    const rows = await prisma.waitlistSignup.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ email: "ada@example.com", source: "beta" });
  });

  it("answers a repeat signup exactly like a new one and keeps one row", async () => {
    const first = await waitlistRoute(post({ email: "repeat@example.com", source: "hero" }), undefined);
    const second = await waitlistRoute(post({ email: "REPEAT@example.com", source: "footer" }), undefined);
    expect(second.status).toBe(first.status);
    expect(await second.json()).toEqual(await first.json());
    const rows = await prisma.waitlistSignup.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.source).toBe("hero");
  });

  it("rejects addresses that aren't emails", async () => {
    for (const email of ["", "plainaddress", "a@b", "two words@example.com", "a@@example.com", `${"x".repeat(250)}@example.com`]) {
      const res = await waitlistRoute(post({ email, source: "hero" }), undefined);
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ error: "invalid_email" });
    }
    const missing = await waitlistRoute(post({ source: "hero" }), undefined);
    expect(missing.status).toBe(400);
    const notJson = await waitlistRoute(post("not json"), undefined);
    expect(notJson.status).toBe(400);
    expect(await prisma.waitlistSignup.count()).toBe(0);
  });

  it("falls back to hero for an unknown source", async () => {
    await waitlistRoute(post({ email: "src@example.com", source: "<script>" }), undefined);
    expect((await prisma.waitlistSignup.findFirstOrThrow()).source).toBe("hero");
  });

  it("pretends to accept a filled honeypot but stores nothing", async () => {
    const res = await waitlistRoute(post({ email: "bot@example.com", source: "hero", company: "Acme Bots" }), undefined);
    expect(res.status).toBe(202);
    expect(await res.json()).toMatchObject({ ok: true });
    expect(await prisma.waitlistSignup.count()).toBe(0);
  });

  it("rate limits one connection after a handful of tries", async () => {
    const headers = { "x-forwarded-for": "203.0.113.9" };
    const statuses: number[] = [];
    for (let i = 0; i < 10; i += 1) {
      const res = await waitlistRoute(post({ email: `burst${i}@example.com`, source: "hero" }, headers), undefined);
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 8).every((status) => status === 202)).toBe(true);
    expect(statuses.slice(8)).toEqual([429, 429]);
    expect(await prisma.waitlistSignup.count()).toBe(8);
    // Another connection is unaffected.
    const other = await waitlistRoute(post({ email: "other@example.com", source: "hero" }, { "x-forwarded-for": "203.0.113.10" }), undefined);
    expect(other.status).toBe(202);
  });

  it("rejects cross-origin posts", async () => {
    const res = await waitlistRoute(post({ email: "x@example.com", source: "hero" }, { origin: "https://evil.example", host: "localhost" }), undefined);
    expect(res.status).toBe(403);
    expect(await prisma.waitlistSignup.count()).toBe(0);
  });

  it("queues a confirmation email only when the flag is on and the address is new", async () => {
    await waitlistRoute(post({ email: "quiet@example.com", source: "hero" }), undefined);
    expect(nextAfter.calls).toHaveLength(0);

    process.env.WAITLIST_CONFIRMATION_EMAIL = "true";
    await waitlistRoute(post({ email: "loud@example.com", source: "hero" }), undefined);
    expect(nextAfter.calls).toHaveLength(1);
    await waitlistRoute(post({ email: "loud@example.com", source: "hero" }), undefined);
    expect(nextAfter.calls).toHaveLength(1);
  });

  it("prunes old attempts from the maintenance cron", async () => {
    const now = new Date("2026-11-29T12:00:00Z");
    await joinWaitlist(prisma, { email: "old@example.com", source: "hero" }, { ip: "192.0.2.1", now: new Date(now.getTime() - 2 * 86_400_000) });
    await joinWaitlist(prisma, { email: "new@example.com", source: "hero" }, { ip: "192.0.2.1", now });
    expect(await pruneWaitlistAttempts(prisma, now)).toBe(1);
    expect(await prisma.waitlistAttempt.count()).toBe(1);
    expect(await prisma.waitlistSignup.count()).toBe(2);

    const realSecret = process.env.CRON_SECRET;
    process.env.CRON_SECRET = "integration-cron-secret-0000";
    try {
      const res = await cronRoute(new Request("http://localhost/api/cron/maintenance", { method: "POST", headers: { authorization: "Bearer integration-cron-secret-0000" } }));
      expect(res.status).toBe(200);
    } finally {
      if (realSecret === undefined) delete process.env.CRON_SECRET;
      else process.env.CRON_SECRET = realSecret;
    }
  });

  it("normalizes emails conservatively", () => {
    expect(normalizeWaitlistEmail(" Mixed.Case+tag@Example.co.uk ")).toBe("mixed.case+tag@example.co.uk");
    expect(normalizeWaitlistEmail("no-at-sign")).toBeNull();
  });
});
