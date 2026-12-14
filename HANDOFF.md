# Handoff — Shravan Dige Portfolio

**Date:** 2026-12-14 (supersedes the 2026-10-24 handoff; the older Windows→Mac `HANDOVER.md` is historical)
**Prepared for:** Codex, or any engineer/AI picking this project up cold
**Repo:** `github.com/digheshravan/shravan-portfolio` — **public**, branch `main`
**Live:** <https://www.shravandige.dev/> (canonical). Vercel auto-deploys every push to `main`. There is no staging.
**Production is at:** commit `40a23d9`, Vercel deployment `8533662489`, bundle `assets/index-CQkUf0HW.js` (verified identical to a local build on 2026-12-14).

---

## 0. Read this first — the five rules that matter most

1. **Never commit or push without the owner's explicit approval.** A push to `main` is a production deploy. The owner approves work index by index; propose → get a yes → implement exactly that → verify → report.
2. **Every claim on the site must survive a click.** All copy lives in `src/data/content.js` and must be verifiable against the public GitHub repos or the CV (`public/Shravan-Dige-CV.pdf`). Never invent metrics, URLs, features, stacks, or status. See `PRODUCT.md` → "Evidence on Hand" and "Known absences".
3. **Privacy boundaries are hard rules:** no date of birth, no CGPA, no mentor/individual names, nothing about Tyrannix's internal strategy, and never any mention of the unresolved security item from the internship report (see `PRODUCT.md`). The internship report PDF and source CV are gitignored source material — never publish them.
4. **3D uniforms:** per-frame shader writes go to `mat.current.uniforms`, never the memoised object passed as the `uniforms` prop. Getting this wrong freezes the entire 3D system silently (it shipped broken once — see §6).
5. **Accessibility floors are non-negotiable:** no text under 11px (`--t-micro`), contrast ≥ 4.5:1 (3:1 for WCAG large text), no infinite decorative animation, reduced motion fully honoured, the menu's focus/Escape/inert behaviour preserved, native cursor never hidden.

---

## 1. What this is

A single-page React + WebGL portfolio for **Shravan Dige** — MBA Tech student (Computer Engineering × a Business, IT & Analytics management stream) at NMIMS Mumbai, class of 2028. No backend, no database, no auth, no env vars, no secrets.

- **Primary audience:** recruiters and hiring contacts, India first, often on a mid-range Android phone. They verify claims against GitHub within a minute.
- **Secondary audience:** the public record — peers, collaborators.
- **Positioning (current):** *"I build software that reads and reasons over real documents."* Evidence: PetPal AI (RAG, shipped professionally at Tyrannix during an 8-week internship), DocMind (public repo, document intelligence), IPO Prospectus Risk Decoder (in development, no public repo — CV-sourced only), plus MediSlot and a Car Rental Management System (full-stack).

Full product brief, audience, evidence list and principles: **`PRODUCT.md`** (accurate, read before touching copy).

## 2. Run it

```bash
npm install
npm run dev       # http://localhost:5173 (vite, host: true)
npm run build     # → dist/
npm run preview   # serve the build
```

- Node: this machine runs Node 26; anything modern works. No `.nvmrc`.
- **No test suite, no linter.** Verification = `npm run build` + `git diff --check` + checking in a real browser (console clean, behaviour correct).
- Build prints a chunk-size warning for the lazy three.js chunk (~900 kB raw / ~200 kB brotli). Expected; it does not block first render.
- URL overrides: `?motion=reduced` / `?motion=full` force the motion branch regardless of the OS setting. `?lab=1` opens the 3D concept lab (`src/three/Lab.jsx`).
- `.claude/launch.json` defines the dev server as `portfolio` on port 5173 (used by Claude's browser pane; harmless otherwise).

## 3. Stack

| Layer | Choice |
|---|---|
| UI | React 19.2, Vite 8.2 (Rolldown), `@vitejs/plugin-react`, ES modules, plain JSX (no TypeScript) |
| 3D | `@react-three/fiber` 9.7 + `three` 0.185 — **no drei, no postprocessing** |
| Motion | GSAP 3.15 + ScrollTrigger; Lenis 1.3 smooth scroll driven by GSAP's ticker (one clock, ADR-0001) |
| CSS | Hand-written, three files, custom-property tokens in `base.css`. No Tailwind, no CSS-in-JS |
| Fonts | Google Fonts in `index.html`: **Fraunces** (display), **Inter Tight** (body), **JetBrains Mono** (labels/data), **Instrument Serif** (two quote/lede spots via `--f-serif`, upright — italics are globally disabled) |
| Hosting | Vercel, auto-deploy from `origin/main` |

## 4. File map

```
index.html                     fonts, meta, favicon (inline SVG "S")
vite.config.js                 manualChunks: react → 'react', gsap/lenis → 'motion'. three/r3f deliberately NOT chunked (see §9)
public/Shravan-Dige-CV.pdf     the published résumé (clean copy: no DOB/CGPA)
src/
  main.jsx                     mounts App, imports the three CSS files
  App.jsx                      Preloader → lazy <Scene> (StaticField fallback) → Atmosphere/Cursor/ScrollProgress → Nav → <main> sections → SectionRail
  data/
    content.js                 ALL copy: PROFILE, HERO_CLAIMS, STATS, DOMAINS, SKILLS, PROJECTS, EXPERIENCE, EDUCATION, RECOGNITION, NAV
    scenes.js                  SECTION_BEATS (3D state per section) + PROJECT_SCENES (one beat per pipeline step per project)
  lib/
    gsap.js                    plugin registration + custom eases ('out-expo', 'in-out-quint' …)
    motionState.js             scroll/pointer singletons, prefersReducedMotion() (single source of truth, URL-aware), damp/clamp
    sceneState.js              `scene` singleton, FORM ids, applyBeat / animateToBeat / beginCase / scrubCase
  hooks/
    useSmoothScroll.js         Lenis setup; scrollToSection(href) — scrolls AND moves focus to the section
    useSceneChoreography.js    one ScrollTrigger per section id → animateToBeat(SECTION_BEATS[id])
    useFrameloopGate.js        r3f frameloop never/always/demand + <Invalidator/> (ADR-0013)
    useEnvironment.js          useQualityTier (high/low/reduced), usePointerTracking
  components/
    Cite.jsx                   <Cite n/> mark, <Note/>, <Notes items/> — the site's signature (§5)
    SectionHead.jsx            section heading + optional note (no index numbers any more)
    Reveal.jsx                 masked text reveal (mode 'word' etc.)
    Nav.jsx                    top bar + full-screen menu (modal: Escape, focus trap via inert, focus return)
    Preloader.jsx              ~1.1 s intro, first visit per session only (sessionStorage), 1.6 s watchdog, content inert behind it
    Overlays.jsx               ScrollProgress, SectionRail, Atmosphere (Grain was removed)
    Cursor.jsx                 contextual dot that follows the native cursor (never hides it — ADR-0015)
    StaticField.jsx            reduced-motion / loading fallback: a static SVG system diagram (ADR-0016)
  sections/
    Hero.jsx                   #hero — name, cited lede, notes, "View work" + "Résumé"
    Intersection.jsx           #about — statement (words light up on scroll), stats, 4 domain cards + notes
    Capabilities.jsx           #skills — 4 skill groups, each with a cited "used in" note
    Work.jsx                   #work — pinned case studies on desktop (>900px), stacked on mobile; STEP_SCREENS = 0.3
    Experience.jsx             #journey — Tyrannix internship, #recognition, #education footer line
    Contact.jsx                #contact — email copy button, links, footer
  styles/
    base.css                   tokens, reset, typography, .cite/.notes, focus, StaticField
    ui.css                     chrome: nav, menu, buttons, chips/pills, rail, preloader, cursor, sectionHead
    sections.css               per-section layout
  three/
    Scene.jsx                  the one fixed <Canvas>; TIER_COUNTS instance budgets
    primitives/{Rows,Nodes,Links,Layers}.jsx   instanced primitives
    shaders/system.glsl.js     shared GLSL: formations (F_*), nodePos(), helpers
    shaders/noise.glsl.js      simplex/fbm (hero LIVING formation only)
    Lab.jsx                    ?lab=1 concept lab
docs/adr/                      17 ADRs (0008, 0009 superseded) — read the README there first
PRODUCT.md                     product/positioning/evidence/privacy — ACCURATE
DESIGN.md                      visual system — PARTLY STALE (see §10)
README.md                      STALE (describes an old icosahedron hero + panel tilts that no longer exist)
HANDOVER.md                    historical (Aug 2026 Windows→Mac move)
```

## 5. The design direction (current — Dec 2026)

After an "unslop" pass (a craft pass removing generic AI-template tells) and an Apple-HIG design audit, the direction is:

- **Product:** software/AI portfolio showing systems that read and reason over real documents.
- **Character:** exact, studious, quietly confident.
- **World:** annotated documents — footnotes, citations, margins.
- **Moments:** the hero's 3D "Living System Layers" and each project's pipeline as the 3D reconfigures through it.
- **Signature: the citation mark.** A small orange superscript number beside a claim, resolving to a note that links to the evidence.

### The citation system (`src/components/Cite.jsx`)

- Rule: **a claim gets a mark only when there is evidence to point at** — a section of this page or a public URL. The mark always resolves to a note.
- Numbering restarts per section (footnotes per chapter).
- Placements today:
  - **Hero:** 3 claims (`HERO_CLAIMS` in content.js) → notes list under the lede.
  - **About:** each `DOMAINS[].cite` → notes list under the cards.
  - **Skills:** each `SKILLS[].shown` → one note per row, numbered 1–4.
  - **Work:** DocMind metrics with `cite: true` → `PROJECTS[].source` (the DocMind README).
  - **Experience:** `EXPERIENCE[].judgmentCite` on the "chose keyword retrieval over a vector DB" callout → compare DocMind.
  - Contact: none (no claims).
- Internal links use `scrollToSection()` (smooth scroll + focus); external links open in a new tab with an sr-only "(opens in new tab)". Screen readers hear the claim name instead of the visual number.
- Styles: `.cite` and `.notes` in `base.css`; per-section spacing at the end of `sections.css`. Notes links grow to ≥32px on coarse pointers.
- **Pending owner confirmation:** the wording of the new notes, especially "Every repository is public on GitHub".

### Visual rules now in force

- Near-black ground, warm off-white ink (`--fg`, `--fg-2..4`), hairlines (`--line`, `--line-2`).
- **One accent** `#e0472c` (`--accent`) / `#e9674b` (`--accent-ink` for small text). It is now reserved for: **citation marks**, the "available" status `.dot`, the keyboard focus ring, the active pipeline step, and the 3D's resolved state. Everything else (pills, bullets, bars, hover rules, progress bar) is neutral. Don't add new accent uses.
- **Sentence case everywhere.** No uppercase tracked labels (the hero name is the one deliberate display exception).
- **Weights 400–500** for headings (nav monogram 600). No 700+.
- **No italics** — `em, i { font-style: normal }` globally. Emphasis is by color (`--fg` vs `--fg-2`).
- **No glows, gradients on text, grain, magnetic buttons, parallax, scroll skew, hover lifts/scales, or section tilt-ins.** These were deliberately removed.
- Radii: buttons 10px, chips/pills/copy button 6px, cards ~12–18px.
- Motion: one short entrance per element (y 16px → 0, 0.7 s, `out-expo`), triggered once. Hover = color/border change only. Finite loops only (cue line runs 3 cycles).
- No decorative numbering: section `01–04` indices and skill-row indices/counts were removed — numbers on this site mean citations.
- Type sizes: body copy 16–17px; information labels (dates, metric names, project kind, menu footer) 12px; purely decorative mono 11px floor.
- `color-scheme: dark` on `:root` — the site is dark-only by choice.

## 6. 3D architecture

Four instanced primitives behind the whole page in one fixed `<Canvas>`, driven by a mutable singleton, zero per-frame React renders (ADR-0002, 0010–0013).

| Primitive | File | Means |
|---|---|---|
| Rows | `primitives/Rows.jsx` | information, records, a corpus |
| Nodes | `primitives/Nodes.jsx` | entities — hairline square outlines, never filled dots |
| Links | `primitives/Links.jsx` | relationships — right-angle elbows, declared pairs only, never proximity-computed |
| Layers | `primitives/Layers.jsx` | architectural strata — hairline-edged panes |

- **Formations** (`FORM` in `sceneState.js` ↔ `F_*` constants in `system.glsl.js`, must stay in sync): `NONE 0, SCATTER 1, ALIGN 2, DISTILL 3, BARS 4, STRATA 5, PIPE 6, CLUSTER4 7, LATTICE 8, RESOLVE 9, LIVING 10`. Each shader blends `uFormA → uFormB` by `uBlend`, so a beat change is a crossfade, not a remount.
- **State flow:** `scene` (in `sceneState.js`) holds `{blend, active, opacity, rows/nodes/links/layers: {formA, formB, amt}, slug, step}`. Each primitive's `useFrame` damps its uniforms toward it.
  - `applyBeat(beat)` — instant, first paint.
  - `animateToBeat(beat, dur)` — GSAP tween; used by `useSceneChoreography` (sections) and mobile Work.
  - `beginCase(slug)` / `scrubCase(beats, progress, cursor)` — desktop pinned Work, beats keyed positionally to each project's `pipeline` array. `assertScenesMatchContent()` (dev) throws if counts diverge — **adding/removing a pipeline step in content.js requires a matching beat in `PROJECT_SCENES`.**
- **The uniform rule:** r3f 9.7 `applyProps` *copies* each uniform into the material. Mutating the memoised prop object does nothing on the GPU. Always write `mat.current.uniforms.uX.value`. To verify animation, read `material.uniforms.uTime.value` twice some time apart — a single forced frame proves nothing.
- **Hero (`SECTION_BEATS.hero`):** only Layers in `LIVING` (6 hairline panes, fbm "current" along edges, opacity 0.55). Panes sit right of centre (`p.pos = vec3(1.8 + i*0.75, 0.1 - i*0.45, -2.6 - i*1.3)` in `Layers.jsx`) so the name reads on empty space.
- **Frameloop gate (ADR-0013):** `never` (hidden tab / preloader) / `always` (recent scroll or pointer) / `demand` (idle; `<Invalidator/>` renders only while a tween touches `scene`). `delta` clamped to 0.05 s.
- **Quality tiers:** `TIER_COUNTS` in `Scene.jsx` (high 2048/40/16/8, low 900/24/10/6).
- **Reduced motion:** no WebGL scene; `StaticField.jsx` SVG diagram instead; Lenis off; GSAP entrances skipped; Work renders as a static stack.

## 7. Work section specifics (ADR-0017)

- Desktop (>900px): each `.case` pins in turn; pin distance = `(steps − 1) × caseHeight × STEP_SCREENS` (`0.3`). Measured with `offsetHeight` / `documentElement.clientHeight`, never `scrollWidth` / `100vh` (ADR-0007).
- Mobile (≤900px): plain stack, per-step `is-active` toggling, one beat per project.
- `#work` has **no** `data-panel`; a "Skip to experience" link (44px tall) sits at the top.
- IPO Risk Decoder has no repo → shows "The repository goes public here once it ships." Keep its "In development" pill until a public repo exists.

## 8. History

| Commit | What |
|---|---|
| `c8b4082` | V2 redesign: 3D vocabulary, ADRs 0010–0017, DESIGN.md, PRODUCT.md |
| `68d37dc` | Living System Layers hero, recruiter UX improvements |
| `6a114f1` | Apple-design/accessibility audit fixes; **fixed the frozen 3D** (uniform rule) |
| `40a23d9` | **Current.** Unslop pass + citation system + second Apple-HIG audit fixes |

What `40a23d9` changed, in short:
- Hero rewritten around cited claims; eyebrow trimmed; one ~1 s entrance; 3D panes moved off the name.
- Citation marks + notes across About, Skills, Projects, Experience (`Cite.jsx`).
- Removed: grain, `Magnetic.jsx`, `useScrollChoreography.js` (section 3D tilt/skew/parallax), ghost "LET'S BUILD" text, glows, hover lifts, italics, uppercase labels, decorative indices.
- Copy updates: tagline, stats "4" not "04", section notes, Contact title "Have a role or a project in mind? Write to me", availability line "Available for internships and freelance work in 2026".
- Accessibility: no clipping at 200% text on a 375px phone (skill-row grid uses `minmax(0, …)`, titles `overflow-wrap: anywhere`, section titles capped at `12.5vw`); menu footer links 32px desktop / 44px phone; body 16–17px; info labels 12px.
- Preloader ~1.7 s → ~1.1 s; `STEP_SCREENS` 0.4 → 0.3.

Verified for `40a23d9`: build passes, `git diff --check` clean, console clean, contrast lowest 6.2:1 (alpha-composited), no text < 11px, no horizontal overflow at 375px (also at 200% text), all 13 citation links resolve, accent appears only on `.cite` + `.dot` inside `<main>`, production bundle hash matches local build.
**Not verified:** real iOS/Android devices, VoiceOver/NVDA, Safari, OS-level Reduce Motion (only `?motion=reduced`), real-frame-rate timing (the test browser pane was throttled to 1–3 fps).

## 9. Do not change without explicit instruction

- ADR body text (amend only factual errors; supersede instead).
- The one-accent rule and its reserved uses (§5).
- Nodes/Links: never random, never proximity-based, never idle (ADR-0011).
- Native cursor never hidden (ADR-0015).
- The uniform-write rule (§6).
- `vite.config.js` chunking: don't add a manual chunk for `three`/`@react-three` — it drags React into that chunk and preloads ~890 kB before first render. After any config change, check built `index.html` doesn't `modulepreload` the three chunk.
- Privacy constraints (§0 rule 3, `PRODUCT.md`).
- Accessibility floors (§0 rule 5).
- Canonical URL `https://www.shravandige.dev/`.
- No retroactive radius/spacing token layer (`--r-*`/`--s-*`) — deliberately not built.

## 10. Known stale docs and loose ends

- **`README.md`** describes an old iridescent-icosahedron hero, `Artifact.jsx`, Marquee/DeviceMock and per-section 3D tilt transitions — none exist now. Needs a rewrite from §4/§6 of this file.
- **`DESIGN.md`** predates the unslop pass: it still describes uppercase tracked labels, Instrument Serif italics, 700-weight headings, grain, glows and the old accent meaning. §5 here is authoritative until DESIGN.md is updated.
- **ADRs that no longer match code:**
  - ADR-0006 (per-element perspective for section transitions) — the section tilt was removed with `useScrollChoreography.js`; candidate for "Superseded".
  - ADR-0014 says the accent means "resolved"; it now primarily means "citation" — needs a new ADR (e.g. 0018 "The citation mark is the signature; the accent marks evidence").
  - Unwritten ADRs worth adding: the uniform rule, the bundle-split rule, preloader timing/session skip, `STEP_SCREENS`, the 11px floor, the citation system, Living System Layers.
- **Vestigial `data-panel` attributes** on about/skills/journey/contact sections — nothing reads them since the tilt hook was deleted. Safe to remove (keep `#work` without it).
- `--z-grain` token in `base.css` is unused since grain was removed; `.cursor__label` and `.cursor__dot[data-state='label']` and `.preloader__counter.is-resolved` still use the accent (outside `<main>`; fine but worth a look under the one-accent rule).
- Stale comments: `ui.css` header mentions "marquee"/"mocks"; a `base.css` comment mentions `.mock__state--pending`; `App.jsx` comment says the preloader "runs for several seconds" (it's ~1.1 s now).
- `THREE.Clock` deprecation warning comes from r3f 9.7 internals with three 0.185 — needs an r3f upgrade.
- `src/Shravan_CV_MIP.pdf` exists locally and is gitignored (`Shravan_CV*.pdf`) — source CV with DOB/CGPA. Never commit or serve it.

## 11. Open decisions (owner's call — don't decide them)

1. **Confirm the new citation note wording** (§5), especially "Every repository is public on GitHub".
2. **Background concept.** Three directions were researched and presented (not chosen yet):
   - A — *Marginalia* (annotated-document margins),
   - B — *Systems Drawing* (technical drawing of the pipelines),
   - C — *Quiet + Signal* (near-empty ground with one live signal).
   Research artifacts (owner's claude.ai account): concepts canvas `https://claude.ai/artifact/S2FDyCyQPFjpTJYR2BqmNW`, 35-reference atlas `https://claude.ai/artifact/1JYXa68ioMmsQgW7hmpoCA`. The 3D background and preloader stay as they are until the owner picks.
3. Whether to restore the skill-row item counts (removed in `40a23d9` as competing numerals).
4. Docs refresh (README/DESIGN/ADRs in §10) — not yet approved as a task.

## 12. How to work on this project

1. Read `PRODUCT.md`, this file, and the ADRs relevant to what you're touching (`docs/adr/README.md` gives reading order).
2. Verify against the code and the running site, not against any doc (including this one).
3. Copy changes go in `src/data/content.js` only, and only with facts from `PRODUCT.md` evidence / the CV / public repos.
4. To change what the 3D shows, change `scene` / `SECTION_BEATS` / `PROJECT_SCENES` — never React state or remounts.
5. Before calling anything done: `npm run build`, `git diff --check`, load the page, check the console (GLSL errors don't fail the build), check `?motion=reduced`, check 375px width.
6. Grep guards after palette/content changes:
   ```bash
   grep -rn -- '--cyan\|--vio\|--pink\|--iri\|font-variation-settings\|Archivo' src/ index.html   # expect nothing
   grep -rn 'Date of Birth\|CGPA' src/ public/ index.html                                         # expect only the doc comment in content.js
   ```
7. Browser-testing caveat: a backgrounded/throttled tab stalls rAF, GSAP and timers. Count rAF callbacks over 1 s before trusting any timing measurement.
8. Ask before committing. Ask before pushing (= deploying). Report what you verified and what you couldn't.
