# DESIGN.md — dipenyadav.com

The design system for the "refined current look" (branch `feature/portfolio-refine-look`).
Same identity as before (ink, one red accent, the data-flow hero), with less decoration and a clearer hierarchy.

Sources: the site's own code; UI/UX Pro Max v2.15.0 (project-local skill in `.claude/skills/ui-ux-pro-max`);
Impeccable's published craft guidance (`skill/reference/craft-floor.md`, `mode-persuade.md`), read from source
without installing it. The section layout follows the common DESIGN.md format. Nothing here is taken from another
brand's palette, fonts or look.

## 1. Intent

A credibility-first, single-page profile for a founder-engineer. Within a minute a reader should know what he
built (Queuella), whether it is real (customers, evidence) and how to reach him. Every claim must be checkable.
Unverifiable claims come off the page; they do not get styled more loudly.

## 2. Colour

| Token | Value | Role |
|---|---|---|
| `ink` | `#080f1a` | Hero, case study, contact |
| `ink-2` | `#0d1726` | Surfaces on ink (mockups) |
| `brand` | `#e0513f` | Accent **on dark**: bullets, focus ring, live dot |
| `brand-deep` | `#c0392b` | Accent **on light**, primary buttons; hover `#a93226` |
| `paper` | `#f7f8fa` | Light sections |
| footer | `#050a10` | Footer |

Text on ink: `white` for headings, `white/80`–`/70` for body, `white/60`–`/55` for meta only.
Text on paper: `gray-950` headings, `gray-700` body, `gray-600` meta. Use `brand` on dark only and
`brand-deep` on light only.

## 3. Typography

- One family: **Geist**, self-hosted through `next/font/google` (downloaded at build, served from the site,
  no third-party request at runtime). Fallback is the system UI stack.
- Display (h1): `clamp(36px, 6vw, 64px)`, weight 600, `-0.03em`, `max-width: 18ch`, `text-wrap: balance`.
- Case-study title: `clamp(30px, 4.6vw, 48px)`, `max-width: 24ch`.
- Section heading (h2): `clamp(26px, 3.6vw, 36px)`, 600, `-0.02em`.
- Subheading (h3): 17–20px, 600.
- Body: 15.5–18px, `leading-relaxed`, measure capped at `max-w-prose` (about 65–75ch).
- Meta: 13–14px. Nothing readable below 13px; the illustrative mockups (`role="img"`) are exempt.
- Dates and figures use tabular numerals (`.tnum`).
- No eyebrows or kicker labels above headings, and no section numbers.

## 4. Layout

- Single column, `max-w-[1040px]`, `px-5 sm:px-8`.
- Section rhythm: `pt/pb` 16–28 (64–112px); more space above a heading than below it.
- Structure comes from **hairline rules** (`border-white/10` on dark, `border-gray-200` on light), not boxes:
  the customer row, the "What I built" definition list, experience rows, skills, degrees and certificates.
- Experience: two columns on desktop (period and location | role, company, bullets), stacked on mobile.
- Skills: category | comma list rows, two columns on desktop.

## 5. Components

- **Nav**: fixed; transparent over the hero, `ink/95` with blur after 40px of scroll.
  The mobile menu has a 44px tap target and closes on Escape.
- **Buttons**: 15px semibold, `rounded-lg`, `px-5 py-3`. Primary is a `brand-deep` fill. The secondary on dark
  is a `white/25` border with a `white/5` hover fill.
- **External links**: an SVG arrow (`ExternalArrow`) plus a screen-reader "(opens in a new tab)" (`NewTab`). No unicode glyph icons.
- **Headshot**: circle, 1px `white/15` border, soft offset shadow. No coloured glow halo.
- **Mockups**: CSS-built illustrative UI, `role="img"` with a description, and a visible
  "Illustrative, no real customer data" caption. Generic placeholder names only.
- **Elevation**: a border or a shadow, never both.

## 6. Motion

The owner chose a layered, motion-forward site on 2026-12-15, overriding the earlier "one motion moment" rule.
Three layers tell one story: a data engineer whose stack became a product.

1. **Journey hero** (`JourneyScene` + `diorama.ts`, three.js, 360svh sticky). As you scroll, the 3D pipeline
   graph (Kafka → Glue → Redshift…) morphs into an isometric architectural-model diorama of a Queuella floor
   (check-in kiosk and queue lane, service desk and screens, checkout counter with POS and reader). The diorama
   assembles piece by piece, with shadows, live wall screens and walking figures. Captions cross-fade from "Six years of data pipelines…" to
   "…became a product that runs the floor." The camera follows the cursor. Loads when the browser is idle,
   pauses offscreen or in a hidden tab, caps DPR at 2, and uses fewer particles under 768px.
2. **Product stage** (`ProductStage`, CSS 3D driven by `--step` and `--tw` from `ScrollProgress`). One device
   changes shape as you scroll: lobby tablet → countertop POS on a stand, with a card reader → staff iPhone, with
   a push notification. It twists in 3D between shapes and holds on each one. A numbered step list with a
   progress rail tracks the active step.
3. **Micro-interactions** (`Interactions`, `Cursor`). Blur-up scroll reveals, magnetic CTAs, card tilt,
   a hero cursor glow, a word-by-word headline rise, and a brand cursor (dot plus lerped ring) on fine
   pointers only.

Reduced motion: the journey collapses to the static hero, the stage shows the assembled layout with every
caption, there are no reveals, and the cursor stays native. Without JS, all content renders.

## 7. Accessibility baseline

Skip link; one `h1`; every section is labelled by its own `h2`; `:focus-visible` 2px brand outline; `lang="en"`;
alt text on the headshot; `alt=""` on decorative badges; `aria-expanded`/`aria-controls` on the menu; content
renders without JavaScript.

Pre-ship checklist:
- [ ] Contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text
- [ ] Visible focus on every interactive element; tab order matches visual order
- [ ] `prefers-reduced-motion` honoured
- [ ] Checked at 375, 768, 1024 and 1280px+, with no horizontal overflow
- [ ] SVG icons only
- [ ] Every external link announces that it opens a new tab
- [ ] Every number or claim has a source the owner has confirmed

## 8. Content rules

- Show only evidenced numbers (repo, live product, Credly, owner confirmation).
- State status plainly ("Not yet certified", "Expired Oct 2023").
- Name customers only with consent (the four listed were approved 2026-12-15).
- Illustrative UI uses generic placeholders.

## 9. Do / Don't

Do: one accent; dark for the narrative, light for the record; motion that carries the story, never decoration;
evidence beside claims.
Don't: rows of hero stat tiles, eyebrow labels, gradient text, glow halos,
glyph icons, a second accent hue, more fonts.

## 10. How the tools shaped this

- **UI/UX Pro Max**:
  - Kept: line length 65–75ch, `text-wrap: balance` on headings with a bounded measure, line height 1.5–1.75,
    social proof before the call to action (the "In production" row sits before
    the case-study buttons), and its pre-delivery checklist.
  - Rejected: its suggested "Brutalism" style, blue accent and Caveat/Quicksand fonts. They would replace the
    site's identity and hurt credibility.
- **Impeccable** (guidance read from source; the CLI was not installed because its installer registers browser
  hosts and writes to `~/.impeccable`):
  - Adopted: no eyebrows, no hero stat template, no glyph icons, a self-hosted typeface instead of a platform display face, tabular numerals,
    and more space above headings than below.
- **awesome-design-md**: section structure only.
- **Overridden by the owner (2026-12-15)**: both tools' "minimal motion" advice. The owner asked for 3D,
  scroll animation and micro-interactions everywhere, including on mobile.
