# The portfolio in one pass

Danial Hassan builds software and AI systems. The site leads with his name, shows decisions from real code, then lets a visitor test what happens when assumptions fail. A hiring manager can skip directly to work, download the CV or use the email link without completing a sequence.

## Direction and source

The original ZIP and the working project were preserved. The existing JavaScript modules, static templates, local assets, CV, project evidence, typefaces and DH-to-roadmap motion remain the foundation. The latest direct feedback takes precedence over older visual examples.

- **Keep** Geist for the name and body, Barlow Condensed for the big statements, IBM Plex Mono for readings, the DH identity and reversible scroll.
- **Change** the old blue concentric tunnel, binary noise across the viewport, metallic statue and reflective sci-fi effects. The transition now folds a thin band of ink lines into a topographical map on paper. Blue marks the keycap, selection and controls. It no longer fills the journey.
- **Voice** comes from specific decisions, e.g. checking an integration before review and keeping a seller's job recoverable. The About portrait is generated from the visual direction of the supplied cap reference. The alternate prints use the same image data. Public commits supply dates for a project history. No invented biography, testimonials, experience metrics or employer logos.
- **Reference roles** are interaction breadth and discoverability from Abdul Mueez, sequencing and typographic confidence from Lando Norris, and small discoveries from the reel captions. See the [observation log](COMPETITIVE_AUDIT.md) for what was actually accessible. The site's artwork and engineering interactions belong to this portfolio.

## Five destinations

| Route | First read | Explore | Where it goes |
|---|---|---|---|
| `#home` | Name, role, primary work link, CV | Press the exploded DH key, disturb a letter, hold M | A line drawing rises into `#map`. The work link goes straight to the index. |
| `#work` | Four printed editions with concise purposes | Fan the artwork, inspect an X-ray, choose a component, change demo inputs, open a pinned source line. Eleven smaller projects follow at `#archive`. | Four covers come apart around “A clean merge can still break everything.” |
| `#lab` | Two workers share a base | Inject an incompatible contract, scrub, compare, inspect evidence and decide whether to accept the good candidate. Try retrieval and attention. The pricing tool lives in ListJet. | Threads and characters converge into the monogram, then expose the portrait. |
| `#about` | A concise first-person introduction, CV and desk | Cycle the print, rotate the six-object desk, inspect dates or use the globe at `#skills`. | The lower edge of the page lifts as contact comes into view. |
| `#contact` | A direct email address, copy and profile links | Pull the lettering, catch the key, wake the robot or return to the beginning. | The closing letters resolve into the DH mark on the trip back. |

High-commitment effects are optional. The gallery, keyboard links and reading index give visitors other ways into the same work. The [animation guide](ANIMATION_SYSTEM.md) specifies four interaction layers, five signatures and nine sequences.

## How the parts fit together

1. `build.mjs` checks required assets, copies `public/`, renders `src/page.mjs` and `src/editions.mjs`, and bundles the JS and CSS with esbuild. No database, hydration service or client dependency install is needed.
2. `src/main.js` coordinates time, visibility, motion preference, controls, modals and active sections. `src/nav.js` resolves hashes, records locations and restores focus. `src/static.mjs` emits the human-readable index and social metadata from the same project records.
3. `world.js` chooses the GPU or software renderer. `pressure.js`, `mechanism.js`, `overlay.js`, `impression.js`, `terrain.js` and `markers.js` share projected geometry, movement and native hit targets. `src/site.css` defines stylesheet order.
4. `work.js`, `library.js`, `examples.js` and `lab.js` run local examples. Project records, public commit IDs, line anchors and the two disposable Concord JSON fixtures are separately editable. No source checkout runs on the visitor's device.
5. `darkroom.js`, `desk.js`, `globe.js`, `cv.js` and `contact.js` own independent interactions. `diagnostics.js` and `signature.js` provide inspection and the optional monogram discovery. `serve.mjs` delivers only the built files.
6. `feedback.js` gives each active example a short status announcement. Persistent results stay in the reading order. This avoids replaying offscreen material when a native dialog restores the rest of the document.

## Search, experiment history and export

- `find-data.mjs` derives 43 destinations from the project, archive, page and skill records. Each entry points to one of four project prints, a supplied site image or a symbol from `find-prints.mjs`. `find.js` opens the destination using the normal case, navigation or dialog controls. Compact layouts show thumbnails. The search field never sends text to a server.
- `run-store.js` and `runs.mjs` share one optional, validated example per featured project between Work, the case and the corresponding Lab panel. An unavailable storage API falls back to memory. The user chooses when to save, replace, restore or clear the inputs.
- `card.js` imports `print-run.js` on demand. The local card redraws the matching art, calculation and underlying example as a 1200 × 1500 PNG. The export dialog returns focus to the original control.
- The [source index](docs/source-index.md) records the revisions and line ranges behind the demos and labels. Pin a new revision and check its line numbers when updating a source.

The original eight phases and current 17 stages are mapped in [Project status](PROJECT_STATUS.md). [README](README.md) gives the edit points and [QA](FINAL_QA.md) explains reproducible tests and residual limits.
