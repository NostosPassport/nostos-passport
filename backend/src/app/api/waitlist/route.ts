import { after } from "next/server";

import { prisma } from "@/lib/db";
import { clientIp, ok, readJson, route } from "@/server/http";
import { sendWaitlistConfirmation } from "@/server/services/email-code";
import { joinWaitlist, waitlistConfirmationEnabled } from "@/server/services/waitlist";

export const dynamic = "force-dynamic";

/**
 * Public beta waitlist signup. Always answers the same way for a valid address, whether it is new, already on
 * the list, or caught by the honeypot, so nobody can use it to find out who has signed up.
 */
export const POST = route(async (req) => {
  const body = await readJson(req);
  const result = await joinWaitlist(prisma, body, { ip: clientIp(req) });

  if (result.created && result.email && waitlistConfirmationEnabled()) {
    const email = result.email;
    // Sent after the response so its timing can't reveal whether the address was new.
    after(() =>
      sendWaitlistConfirmation(email).catch((error: unknown) => {
        console.error("[waitlist] confirmation email failed", error instanceof Error ? error.message : error);
      }),
    );
  }

  const res = ok({ ok: true, message: "You're on the list. We'll email you when the beta opens." }, 202);
  res.headers.set("cache-control", "no-store");
  return res;
});
