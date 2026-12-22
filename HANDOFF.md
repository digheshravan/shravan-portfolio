# Handoff — Shravan Dige Portfolio

**Updated:** 2026-12-22 (replaces the 2026-12-14 version)
**Repo:** `github.com/digheshravan/shravan-portfolio`, public, branch `main`
**Live:** <https://www.shravandige.dev/>. Vercel deploys every push to `main`. There is no staging.

> **State when this was written:** the owner approved the museum redesign, and it
> was pushed to `main` on 2026-12-22. The last commit of the previous site is
> `7441ca8`.

## 1. Rules that matter most

1. **Never commit or push without the owner's explicit approval.** A push to
   `main` is a production deploy.
2. **Every claim must be checkable** against the public repositories or the CV.
   Never invent metrics, links, features or status. See `PRODUCT.md`.
3. **Internship privacy.** Show the company, role, dates and general
   responsibilities only. Leave out the project name, product details, demos and
   repository everywhere, including the résumé, these docs and the pass in the
   3D scene. Keep personal records and employer material outside the repository.
4. **Accessibility floors.** No text under 11px, contrast of at least 4.5:1,
   reduced motion honoured, and keyboard, focus and Escape behaviour kept.

## 2. Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build
npm run preview
```

- There are no tests and no linter. To verify, build, run `git diff --check`,
  and check the page in a real browser.
- The build may warn about the Three.js chunk (about 580 kB, 150 kB gzipped).
  It loads after the page and is expected.
- `?motion=reduced` and `?motion=full` override the system motion setting.
- `?scene=lite` and `?scene=full` fix the 3D detail level, for testing.
- `/#docmind`, `/#ipo-risk-decoder`, `/#medislot` and `/#car-rental` open a project.

## 3. How it works

`README.md` has the file map; `DESIGN.md` has the visual system. The parts most
likely to catch you out:

- **Three layers.** React renders the page. `scene/tour.js` turns scroll into a
  position. `scene/gallery.js` draws the scene from that position. The last two
  share one mutable object, `tour`, and stay outside React.
- **IDs are load-bearing.** The scene, the tour and the CSS find elements by ID
  (`#journey`, `#map`, `#stop`, `#labels`, `#routeLine` and the section IDs).
- **`ProjectGrounds` must not re-render.** The scene writes to its DOM.
- **Stops are positional.** `STOPS`, `CHAPTERS` and `ROUTE` in `tour.js` assume
  four projects at stops 4 to 7. Adding a project also needs a new exhibit and
  road position in `gallery.js`.
- **CSS order matters.** Later blocks in `museum.css` refine earlier ones.
- **Naming in `gallery.js` is terse.** It was carried over from a hand-tuned
  prototype and kept close to it so the camera and car behave the same.

## 4. Where the design came from

The design was prototyped outside the repository in vanilla JavaScript, then
ported on 2026-12-22. The port was compared with the prototype in Chrome:

- With reduced motion, all 12 stops and four exhibit pages matched at 1360×860
  and 375×812, with at most 0.02% of pixels different.
- With full motion, card, pins and section matched at nine scroll positions.
- Dialogs, reader, examples, focus return, themes, motion overrides, the
  no-WebGL fallback and 320–768px widths passed.

One deliberate change: the prototype showed two arrows on "Read the code" links.

An audit pass later the same day moved on from the prototype, so the two no
longer match: new car (`scene/car.js`), rebuilt road, closer camera, lower front
exhibits, scroll-driven section copy, arrow-key stops, and a next-stop label
that no longer names the section already on screen.

After that: project links (`/#docmind` and so on, handled in `Museum.jsx`), a new
link preview (`public/social-preview.jpg` and `index.html`), and lighter 3D.
`scene/merge.js` joins fixed meshes, and `scene/quality.js` lowers detail on slow
devices.

**Not tested:** Safari, Firefox, real phones, screen readers, and frame rate on
a mid-range Android phone. `PRODUCT.md` makes that last one a priority.

## 5. History

| Commit | What |
|---|---|
| `c8b4082` | V2 redesign and ADRs 0010–0017 |
| `6a114f1` | Accessibility fixes; unfroze the 3D |
| `40a23d9` | Citation marks and craft pass |
| `7441ca8` | Removed private internship details |
| Museum redesign | This version. Removed the old components, GSAP, Lenis and react-three-fiber |

The previous site's code is in git at `7441ca8`.

## 6. Architecture decisions

The ADRs were not edited. Their text describes the site at the time.

- **Still apply:** 0002 (per-frame state outside React), 0003 (reduced motion is
  a branch with an override), 0007 (measure layout). The idea in 0013 (don't
  render when idle) also holds, through `wake()` instead of r3f's frameloop.
- **Describe removed code:** 0001, 0004, 0005, 0006, 0008–0012 and 0014–0017.

They need a new ADR for the museum and updated statuses. The owner hasn't
approved that yet.

## 7. Open items for the owner

1. The IPO Risk Decoder exhibit lists "Planned tools · Python, PDF parsing and
   language models". `PRODUCT.md` only supports Python and language models.
   Confirm PDF parsing or remove it.
2. Update the ADRs (section 6).
3. `PRODUCT.md` still mentions the old Work section's "Flagship" badges and
   pipeline steps.
4. `.impeccable/design.json` is an export of a much older design. Regenerate or
   delete it.
5. Share the live address in WhatsApp or LinkedIn once to check
   the link preview. It can't be tested locally.
6. Try the site on a real mid-range Android phone. The lighter 3D mode has only
   been tested on a Mac with the browser slowed down.

`HANDOVER.md` is a historical note about an August 2026 change of machine.

## 8. Before calling anything done

1. `npm run build` and `git diff --check`.
2. Load the page and check the console.
3. Scroll through every stop. Open an exhibit and close it with Escape.
4. Check both themes, 375px width and `?motion=reduced`.
5. Check for private details:
   ```bash
   git grep -inE 'date of birth|cgpa' -- src index.html   # expect nothing
   ```
6. Ask before committing. Ask again before pushing.
