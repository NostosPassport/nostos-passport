-- Early-access beta waitlist for the public website (forward-only).
CREATE TABLE "waitlist_signup" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_signup_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "waitlist_signup_source_check" CHECK ("source" IN ('hero', 'footer', 'beta')),
    CONSTRAINT "waitlist_signup_email_check" CHECK ("email" = lower("email") AND char_length("email") BETWEEN 3 AND 254)
);

CREATE UNIQUE INDEX "waitlist_signup_email_key" ON "waitlist_signup"("email");
CREATE INDEX "waitlist_signup_created_at_idx" ON "waitlist_signup"("created_at");

-- Per-IP attempts, used only for rate limiting and pruned by the daily maintenance cron.
CREATE TABLE "waitlist_attempt" (
    "id" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_attempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "waitlist_attempt_ip_created_at_idx" ON "waitlist_attempt"("ip", "created_at");
CREATE INDEX "waitlist_attempt_created_at_idx" ON "waitlist_attempt"("created_at");
