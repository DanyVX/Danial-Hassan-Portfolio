# Portfolio plan

**Danial Hassan · Software & AI Engineer**

[Source](src/) · [Run locally](README.md#open-the-included-build) · [Current build](dist/) · [Screenshots](README.md#inside-the-portfolio) · [Feature register](FEATURE_REGISTER.md) · [Change log](CHANGELOG.md)

The goal is to make my engineering decisions easy to inspect. A visitor can read the work in a minute, try a project without signing in or explore the motion and code in depth. The main route moves from an exploded DH switch into a map, through projects and a failure experiment, then back to the person behind them.

## Current delivery

**40 of 43 checklist items complete.** [Portfolio 1.2.1](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.1) is the current release. The three remaining items cover physical phones, manual accessibility and user sessions, and signed-in profiles.

| Area | State |
|---|---|
| Portfolio | All five destinations implemented and browser-tested |
| Content | 4 featured cases, 11 archive experiments, Concord, 15 linked skills and 5 dated changes |
| Design | Original fonts and DH scroll retained. Paper, ink and selective blue replace the metallic artwork and full-blue tunnel. |
| Build | Editable source and static output tracked together. Fresh clone verified. The current test set includes 34 automated code checks. |
| Review | 19 viewport sizes on three browser engines. Physical devices and a full manual accessibility audit are still open. |
| Publication | Public [source](https://github.com/DanyVX/Danial-Hassan-Portfolio) and [releases](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases). [Live portfolio](https://danyvx.github.io/Danial-Hassan-Portfolio/) on GitHub Pages with HTTPS enforced. |

At commit [`31347cc`](https://github.com/DanyVX/Danial-Hassan-Portfolio/commit/31347ccda4a3bea3be42563784641f17972f8a25), 29 of 36 checklist items were marked complete. A fresh checkout rebuilt the tracked `dist/` byte for byte, passed all 32 code tests and passed the local HTTP delivery checks. Chromium passed search, saving, restoring, clearing, blocked storage and PNG export checks across desktop and narrow touch viewports. The four repository screenshots at that commit predated those features. GitHub Pages was disabled, there were no GitHub releases, and the linked `FINAL_QA.md` was missing from `main`.

## What to build and how to check it

### 1 · Identity and the opening

- [x] Keep Geist, Barlow Condensed and Plex. Lead with the name, role, plain-language work summary, CV, profile links and a direct route to Selected work.
- [x] Type DANIAL, show the six bytes and form the letter shapes from points. Skip on input, repeat visits, deep links and reduced motion. Never hide the final name behind a stalled loader.
- [x] Use five projected switch parts, pressure, a wire and code layer, a local lens, release shockwave and physical rebound. Retain touch and keyboard controls.
- [x] Dissolve whole words into a contour surveyed from the actual map. Keep this reversible. The rejected blue concentric tunnel stays out.

**Verify** by delaying the script, holding the switch, reversing the scroll and losing a WebGL context. See [world](src/world.js), [pressure](src/pressure.js), [ink transition](src/impression.js), [entry checks](tests/entry.py) and [recovery](tests/recovery.py).

### 2 · Work and engineering evidence

- [x] Connect four draggable terrain landmarks and an editorial index to the same case studies. Preserve direct URLs, Back, focus restoration, touch controls and reduced motion.
- [x] Build an illustrated gallery with an X-ray view, component drawings, three inspectable stages per case and links to the relevant code.
- [x] Give every case a local demonstration, changeable inputs, a comparison with the initial result and a clear statement of limits.
- [x] Let visitors filter 11 smaller projects, try a scoped experiment for each and follow three source anchors per entry.

| Project | Visitor action | Boundary |
|---|---|---|
| ListJet | Change supplier data, fees and margin. Follow the listing line and inspect its decision. | Nothing is posted to a marketplace. |
| Video Search | Reweight visual and speech rankings, mute speech and inspect timestamps. | Three illustrated results. No video file or model download required. |
| Transformer | Choose a token and remove the causal mask. | One illustrative head with fixed vectors. |
| PayBridge | Test matching, duplicate claims, missing notifications and other edge cases. | Simulated records. Provider parsers remain unfinished in the underlying project. |

**Verify** the [four projects](src/projects.mjs), [archive](src/library.mjs), [calculation models](src/models.mjs) and [detail checks](tests/details.py).

The [source index](docs/source-index.md) lists 60 distinct cited ranges in 25 files across 17 public repositories, plus the five dated changes. The pinned files and history dates were checked through GitHub. Markdown citations open in source view.

### 3 · Engineering Lab

- [x] Break the four prints apart around the clean-merge warning, then let visitors investigate why separate edits can still fail together.
- [x] Replay two recorded Concord runs. Show the worker scopes, candidate, shared contract and separate approval step. Allow failure injection, repair, replay, rewind and reset.
- [x] Align both traces on a shared scrubber with a movable divider. Show six inspectable nodes and the two source fixtures.
- [x] Switch into retrieval or attention. Keep the corresponding project one action away.
- [x] Carry the worker lines into the DH monogram, then reveal the portrait.

**Verify** that the failure stays blocked, success needs approval and no branch, provider call or actual worker process is started by the site. See [fixture logic](src/fixture.mjs), [comparison](src/compare.mjs), [evidence](public/evidence/) and [journey tests](tests/journey.py).

### 4 · About and capabilities

- [x] Pair a first-person biography with a monochrome cap portrait, a dot print and an inspection treatment. The image is a generated interpretation of a reference.
- [x] Provide an accessible résumé reader and a downloadable PDF.
- [x] Build a rotating desk with magnification, arrow controls and six destinations. The laptop, notebook, CV, attention layers, receipt printer and robot each go somewhere useful.
- [x] Show five expandable changes tied to real commit dates instead of speculating about personal milestones.
- [x] Place 15 technologies across three eight-position groups. Rotate or stop the globe, select a technology, show relationships and link each decision to its case and source.

**Verify** every desk exit and every skill. See [desk](src/desk.js), [skills](src/skills.mjs), [history](src/revisions.mjs), [globe](src/globe.js) and [desk tests](tests/desk.py).

### 5 · Contact, return and discoveries

- [x] Lift the preceding surface to expose a dark contact page. Keep the address, copy button, GitHub, LinkedIn, CV and return action visible without solving a puzzle.
- [x] Give the closing letters springs, let the contour lines respond and add a small robot with expressions. Limit the loose Esc key to two evasive moves.
- [x] Re-form DH from the closing letters on return. A second activation of the header mark reveals another short transformation.
- [x] Provide hold-M inspection and an eye toggle, contextual cursor labels, magnetic feedback, opt-in sound and motion controls. Show real scene measurements.

**Verify** copy success and fallback, keyboard dismissal, return and motion changes. See [contact](src/contact.js), [signature](src/signature.js), [inspection](src/diagnostics.js) and [position checks](tests/position.py).

### 6 · Find work and take an experiment with you

Make the extra project depth useful to a visitor who has only a minute. The additions share the current typography, project art and motion preferences.

- [x] Add a searchable index with 43 destinations across projects, smaller experiments, technical skills, the desk, CV and key destinations. Support touch, arrow keys, Enter, Escape, / and Ctrl or Cmd + K. Direct links can open individual experiments and skill evidence. See [routing tests](tests/finder.py).
- [x] Let visitors save a local run from each of the four project models, restore inputs and compare a saved result against current settings. Use the same four slots in Work, cases and Lab. Keep an in-memory copy if browser storage is unavailable. See [saved-run tests](tests/runs.py).
- [x] Render an illustrated, downloadable result card from the actual inputs and outputs. Feed it through a miniature print slot, give the reader a preview and a full-resolution PNG, and skip the motion when asked. Explain the model limits on the card and keep user data local.
- [x] Give each cover a short animation when selected in view. ListJet feeds the receipt, Video Search advances the film, Transformer separates the attention layers and PayBridge lifts the payment slip. The artwork settles back in place. X-ray and reduced motion use the resting artwork.
- [x] Verify search, saving, restoring, clearing and exporting on desktop and narrow touch layouts, including keyboard paths. Rebuild `dist/` and refresh the [map](docs/views/map.jpg), [work](docs/views/work.jpg), [Lab](docs/views/lab.jpg) and [desk](docs/views/desk.jpg) screenshots. The work screenshot shows the Transformer layers partway through the animation.

**Verify** the [cover artwork](src/editions.mjs) and [motion](src/press.css) with keyboard selection and touch controls. The Chromium checks exercised all four covers at 1440 × 900 and 390 × 844, including X-ray, reduced motion and opening a case. See the [search](tests/finder.py), [saved-run](tests/runs.py) and [PNG export](tests/cards.py) checks.

### 7 · Delivery and reliability

- [x] Ship local fonts, media, artwork, mesh and shader files. Use WebGL 2 with Canvas and image fallbacks, a text index when scripting fails and a working 404 page.
- [x] Support mobile portrait and landscape, keyboard use, reduced motion, browser history and short-window reflow. Check for overlaps, missing assets, runtime errors and leaked listeners.
- [x] Run a clean install, development edit, production build, automated tests, browser checks and a fresh clone comparison.
- [x] Capture desktop, phone and tablet screenshots plus two actual walkthroughs.
- [x] Publish the [final QA report](FINAL_QA.md) and the source, deployment and evidence ZIPs on [GitHub Releases](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.0). Download all four files linked from the release, including the checksum manifest, and verify the three ZIPs with SHA-256. The source matched all 202 files at `v1.2.0`, the deployment matched all 29 files in `dist/`, and the evidence matched the tagged QA report and four desktop screenshots. The evidence also includes three phone and tablet screenshots and two walkthroughs.

## Patch verification

- [x] Reproduce the WebKit failure on a rapid second tap in the 1.2.0 gallery. Keep cover rotation and replace its animated brightness filter with a separate shadow. Cover repeated selection and X-ray with [the regression test](tests/gallery.py).
- [x] Share 13 SVG pieces across cases and the gallery, preserve activation on entry and replay the artwork after it reaches a case. The page HTML shrank from 225,200 bytes to 179,519 in the shared artwork change and 179,346 in the release. See the [motion tests](tests/covers.py).
- [x] Use sustained frame timing to adjust the hold, fold and skill labels. Defer character artwork to first inspection. Repeat the [4× CPU stress check](tests/stress.py) with the same Chromium instance settings for each version.
- [x] Give all 43 search results their own artwork. Include 15 distinct skill keys, show thumbnails on compact screens and open the selected destination from its desktop preview. See [the print sheet](src/find-prints.mjs) and [browser checks](tests/finder.py).
- [x] Start the return animation from the visible contact lettering even when the page stops 87 pixels short of the end. Test both landing positions on desktop and touch.
- [x] Listen for stale results after modal close using Orca’s speech output log. Label every experiment slider explicitly, announce only deliberate changes and check the return to Search, About and Contact.
- [x] Rerun browser, build and accessibility checks on the updated release, refresh the walkthroughs and verify all final archives against the tag.

### Published 29 December 2026

The [release](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.1) links to three ZIPs, two MP4s and the SHA-256 manifest in [v1.2.1-downloads](https://github.com/DanyVX/Danial-Hassan-Portfolio/tree/v1.2.1-downloads/release-downloads). All six files were downloaded from those links. The five checksums matched. The source matched all 215 files in [v1.2.1](https://github.com/DanyVX/Danial-Hassan-Portfolio/tree/v1.2.1). That download started without an install, passed 34 tests and rebuilt the exact 30-file deployment. The offline gallery opened all 85 images in Chromium, Firefox and WebKit at 320 and 1440 pixels. The two video files have 21 and 16 chapters.

At the release check, the source and production files on `main` matched the release. The later Pages build adds a separate publication target and leaves the portable `dist/` unchanged.

The [release report](FINAL_QA.md) covers [a43f715](https://github.com/DanyVX/Danial-Hassan-Portfolio/commit/a43f7155637acb30f67b3d4cbb93c4fe583af71e). The clean clone passed all 34 code tests and all 52 browser and delivery checks. Both Node 22.12 and 24.22 rebuilt the same 30 production files.

The expanded [accessibility checks](tests/a11y.py) covered 59 states across three viewport sizes with no failing WCAG rules at this stage. They include empty search, X-ray, the inspection panel, desk close-up and skill selection.

The following comparison measures [a799ab4](https://github.com/DanyVX/Danial-Hassan-Portfolio/commit/a799ab4), the step that introduced adaptive rendering. The release report gives separate results for the final version. Three separate runs of each build at 412 × 839 with touch, 2× pixels, Canvas and 4× CPU slowdown gave these median animation callback rates. A higher rate indicates more opportunities to draw. This measures the headless browser on one machine, with variation between runs. The scroll difference is small.

| Scene | v1.2.0 | After adaptive rendering |
|---|---:|---:|
| Hold | 17.3 Hz | 20.6 Hz |
| DH to terrain | 12.6 Hz | 18.9 Hz |
| Globe | 14.7 Hz | 22.7 Hz |
| Full scroll | 21.5 Hz | 22.6 Hz |

## Follow-up checks

The earlier Cloud checks below used the production build from [`238571d`](https://github.com/DanyVX/Danial-Hassan-Portfolio/commit/238571dbf76035bec9a1c01f8b16e5bca3fc6e0f).

- [ ] Profile the hold, globe and full scroll on physical mid-range phones, including iOS Safari and Android Chrome.

  A 412 × 839 Chromium touch emulation passed hold and release, globe selection and pause, and scrolling from the top to the footer without a script error. Isolated Cloud stress samples with the Canvas renderer and 4× CPU slowdown measured animation callback rates of about 6 Hz during the hold, 5 Hz on the globe, and 3 Hz during the full scroll. These measurements describe the Cloud browser. Physical iOS Safari and Android Chrome profiling remains open.

- [ ] Run a manual screen-reader pass and observe a first-time visitor without guidance.

  A fresh Chromium keyboard walk-through verified the accessible landmarks and names, the skip link, search result focus, case and CV dialogs, and focus restoration. The script-free view exposed 16 articles and the CV link. The [axe suite](tests/a11y.py) found zero failing rules in 44 scans at 1366 × 768, 390 × 844 and 320 × 568. The patch adds a 37-action pass through Chromium with Orca 48.1 and AT-SPI. Its speech output included the four main navigation links beyond Home, the project search, a named price control, a recalculation, the simulation stage, CV, desk, copy feedback and return link. A manual listening test and an unguided visitor session still need separate reviews.

- [ ] Confirm external profile presentation from a signed-in account. The site already uses the supplied destinations.

  Both profile URLs in the built site match the supplied destinations. GitHub's authenticated account API and public profile API both returned `DanyVX` and the display name Danial Hassan. LinkedIn returned HTTP 999 to the public Cloud request. Signed-in visual review of the profile pages remains open.

- [x] Publish the portfolio on GitHub Pages with canonical metadata, search indexing and verified public access.

  The [live site](https://danyvx.github.io/Danial-Hassan-Portfolio/) serves the [gh-pages branch](https://github.com/DanyVX/Danial-Hassan-Portfolio/tree/gh-pages) over HTTPS. The [first deployment](https://github.com/DanyVX/Danial-Hassan-Portfolio/actions/runs/52486323607) succeeded. Anonymous requests returned the homepage and all 30 production files byte for byte. A nested missing path returned the custom 404 with a link to the portfolio. The separate Cloud preview requires authentication.

## Repository update practice

The current development branch is [main](https://github.com/DanyVX/Danial-Hassan-Portfolio/commits/main/). Each verified change is committed and pushed as a coherent update. Runtime changes include a rebuilt `dist/` and their affected checks. Documentation-only changes leave build output intact. The commit history shows what actually reached GitHub. This plan records scope and decisions. It contains no preview session URLs, credentials or private conversation text.

[Implementation guide](MASTER_BLUEPRINT.md) · [Motion system](ANIMATION_SYSTEM.md) · [Storyboard](STORYBOARD_VERIFICATION.md) · [Deployment](DEPLOYMENT.md)
