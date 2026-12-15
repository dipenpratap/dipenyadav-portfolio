# DESIGN.md — dipenyadav.com

Describes the design **as shipped** in `app/` (commit `3a7243b`) plus agreed rules for future changes.
Proposed changes are marked **[proposed]** and need the owner's go before they are built.

Sources: the site's own code (`app/globals.css`, `app/page.tsx`, `app/components/*`); the UI/UX Pro Max
skill (v2.15.0, project-local in `.claude/skills/ui-ux-pro-max`), used for checklists only; section layout
follows the common DESIGN.md format. Nothing here is borrowed from another brand's palette, fonts or look.
Impeccable was not installed, so none of this file comes from it (see the audit report).

## 1. Intent

A credibility-first, single-page profile for a founder-engineer. A reader should be able to answer three
questions in under a minute: what he built (Queuella), whether it is real (evidence), and how to reach him.
Every claim on the page must be checkable. If a claim can't be evidenced, it comes off the page; it does
not get more styling.

Mood: dark, quiet and technical in the hero and case study, then light and documentary for the
résumé sections. One warm accent.

## 2. Colour

| Token (`@theme`) | Value | Role |
|---|---|---|
| `--color-ink` | `#080f1a` | Hero, case study, contact, primary education card, footer base |
| `--color-ink-2` | `#0d1726` | Surfaces on ink (mockups) |
| `--color-brand` | `#e0513f` | Accent **on dark** only: eyebrows, bullets, focus ring |
| `--color-brand-deep` | `#c0392b` | Accent **on light** and primary buttons; hover `#a93226` |
| body bg | `#f7f8fa` | Light sections |
| footer | `#050a10` | Footer |
| white alphas | `/90 /80 /75 /70 /65 /60 /55` | Text tiers on ink; never below `/55` for text |
| gray-200/600/700/900 | Tailwind | Borders and text tiers on light |

Contrast rules:
- Use `brand` on dark and `brand-deep` on light. `brand` on `#f7f8fa` is below 4.5:1, so it is never used there for text.
- Body text on ink is `white/70` or stronger. Captions can go down to `white/55` (about 6:1 on ink) and no lower.

## 3. Typography

- UI / headings / labels: `--font-sans` = Arial, Helvetica (system, zero font download).
- Body copy: `--font-serif` = Georgia (set on `body`).
- Display: `clamp(32px, 6vw, 58px)` extrabold, `leading-[1.05]`, `tracking-tight` (h1).
  Section display `clamp(26px, 4.5vw, 40px)`. Contact `clamp(28px, 5vw, 46px)`.
- Eyebrows / section labels: 11px, bold, uppercase, `tracking-[0.14em]`, brand colour + 1px gradient rule.
- Body: 14–16px, `leading-relaxed`.
- Minimum text size: 12px for readable text (stat labels 12.5px, captions 12px). Uppercase bold
  eyebrows and labels may be 11px. Text inside the illustrative mockups (`role="img"`) is exempt.

## 4. Layout

- Single column, `max-w-[960px]`, `px-4 sm:px-6` (`WRAP`).
- Section rhythm: `py-12` to `py-24`. Dark/light bands alternate: hero (ink) → case study (ink) →
  competencies, experience, skills, education, certs (light) → contact (ink) → footer.
- Grids: 2-up at `sm`/`md`; 3-up for the "what was built" cards at `lg`.
- Experience is a vertical timeline (`ol`) with a gradient spine. The current role gets a filled brand dot.
- Anchors offset by `scroll-padding-top: 4.5rem` for the fixed nav.

## 5. Components

- **Nav**: fixed, transparent over the hero, `bg-ink/95 + blur` after 40px of scroll. Mobile menu at
  44×44 tap target, closes on Escape.
- **Buttons**: primary is `brand-deep` fill, 13.5px bold, `rounded-lg`, `px-6 py-3`. Ghost is a `white/30`
  border. External links show `↗` (aria-hidden) and say "(opens in a new tab)" to screen readers.
- **Stat tiles** (`dl`): `white/5` fill, `white/10` border, `rounded-xl`, value first visually.
- **Cards**: `rounded-xl` / `rounded-2xl`, 1px border (`white/10` dark, `gray-200` light), `bg-white/5` on dark.
- **Chips**: competencies are `rounded-full` pills; skills are `rounded-md` gray tags.
- **Mockups**: CSS-built illustrative UI with `role="img"` + descriptive label and a visible
  "Illustrative, no real customer data" caption. Placeholder names stay generic ("Guest A").
- **Cert cards**: ink card with Credly badge and link. Expiry is stated in text when a badge has lapsed.

## 6. Motion

All of it is decoration, and all of it switches off cleanly:
- Scroll reveal (`data-reveal`): opacity + 22px rise, 0.7s, staggered 70ms by `--i`. Only applied when
  `scripting: enabled` **and** `prefers-reduced-motion: no-preference`, so no-JS users see content.
- Magnetic buttons, card tilt (max ~6°) and the cursor glow run only with a fine pointer and no reduced motion.
  They are rAF-batched and transform-only.
- Hero canvas (pipeline graph): loaded idle, desktop (≥768px) only, skipped under reduced motion.
- The canvas loop and particle timer pause when the hero is offscreen or the tab is hidden.

## 7. Accessibility baseline (keep)

Skip link; one `h1`; ordered heading tree; `:focus-visible` 2px brand outline; `lang="en"`; alt text
on the headshot; decorative images `alt=""`; `aria-expanded`/`aria-controls` on the menu.

Pre-ship checklist (adapted from UI/UX Pro Max):
- [ ] Text contrast ≥ 4.5:1 (≥ 3:1 for ≥ 24px or ≥ 18.66px bold)
- [ ] Visible focus on every interactive element; tab order matches visual order
- [ ] `prefers-reduced-motion` honoured for every animation
- [ ] Check at 375, 768, 1024 and 1440px widths
- [ ] Use SVG icons, never emoji
- [ ] Every new external link says it opens a new tab
- [ ] Every number or claim on the page has a source the owner has confirmed

## 8. Content rules

- Only show numbers that are evidenced (repo, live product, Credly, owner confirmation).
- State expiry or status ("Not yet certified", "Expired Oct 2023") rather than hiding it.
- Name customers only with their written consent.
- Sample UI uses generic placeholders, never real customer names.

## 9. Do / Don't

Do: one accent; dark for narrative, light for record; system fonts; evidence beside claims.
Don't: add a second accent hue; add webfonts without a reason; add motion that hides content
when JS is off; use stock "tech" imagery; add long lists of keywords with no proof behind them.

## 10. What the tools suggested, and what was kept

UI/UX Pro Max (`--design-system`, query "personal portfolio founder engineer dark editorial") suggested:
- Pattern "scroll-triggered storytelling" (hook → problem → journey → solution → CTA). **Partly kept.**
  The case study runs problem → what I did → built → highlights → CTA, and ends with two CTAs
  (visit queuella.com / talk to me).
- Style "Brutalism", monochrome + blue `#2563EB`, Caveat/Quicksand fonts, 0px radius, no transitions.
  **Rejected.** That would replace the site's existing identity, handwritten fonts hurt credibility for
  an engineering audience, and it adds font downloads.
- Pre-delivery checklist. **Kept** (section 7).
