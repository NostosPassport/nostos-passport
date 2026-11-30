# Website design notes

The public site should feel like a well-made passport or travel journal: paper, print, stamps and page turns. It should be calm, a little nostalgic and never techy. These notes record what we borrowed from the sites on [minimal.gallery/tag/ai](https://minimal.gallery/tag/ai/), what we left out, and the rules the page follows.

## What we borrowed, and why

1. **One display line and one action (Microsoft AI, Sunday).** Both open with one confident headline, one sentence that says what the product is, and one primary action. Sunday puts its beta status in the eyebrow ("Beta launching late 2026").
   - We kept "Your life, in places." large in the app's Cormorant Garamond.
   - We put "Private beta for iPhone" in the eyebrow.
   - We made the waitlist field the only primary action. "See how it works" is a quiet text link under it.

2. **Numbered sections that read like a table of contents (Sunday's "Contents", Spek's 01 / 02 / 03).** Each section of the landing page has a roman-numeral kicker set in the typewriter face: I. The passport, II. A stamp, III. The gallery, IV. Collections, V. Privacy. Lists inside sections use 01 to 04 numbering. This makes the page read like a printed journal rather than a feature grid, and it avoids three identical feature cards.

3. **Dated, uppercase, typewriter labels (Letta's research index).** Letta tags entries with "OCT 2026" style labels. We use the same idea for captions such as "FLORENCE, MAY" and "ROME, JUNE". It suits a passport, where every page is a dated entry.

4. **Real product imagery instead of illustration (Ponder, Causal).** Both show the actual product instead of abstract art.
   - Every stamp on the page is drawn by the same renderer the app and shared collection pages use.
   - The phone shows the real reader layout on the app's own marble background.
   - The photos inside the stamps are illustrative, but the frames, inks and typography are the product's.

5. **Motion that explains the product (taken from the brief's bar; most of the gallery sites are static).** There is one scroll-linked idea per screen:
   - The passport opens.
   - Stamps press onto the page as the matching memory appears beside it.
   - The gallery strip slides past.
   - The collection books fan out.
   - The waitlist success state stamps "On the list" onto a ticket.

## What we deliberately did not take

- **Melius:** the promo banner, orbiting image tiles and pricing toggles. They are busy and salesy, the opposite of calm.
- **Dark grounds and gradients:** the dark hero grounds on several sites. The only dark section is the privacy page, in the passport's own navy, as a flat colour.
- **Boxed newsletter forms in the footer:** the bottom signup is the same form as the hero, centred, with its own headline.

## Rules the page follows

- **Colour:** paper `#F3EFE5`, `#F7F4EE` and `#EEE9DD`, ink `#171714`, and one accent, electric blue `#123BFF`. Navy `#1D2F63` and a muted foil `#C9BC98` appear only on passport and collection covers and the privacy section.
- **Type:**
  - Cormorant Garamond for display.
  - Courier Prime for small labels.
  - The system sans for reading.
  - The two app faces are subset to Latin and self-hosted from `src/components/site/fonts/`.
- **Motion:**
  - Only `transform` and `opacity` animate.
  - Scroll-linked effects use CSS `animation-timeline` with no JavaScript, and no motion library was added.
  - Browsers without scroll timelines, and anyone who asks for reduced motion, get a complete static layout: the passport is open, the stamps are in place and every caption is visible.
- **Copy:** short and concrete, and about moments (the booth where your first date ran long) rather than features. No claims we can't stand behind. The place names are invented.
