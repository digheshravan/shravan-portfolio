# Shravan Dige — Portfolio

The portfolio of Shravan Dige, MBA Tech (Computer Engineering) at NMIMS Mumbai:
software that reads and reasons over real documents. Live at
**<https://www.shravandige.dev/>**.

A single-page React site with one continuous WebGL scene behind the whole page.
Every claim on the page carries a citation mark that links to the evidence: a
section of the site, a public repository, or the CV.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run preview  # serve the build
```

No backend, no database, no environment variables. Vercel deploys every push to
`main` straight to production. There is no staging.

## Stack

- **React 19** + **Vite 8** (Rolldown), plain JSX
- **@react-three/fiber 9** + **three 0.185**: custom GLSL, no drei, no post-processing
- **GSAP 3** (ScrollTrigger) + **Lenis**, both running off one clock
- Hand-written CSS (`base` → `ui` → `sections`) with custom-property tokens
- Fonts: Fraunces (display), Inter Tight (body), JetBrains Mono (data and labels), Instrument Serif (quotes)

## How it's put together

```
src/
  data/content.js      Every piece of copy on the site. Edit here, not in JSX.
  data/scenes.js       What the 3D shows per section, and per project pipeline step.
  lib/sceneState.js    The `scene` singleton the 3D reads every frame, plus beat/scrub helpers.
  lib/motionState.js   Scroll and pointer state; prefersReducedMotion() (URL-aware).
  lib/gsap.js          Plugin registration and custom eases.
  hooks/               Smooth scroll, section choreography, frameloop gating, quality tier.
  three/               Scene (one fixed <Canvas>), four instanced primitives, shaders, ?lab=1.
  sections/            Hero, About, Skills, Work, Experience, Contact.
  components/          Cite, Nav, Preloader, Reveal, SectionHead, Cursor, Overlays, StaticField.
  styles/              base (tokens, type, .cite) → ui (chrome) → sections (layout).
docs/adr/              17 architecture decisions. Read docs/adr/README.md first.
```

### The 3D system

The scene is made from four instanced primitives: **rows** (information),
**nodes** (entities), **links** (relationships) and **layers** (architecture).
Each one moves between named *formations* (`SCATTER`, `STRATA`, `PIPE`,
`RESOLVE`, `LIVING`, and others) by crossfading shader uniforms. Nothing
remounts.

- What the scene shows is data in `scene`, not React state. ScrollTriggers
  write to it, and each primitive's `useFrame` eases toward it (ADR-0002, 0012).
- Each section has a beat (`SECTION_BEATS`). On desktop, every project pins and
  scrubs through its own pipeline (`PROJECT_SCENES`, ADR-0017). Project beats
  are matched to `content.js` pipelines by position, and a dev-only check throws
  if the counts differ.
- The frameloop is gated. A hidden tab renders nothing; an idle page renders
  only while a tween is running (ADR-0013).
- **Write per-frame uniforms to `mat.current.uniforms`**, never to the object
  passed as the `uniforms` prop. r3f copies that object into the material, so
  changing the copy you hold does nothing. This mistake once froze the whole
  scene in production.

### The citation mark

`components/Cite.jsx` places a small numbered mark next to a claim and links it
to a note pointing at the evidence. Notes either scroll to a section, moving
keyboard focus there too, or open a public URL. Numbering restarts in each
section. The rule: **no evidence, no mark.**

### Motion

- Lenis smooth scroll and every GSAP tween run on GSAP's ticker (ADR-0001).
- Each element gets one short entrance: a 16px rise over 0.7 s, played once.
  Hover only changes color. There are no infinite loops.
- **Never `gsap.from()`.** Use `fromTo()` or `set()` + `to()`. A bare `from()`
  records the current state as its destination, so a `ScrollTrigger.refresh()`
  can leave content stuck at `opacity: 0`.
- `gsap.context(fn, el)` scopes selectors to `el`'s descendants. Reach the root
  itself through its ref.

### Reduced motion and performance

- `prefers-reduced-motion` turns off WebGL, Lenis and the entrances, and shows
  `StaticField`, a static SVG diagram of the same system (ADR-0016). Force
  either path with `?motion=reduced` or `?motion=full`.
- three.js arrives in a lazy chunk, so it never blocks first render. Don't add
  a `manualChunks` entry for `three` or `@react-three`; doing so drags React
  into that chunk and preloads about 890 kB up front.
- `useQualityTier()` scales instance counts for low-end devices.

### Accessibility floors

- No text below 11px (`--t-micro`).
- Text contrast of at least 4.5:1.
- The native cursor is never hidden (ADR-0015).
- The menu is modal: Escape closes it, focus moves into it, and the content
  behind is `inert`.
- In-page links move keyboard focus to their target.

## Editing content

All copy lives in `src/data/content.js`: profile, hero claims, domains, skills,
projects, experience, education and recognition. It must match the CV and the
public repositories. See `PRODUCT.md` for what can and can't be claimed,
including the privacy rules.

The résumé served at `/Shravan-Dige-CV.pdf` lives in `public/`. Replace that
file to update the download.

## Further reading

- `HANDOFF.md`: current state, history, open decisions, and how to work on the project
- `PRODUCT.md`: audience, positioning, evidence and privacy boundaries
- `DESIGN.md`: the visual system
- `docs/adr/`: architecture decisions
