# Website beta pass: summary

Branch `feat/website-beta`, cut from `feat/books`. Not pushed or merged. Nothing in `mobile/` changed.

## What changed

- **Waitlist backend**
  - Adds a `waitlist_signup` table (email unique, source `hero`, `footer` or `beta`, created_at) and a `waitlist_attempt` table for per-IP rate limiting. The migration is `20261129120000_waitlist_signup`, forward-only.
  - `POST /api/waitlist` validates the email and has a hidden honeypot field (`company`). It limits each connection to 8 tries an hour and rejects cross-origin posts.
  - It gives the same 202 answer whether the address is new, already listed or caught by the honeypot, so nobody can check who has signed up.
  - An optional confirmation email goes through the existing Resend helper when `WAITLIST_CONFIRMATION_EMAIL=true` (off by default). It is sent after the response so its timing reveals nothing.
  - Old attempts are pruned by the daily maintenance cron.
- **Landing page**: rebuilt around the idea of a passport you read by scrolling.
  - The hero has the headline, one line about Nostos and the waitlist, with "See how it works" as a quiet link.
  - Five numbered sections follow: the passport opens and stamps press onto its page, one stamp's anatomy, the gallery strip, collections as small books, and privacy on the passport's navy.
  - Then comes "Made for iPhone", showing the real reader on its marble, and the same signup again at the end.
- **`/beta`**: the same signup, what testers get, and a five-question FAQ.
- **Signup states**: each one is designed, with none using a browser alert.
  - typing
  - sending, with a spinner in the button
  - success: an "On the list" stamp presses onto a ticket and focus moves to the message
  - already on the list, remembered as a hash in this browser only, since the server never says
  - invalid email
  - rate limited
  - server error
- **Privacy page**: adds one sentence on waitlist emails and how to be removed.
- **Fonts and performance**
  - The app's Cormorant Garamond and Courier Prime are subset and self-hosted.
  - The stamp font is no longer preloaded.
  - Sections below the fold skip rendering until they are near the screen.
- **Motion**: scroll-linked CSS only, with no new dependencies. Only `transform` and `opacity` animate. With reduced motion, or in a browser without scroll timelines, everything is shown in place without animation.

## Main files

- **Backend:**
  - `prisma/schema.prisma`
  - `prisma/migrations/20261129120000_waitlist_signup/`
  - `src/server/services/waitlist.ts`
  - `src/app/api/waitlist/route.ts`
  - `src/server/services/email-code.ts`
  - `src/app/api/cron/maintenance/route.ts`
  - `.env.example`
- **Tests:**
  - `tests/integration/waitlist.test.ts`
  - `contracts.test.ts`, updated to register the new route
  - `setup.ts`, updated to clean up the new tables
- **Pages:**
  - `src/app/page.tsx`
  - `src/app/LandingPage.module.css`
  - `src/app/beta/`
  - `src/app/privacy/page.tsx`
  - `src/app/layout.tsx`
  - `src/app/globals.css`
- **Components:** `src/components/site/`, containing `WaitlistForm`, `Passport`, `DemoStamp`, `SiteChrome` and the fonts.
- **Assets:**
  - `public/landing/*.jpg`: illustrative stamp photos, generated
  - `public/nostos-mark.png`: a tight crop of the real logo
  - `public/paper-grain.png`
  - `public/reader-marble.jpg`: from the app
- **Docs:**
  - `docs/website-design-notes.md`: what was borrowed and why
  - `docs/website-screenshots/`

## Checks run

- `pnpm lint` and `pnpm typecheck` are clean. `pnpm test` passes all 40 files and 236 tests, including 10 new waitlist tests.
- I ran a production build locally on port 3012 and clicked through every signup state in headless Chrome. One real signup was stored once, the repeat showed "already on the list", and the error and rate-limit states were forced by intercepting the request.
- **Lighthouse** (local production build):

  | Page and device | Performance | Accessibility | Best practices | SEO |
  |---|---|---|---|---|
  | Home, desktop | 100 | 100 | 100 | 100 |
  | Beta, desktop | 100 | 100 | 100 | 100 |
  | Home, mobile | 90 | 100 | 100 | 100 |
  | Beta, mobile | 92 | 100 | 100 | 100 |

## Not met or not verified

- **Mobile performance is 90 to 92, short of the 95 target.** Real first paint was about 0.2 s. Lighthouse's simulated slow phone network is held back by Next's shared JavaScript of about 100 KB and the inline stamp artwork.
- **Copy to confirm before launch:**
  - "Is it free? Yes."
  - "You'll make your account in the app once the beta opens."
  - The three "what testers get" lines.

  These are reasonable, but they are product promises only you can make.
- The place names are invented. The stamp photos are AI-generated illustrations, not real visits.
- **Not tested:**
  - Safari and Firefox. Firefox has no scroll timelines yet, so it gets the still layout, which is designed and complete.
  - A real Resend send of the confirmation email, because no key was used.
  - Deploying the migration to preview or production.
