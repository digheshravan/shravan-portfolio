---
name: Shravan Dige Portfolio
description: An annotated-document portfolio on a near-black field. Every claim carries a small citation mark that resolves to its evidence; behind the page, rows, nodes, links and layers rebuild each project's pipeline. One vermilion accent, reserved for the marks.
colors:
  ground: "#08080A"
  ground-soft: "#0D0D12"
  ground-lift: "#121219"
  ink: "#F2EFE9"
  ink-muted: "rgba(242, 239, 233, 0.64)"
  ink-quiet: "rgba(242, 239, 233, 0.56)"
  ink-faint: "rgba(242, 239, 233, 0.50)"
  mark: "rgba(242, 239, 233, 0.22)"
  hairline: "rgba(242, 239, 233, 0.10)"
  hairline-strong: "rgba(242, 239, 233, 0.18)"
  accent: "#E0472C"
  accent-ink: "#E9674B"
typography:
  display:
    fontFamily: "Fraunces, 'Playfair Display', Georgia, serif"
    fontSize: "clamp(3.1rem, 14.4vw, 13.5rem)"
    fontWeight: 400
    lineHeight: 0.88
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Fraunces, 'Playfair Display', Georgia, serif"
    fontSize: "min(clamp(2.2rem, 6.2vw, 5rem), 12.5vw)"
    fontWeight: 500
    letterSpacing: "-0.055em"
    lineHeight: 0.98
  headline:
    fontFamily: "Fraunces, 'Playfair Display', Georgia, serif"
    fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)"
    fontWeight: 500
    letterSpacing: "-0.035em"
    lineHeight: 1.02
  body:
    fontFamily: "'Inter Tight', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1rem, 1.15vw, 1.08rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.02em"
  micro:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    letterSpacing: "0.02em"
  quote:
    fontFamily: "'Instrument Serif', Georgia, serif"
    fontSize: "clamp(1rem, 1.5vw, 1.2rem)"
    fontStyle: normal
    lineHeight: 1.5
  cite:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    color: "{colors.accent-ink}"
spacing:
  gutter: "clamp(20px, 4.2vw, 72px)"
  section: "clamp(6rem, 14vh, 12rem)"
  maxWidth: "1600px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "6px"
    padding: "0.95em 1.6em"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "6px"
    padding: "0.95em 1.6em"
  chip:
    textColor: "{colors.ink-muted}"
    typography: "{typography.micro}"
    rounded: "6px"
    padding: "0.42em 0.85em"
  pill:
    typography: "{typography.micro}"
    rounded: "6px"
    padding: "0.3em 0.7em"
  citation-note:
    textColor: "{colors.ink-quiet}"
    fontSize: "0.8125rem"
  case-frame:
    backgroundColor: "{colors.ground-soft}"
    rounded: "22px"
    padding: "clamp(1.6rem, 3vw, 2.8rem)"
---

# Design System: Shravan Dige Portfolio

> Current as of commit `40a23d9` (December 2026), after the "unslop" craft pass
> and the second Apple-HIG audit. Where this file and the code disagree, the
> code wins. Fix this file.

## Overview

**Direction**

- **Product:** a software and AI portfolio showing systems that read and reason
  over real documents (PetPal AI, DocMind, the IPO Prospectus Risk Decoder),
  plus full-stack products.
- **Character:** exact, studious, quietly confident.
- **World:** annotated documents: footnotes, citations, margins, the evidence
  behind a claim.
- **Moments:** the hero's 3D "Living System Layers", and each project's
  pipeline rebuilding in 3D as it scrolls.
- **Signature:** the **citation mark**. A small accent-coloured number sits
  beside a claim and resolves to a note that links to the evidence.

The underlying thesis is unchanged from V2, **"Complexity → System"**. Every
project takes something dense and unstructured and makes it usable. The 3D
layer argues that visually; the citation marks argue it in the copy, where
each claim points at its proof.

**Key characteristics**

- Near-black ground, warm off-white ink, hairlines. Quiet chrome.
- One accent, owned almost entirely by the citation marks.
- Sentence case everywhere. Headings at weight 500. No italics.
- A Didone-class display serif for the name and headlines, a humanist sans for
  text, and mono for data.
- One short entrance per element. Hover changes color only. No glows, grain,
  parallax, magnetism, lifts or looping decoration.
- The 3D is architecture, never ambient decoration (ADR-0011).

## Colors

### Accent

- **Accent** (`#E0472C`, 4.78:1 on ground) and **Accent Ink** (`#E9674B`,
  6.09:1, used for small text).
- **Reserved uses, and nothing else:**
  1. **Citation marks** (`.cite`): the main job.
  2. The "available" status dot (`.dot`) on the Contact kicker.
  3. The keyboard focus ring (`:focus-visible`) and `::selection`.
  4. The active pipeline step in Work.
  5. The resolved fraction of the 3D system (`scene.active` → `uAccent`).
- The rest of the chrome is neutral: pills (including "Flagship" and
  "Technical Internship"), list bullets, badges, the scroll-progress bar, nav
  dots, skill-row rules and hover states.
- Known leftovers outside `<main>`: the cursor label and the preloader counter
  still tint toward the accent. They are acceptable but under review.

### Neutral

- **Ground** `#08080A`; **Ground Soft** `#0D0D12`; **Ground Lift** `#121219`.
  Surfaces are separated by tone, not by shadow.
- **Ink** `#F2EFE9`: headlines, primary text, and the primary button's fill.
- **Ink Muted** (64%), **Ink Quiet** (56%), **Ink Faint** (50%): the text
  ramp. On screens at or below 900px these rise to 82%, 76% and 70%. 0.485 is
  the lowest alpha that clears 4.5:1 on this ground.
- **Mark** (22%): decorative marks only, never text.
- **Hairline** (10%) and **Hairline Strong** (18%): separators, chip and card
  borders.
- `color-scheme: dark` is set on `:root`. The site is dark only, by choice.

### Named rules

**The Evidence-Colour Rule.** The accent marks *evidence*, meaning a citation
or the focused or active thing. Adding a new accent use needs a reason
rooted in that meaning. This supersedes ADR-0014's "resolved" framing in
practice; a new ADR should record it.

**The Monochrome Chrome Rule.** Nav, rails, rules, cards, chips, pills and
buttons are greyscale at rest and on hover.

## Typography

| Role | Family | Size | Weight | Notes |
|---|---|---|---|---|
| Display | Fraunces | `clamp(3.1rem, 14.4vw, 13.5rem)` | 400 | The name only, per-glyph masks, tracking −0.015em, the one uppercase display exception |
| Title | Fraunces | `min(clamp(2.2rem, 6.2vw, 5rem), 12.5vw)` | 500 | Section headings (`SectionHead`); the `12.5vw` cap keeps the longest word on a phone at 200% text |
| Headline | Fraunces | `clamp(1.8rem, 3.2vw, 2.8rem)` | 500 | Case-study titles, skill groups, contact title (larger) |
| Body | Inter Tight | 16–17px (`1rem`–`1.0625rem`, fluid) | 400 | Hero lede 17px; cards, blurbs, summaries ≥ 16px |
| Note | Inter Tight | `0.8125rem` (13px) | 400 | Citation notes |
| Label | JetBrains Mono | `0.75rem` (12px) | 400 | Information: dates, metric names, project kind, menu footer |
| Micro | JetBrains Mono | `0.6875rem` (11px, `--t-micro`) | 400 | The floor. Chips, pills, nav links, eyebrow, purely decorative mono |
| Quote | Instrument Serif | `clamp(1rem, 1.5vw, 1.2rem)` | 400 | The experience judgment callout, upright |
| Cite | JetBrains Mono | 11px | 500 | `tabular-nums`, Accent Ink, superscript beside a claim |

### Named rules

- **Sentence case everywhere.** No uppercase, wide-tracked labels. Mono
  tracking is `0.02em`.
- **Hierarchy comes from size and colour, not weight.** Headings sit at 500
  (the nav monogram at 600). Nothing is 700 or heavier.
- **No italics.** `em, i { font-style: normal }` globally. Emphasis is colour:
  `--fg` against `--fg-2` (for example `.hero__claim`).
- **No text below 11px.** Small text never gets negative tracking.
- **Mono means data.** JetBrains Mono appears only on measurements,
  identifiers, dates, stack names and citation numerals.
- **Numbers mean citations.** Decorative indices (`01`–`04` on sections and
  skill rows, zero-padded counts) were removed so a numeral on this site reads
  as a footnote. Stats use plain figures ("4", not "04").

## The citation system (signature)

Implemented in `src/components/Cite.jsx` and styled by `.cite` and `.notes` in
`base.css`.

- **Mark:** `<Cite n={1} />` renders `<sup class="cite" aria-hidden>`.
- **Note:** `<Note n claim note href />` renders the numeral again, then a link.
  - `#section` links go through `scrollToSection()`, which smooth-scrolls and
    moves keyboard focus to the section.
  - External links open in a new tab with a hidden "(opens in new tab)".
  - Screen readers hear "claim: note" in place of the visual numeral.
- **Lists:** `<Notes items label />` renders an `<ol>`; a single note uses
  `<p class="notes">`.
- **Rule:** a claim gets a mark only when there is evidence to point at, either
  on this page or at a public URL. Every mark resolves to a note.
- **Numbering** restarts in each section.
- **Placements:** Hero (3 claims), About (4 domain cards), Skills (1 per group,
  numbered 1–4), Work (DocMind's measured figures, cited to its README),
  Experience (the retrieval-choice callout, compared with DocMind). Contact
  has none.
- **Touch:** note links grow to at least 32px tall on coarse pointers.

## Layout

- One centred column capped at `1600px` (`--maxw`), with a gutter of
  `clamp(20px, 4.2vw, 72px)` and section rhythm of `clamp(6rem, 14vh, 12rem)`.
- **Breakpoints:**
  - `620px`: tokens and the gutter tighten.
  - `820px`: footer and contact rows restack.
  - `900px`: grids collapse to one column, Work drops its pins, the nav becomes
    a burger, and the text ramp brightens.
  - `1100px`: skill rows become a single column.
  - `1180px`: the case-study frame narrows.
- **Grids use `minmax(0, …)`** so long words can wrap instead of overflowing.
  Display titles also carry `overflow-wrap: anywhere`.
- **Measure:** running text under about 60ch; case copy about 48ch; notes are
  one line each.

## The 3D system

The 3D is a second expression of the page's argument (ADR-0010 to ADR-0012),
not a background.

- **Rows** stand for information, **Nodes** for entities (hairline square
  outlines), **Links** for relationships (right-angle elbows, declared pairs
  only), and **Layers** for architecture (hairline panes).
- **Formations:** `SCATTER, ALIGN, DISTILL, BARS, STRATA, PIPE, CLUSTER4,
  LATTICE, RESOLVE, LIVING`. Moving between them is a uniform crossfade driven
  by the `scene` singleton.
- **Hero, "Living System Layers":** six hairline panes, right of centre so the
  name sits on empty space. An fbm "current" runs along their edges at
  opacity 0.55.
- **Per-project character:**
  - DocMind: layers become rows, then a distilled cluster, then one resolved
    node.
  - IPO Risk Decoder: rows become scored bars, then a benchmark.
  - MediSlot: a node and link topology.
  - Car Rental: strata lighting up down the stack.
- **Reduced motion:** `StaticField`, a static SVG built from the same
  vocabulary (ADR-0016).
- **Frameloop:** gated to activity (ADR-0013).
- **Background open question:** the owner has not yet chosen among concepts
  A (Marginalia), B (Systems Drawing) and C (Quiet + Signal). Until then the
  3D stays as described here.

**The Architecture-Not-Network Rule (ADR-0011).** Nodes and links are never
random, never idle and never ambient.

## Elevation and depth

Depth comes from tone and hairlines, not shadow.

- **One shadow in the system:** the case-study frame's stage lift
  (`0 40px 120px -50px rgba(0,0,0,0.9)` plus a 4% inset hairline). It
  disappears in the stacked mobile and reduced-motion layout.
- **No glows,** coloured shadows, pulse rings, grain or radial colour washes.
  All were removed deliberately.
- **Hairline first:** reach for a 1px line at 10% ink before a box, a fill or
  a shadow.

## Shapes

Radii are plain pixel values. A `--r-*` token layer was deliberately never
built; see HANDOFF.md.

- **Controls,** meaning buttons, chips, pills and the copy button: `6px`.
- **Metric tiles:** `12px`.
- **About cards:** `18px`.
- **Case-study frame:** `22px`, the one large architectural surface.
- **Focus ring:** a 2px outline with an offset, in the accent.
- **Nothing is a pill shape** except the 4px dots.

## Components

### Buttons

- 6px radius, `0.95em 1.6em` padding, `0.86rem` text at weight 500.
- **Primary:** an ink fill (a `::before` layer) behind ground-coloured text.
  Hover darkens the fill to `#d9d5cd`. No scale, no magnetism.
- **Ghost:** a hairline-strong border with ink text.
- At most one primary and one ghost button per hero or case.

### Chips and pills

- **Chip:** a hairline border, 11px mono, ink-muted, 6px radius. Used for stack
  names. In skill rows, hover brightens the border and text only.
- **Pill:** a neutral fill (7% ink) with ink-muted text, used for "Flagship",
  "Technical Internship" and "In development". The label carries the status;
  colour never does.

### Case studies (Work)

- 22px frame; order is meta, title, kind, summary, metrics (with citations
  where sourced), source note, CTA, pipeline, stack.
- **Desktop:** each case pins and scrubs its pipeline (ADR-0017). The pin
  length per step is `STEP_SCREENS = 0.3` of a screen. A "Skip to experience"
  link sits at the top.
- **Mobile and reduced motion:** a plain stack.

### Navigation

- A fixed bar of six sentence-case links in 11px mono. It hides on
  scroll-down, reappears on scroll-up and on keyboard focus.
- **Menu (900px and below):** a full-screen overlay that behaves as a modal.
  Escape closes it, focus moves to the first link, the content behind is
  `inert`, and focus returns to the burger on close. Footer links are at
  least 32px tall (44px on touch).

### Contextual cursor (ADR-0015)

An additive dot that follows the pointer and carries a short label where
`data-cursor-label` is set. The native cursor is never hidden.

### Preloader

- First visit per session only. About 1.1 s, with a 1.6 s watchdog. The
  content behind it is `inert`.
- `branding.md` in the Apple HIG advises against branded launch screens, so
  keep it short or remove it.

## Motion

- **Entrance:** one per element: `y: 16 → 0`, opacity `0 → 1`, 0.7 s,
  `out-expo`, played once on enter. Short staggers only.
- **Hover and focus:** colour and border only, 0.3–0.5 s, `--e-out`
  (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Finite loops only:** the hero cue line drops 3 times, then rests.
- **Kept on purpose:** the About statement lighting word by word on scroll,
  and the Work pins scrubbing the 3D.
- **Removed on purpose:** magnetic buttons, scroll skew, `data-parallax`,
  section 3D tilt-ins, clip-path wipes, hover lifts and scales, the grain
  jitter and pulse rings.
- **Never `gsap.from()`.** Use `fromTo()` or `set()` + `to()` (see README).
- **Reduced motion** (OS setting or `?motion=reduced`): no WebGL, no Lenis, no
  entrances. Content is fully visible.

## Do's and don'ts

### Do

- **Do** cite a claim when evidence exists, and only then.
- **Do** keep the chrome monochrome and let the citation marks carry the
  colour.
- **Do** use sentence case, weight 400–500, upright type.
- **Do** keep information labels at 12px or larger and body text at 16px or
  larger.
- **Do** separate with a hairline before a box or a shadow.
- **Do** give JS-revealed elements a safe visible state when reduced motion
  skips the script (ADR-0003).
- **Do** write per-frame 3D uniforms to `mat.current.uniforms`.

### Don't

- **Don't** add accent colour to chrome (pills, bullets, bars, hover rules).
- **Don't** add glows, gradients on text, grain, parallax, magnetism, hover
  lifts, scale-on-hover or looping decoration.
- **Don't** use italics, uppercase tracked labels or weights of 700 and above.
- **Don't** number things that aren't a sequence; numerals mean citations.
- **Don't** set mono on anything that isn't data.
- **Don't** build an ambient node and link field (ADR-0011).
- **Don't** measure scroll geometry with `scrollWidth` or `100vh`; use
  `offsetHeight` and `documentElement.clientHeight` (ADR-0007).
- **Don't** put `data-panel` or a transform on an ancestor of a pinned Work
  case (ADR-0006, ADR-0017).
- **Don't** hide the native cursor.
