# Shravan Dige — Portfolio

The portfolio of Shravan Dige, a software developer in Mumbai and MBA Tech
(Computer Engineering) student at NMIMS. Live at
**<https://www.shravandige.dev/>**.

A single-page React site built as a small museum. One continuous Three.js scene
runs behind the page, and scrolling moves through it: a sculpture, a desk, a
road with four project exhibits, then experience, recognition, education and
contact.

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
- **three 0.185**, used directly
- Hand-written CSS in one file, with custom-property colours
- Two open-licence fonts, Newsreader and Instrument Sans, served from the site itself

## How it's put together

```
src/
  main.jsx, App.jsx        Entry. App renders <Museum>.
  museum/
    Museum.jsx             Page state: theme, reader, dialogs, Escape, focus return.
    data/chapters.js       Sections, navigation, links and all section copy.
    data/exhibits.js       The four projects: copy, stack, repository, code links.
    hooks/useTour.js       Connects React to the scroll and the scene; loads Three.js.
    hooks/useReducedMotion.js
    scene/tour.js          Scroll position → where the visitor is. Swaps the project card.
    scene/gallery.js       Every 3D object, the road, the camera and the render loop.
    scene/car.js           The car: body, cabin, wheels, lights and how it leans.
    scene/laptop.js        The MacBook on the About desk, and its opening lid.
    scene/screen.js        What the MacBook shows: DocMind comparing two sample clauses.
    scene/ribbon.js        The band of lines that leads from one section to the next.
    scene/merge.js         Joins fixed meshes so each frame needs fewer draw calls.
    scene/quality.js       Lowers 3D detail on devices that can't keep up.
    components/            Header, Footer, Chapters, ProjectGrounds, Dialogs,
                           ExhibitReader, ExhibitLab, Icon, ExternalLink.
    museum.css             All styles.
docs/adr/                  Architecture decisions. Several describe the previous site;
                           see HANDOFF.md for which still apply.
```

### Scroll and scene

- The document's scroll position is the only source of truth. `tour.js` turns
  it into `travel` (between sections) and `progress` (along the road). The
  scene eases toward both.
- That state lives in one mutable object outside React (ADR-0002). React only
  re-renders when the current section or the next stop changes.
- `ProjectGrounds` is memoised because the scene writes its card visibility,
  opacity and pin positions straight to the DOM. Don't give it changing props.
- Rendering is on demand. `wake()` asks for a frame, and frames stop once
  nothing is moving.
- `gallery()` creates its own canvas and returns `dispose()`. StrictMode mounts
  twice in development, and a disposed WebGL context can't be reused on the
  same canvas.
- Three.js loads through a dynamic import. Don't add a `manualChunks` entry for
  it: that pulls it into the first load.

### Exhibits

A project card opens the exhibit reader: a desktop-style window with the
project's write-up, links to the code, and an interactive example that uses
sample data. The Index opens a short preview first.

### Motion and fallbacks

- `prefers-reduced-motion` stops the rotation, camera travel, card animation
  and smooth scrolling. The 3D objects still appear, as still images. Force
  either mode with `?motion=reduced` or `?motion=full`.
- `?scene=lite` and `?scene=full` do the same for 3D detail.
- Each project has its own link, such as `/#docmind`.
- The rotation on the home screen has a pause button.
- Without WebGL, the page works as text. The project card still follows the
  scroll.

### Accessibility floors

- Left and right arrow keys move one stop at a time.
- No text below 11px, and text contrast of at least 4.5:1 in both themes.
- Every exhibit can be reached from the keyboard. Escape closes the card, a
  dialog or the reader, and focus returns to where it was.
- The page behind the reader is `inert`.

## Editing content

Section copy is in `src/museum/data/chapters.js`; project copy is in
`src/museum/data/exhibits.js`. Both must match the CV and the public
repositories. Read `PRODUCT.md` first for what can be claimed and the privacy
rules.

The résumé served at `/Shravan-Dige-CV.pdf` lives in `public/`. Replace that
file to update the download.

## Further reading

- `HANDOFF.md`: current state, history, open decisions, and how to work here
- `PRODUCT.md`: audience, positioning, evidence and privacy boundaries
- `DESIGN.md`: the visual system
- `docs/adr/`: architecture decisions
