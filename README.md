# Danial Hassan · Software & AI Engineer

**[Live portfolio](https://danyvx.github.io/Danial-Hassan-Portfolio/)** · [Portfolio plan and progress](PLAN.md) · [Commit history](https://github.com/DanyVX/Danial-Hassan-Portfolio/commits/main/) · [Feature register](FEATURE_REGISTER.md) · [Deployment](DEPLOYMENT.md)

An interactive portfolio built with native JavaScript, WebGL 2 and Canvas. An exploded DH switch unfolds into four project summits. Inspect a model, test a failing merge or go directly to the work.

[![Danial Hassan portfolio opening with the five-part DH switch](public/media/portfolio.jpg)](https://danyvx.github.io/Danial-Hassan-Portfolio/)

## Open the included build

Use Node.js 22.12 or newer. The release was built with 24.22.3 and npm 11.19.1. From the extracted folder run the following command, then visit [localhost on port 3000](http://localhost:3000/).

```sh
npm start
```

The checked-in `dist/` needs no package install for this command. Opening the HTML directly from the file manager bypasses HTTP, which some of the interactions depend on.

## Edit and rebuild

```sh
npm ci
npm run dev
```

Save a change in `src/` or `public/` and refresh the browser when the console reports an update. Stop the development server with Ctrl+C. Produce a minified build and run the fast checks with these commands.

```sh
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 3000
```

Each project has a single optional local save. Only pressing Save run or Update run stores inputs. The other examples for that project see the same saved values. When device storage is blocked, the page remembers them in memory until reload. Nothing is uploaded.

A first install needs the npm registry or an existing package cache. The only build dependency is esbuild. There are no API keys, third-party font calls, remote rendering services or application servers to configure. External profile and source links leave the site. The portable build in `dist/` requests no indexing. The [public site](https://danyvx.github.io/Danial-Hassan-Portfolio/) uses `npm run build:pages` and allows indexing. See [Deployment](DEPLOYMENT.md) for the build and verification commands.

## Run the browser checks

The browser suite is optional for local development. Start the included preview first. In a second terminal, install Python Playwright and Pillow in a virtual environment, install the browser engines, and supply a local copy of axe-core for accessibility checks. The following commands use a POSIX shell.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright==1.62.0 Pillow==13.0.0
python -m playwright install chromium firefox webkit
npm install --prefix .venv --no-save --ignore-scripts axe-core@4.11.1
export AXE_PATH="$PWD/.venv/node_modules/axe-core/axe.min.js"
python tools/verify.py --jobs 2
```

Linux may also need Playwright's browser system dependencies. Chromium tests prefer `chromium` on PATH and otherwise use Playwright's browser. The [runner](tools/verify.py) checks the served files, exercises all three engines and runs timing samples in isolation. `python tools/verify.py --list` lists each check. Use names to select a subset, for example `python tools/verify.py chromium-gallery webkit-gallery`. Logs go to `test-results/`. Set `TEST_URL` to the local server URL, with its trailing slash, when using a different port.

## Try it

- Hold and release the switch. Scroll in either direction, drag the terrain or go straight to Selected work.
- Open Search in the header or menu, or press **/** or **Ctrl/Cmd + K**. Search across all 43 illustrated destinations, narrow by category and open the highlighted result with Enter or its preview. Try `#archive/face`, `#skill/whisper` or `#retrieval` for a direct route.
- Pick a project. Change an input in its example, choose **Save run**, change it again and compare the two results. Restore the exact inputs or clear the saved run. Choose **Print card** for a 1200 × 1500 PNG of the current experiment. Select a component and open the corresponding source. Try the smaller projects in the archive too.
- In the Lab, introduce a contract mismatch, scrub to the check and compare it with a passing run. Both are scripted fixture replays. The browser never invokes real workers or processes a payment.
- Cycle the portrait, explore the six objects on the desk, or open a dated source change. Pick a technology for the code behind it.
- Hold **M** or use the eye control to inspect the page. Double-activate the header monogram at home. Try the loose key in the footer and the return control. The site starts silent. The motion switch respects reduced motion and lets you change it.
- Tab and Shift+Tab move between controls. Use Enter or Space to activate buttons and Escape to close an open overlay. The text index remains available when scripting fails.

## Inside the portfolio

| [Project map](docs/views/map.jpg) | [Selected work](docs/views/work.jpg) |
|---|---|
| ![Four labels on a contour map](docs/views/map.jpg) | ![ListJet, Video Search, Transformer and PayBridge](docs/views/work.jpg) |
| **[Failed integration check](docs/views/lab.jpg)** | **[Interactive desk](docs/views/desk.jpg)** |
| ![Two worker paths and the failed contract](docs/views/lab.jpg) | ![Six selectable objects on the projected desk](docs/views/desk.jpg) |
| **[Illustrated search](docs/views/search.jpg)** | **[Printable experiment](docs/views/run-card.jpg)** |
| ![Archive results and matching artwork](docs/views/search.jpg) | ![A saved ListJet pricing experiment](docs/views/run-card.jpg) |

## Edit the content

| Change | Source |
|---|---|
| Name, role, contact destinations | `src/profile.mjs` and the biography in `src/about.mjs` |
| Featured case studies, covers, examples | `src/projects.mjs`, `src/editions.mjs`, `src/examples.mjs`, `src/models.mjs` |
| Saved inputs and computed results | `src/runs.mjs`, `src/run-store.js`, `src/card.js` and `src/print-run.js` |
| Project archive, experiments and source anchors | `src/library.mjs`, `src/bench.mjs`, `src/archive-proof.mjs`, `src/library-sources.json` |
| Search results, artwork, tags and keys | `src/find-data.mjs`, `src/find-prints.mjs` and `src/find.js` |
| Skills, public commit history | `src/skills.mjs`, `src/revisions.mjs`, `src/revisions.json` |
| Concord replay evidence | `public/evidence/`, `src/fixture.mjs`, `src/lab.mjs` |
| CV contents, reader and file | `src/cv.json`, `src/cv.mjs`, `public/Danial-Hassan-CV.pdf` |
| Fonts, images, silent loops, sharing image | `public/fonts/` and `public/media/` |
| Layout, entry point, metadata | `src/site.css` and imports, `src/page.mjs`, `src/main.js`, `src/static.mjs` |

Optional asset tools run from this directory. `python3 tools/cv.py` needs ReportLab, FontTools and Brotli. `python3 tools/wordmark.py` regenerates the existing name outlines with FontTools and Brotli. `node tools/render-switch.mjs` renders the mechanical artwork offline with FFmpeg. These steps are unnecessary for a normal install. Keep the font and artwork notices bundled with the site. The About portrait is a generated monochrome interpretation of the supplied cap reference. Replace `public/media/danial.webp` if a literal source photograph is desired.

## Release notes and evidence

The [1.2.1 release](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.1) includes the editable source, the static site, a screenshot gallery, two chaptered walkthroughs and SHA-256 checksums. For the gallery, extract `Portfolio-Screenshots.zip` and open `index.html` locally. The arrow keys step through 81 browser captures and four generated run cards. To run the portfolio itself, use the source package and `npm start`.

- [Implementation and five destinations](MASTER_BLUEPRINT.md) · [Stage and status register](PROJECT_STATUS.md) · [Changes](CHANGELOG.md)
- [All 75 opportunities](FEATURE_REGISTER.md) · [35 additional storyboard concepts](STORYBOARD_VERIFICATION.md) · [Animation and controls](ANIMATION_SYSTEM.md)
- [Seven briefs and 35 section checks](PROMPT_VERIFICATION.md) · [Reference comparison](COMPETITIVE_AUDIT.md) · [Linked source lines](docs/source-index.md) · [Results, reproduction and limits](FINAL_QA.md)
