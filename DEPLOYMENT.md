# Run and deploy

The [GitHub release](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.1) includes five files plus `SHA256SUMS.txt`. To verify the three ZIPs and both MP4s, save them together and run `sha256sum -c SHA256SUMS.txt` or `shasum -a 256 -c SHA256SUMS.txt` on macOS.

| Download | Use |
|---|---|
| `Danial-Hassan-Portfolio.zip` | Edit the project, run the tests or serve its included build locally. |
| `Danial-Hassan-Deploy.zip` | Extract the 30 production files to a static server. `index.html` is at the archive root. |
| `Portfolio-Screenshots.zip` | Extract and open the offline gallery. The folder contains the verification report and test results. |
| `Portfolio-Desktop.mp4` and `Portfolio-Mobile.mp4` | Play the chaptered walkthroughs in an H.264 video player. |

## Local project

Extract the editable archive, enter its single project directory and use the Node.js LTS line. Minimum Node.js is 22.12. Tested with Node.js 24.22.3 and npm 11.19.1. The release includes a lockfile and a complete `dist/`.

```sh
npm ci
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000/. For a fast read of the included build alone, `npm start -- --host 127.0.0.1` works without installing dependencies. For editing, use `npm run dev`. Both accept `--port` and `--host`, then fall back to the `PORT` and `HOST` environment variables. The default listener binds all interfaces on port 3000. Use loopback for machine-only access.

## Static hosting

1. Extract the deployment archive into a site's document root. It opens directly to `index.html`. Alternatively build the source using `npm ci && npm run build` with `dist` as the publish directory. Start with a clean directory when removing or renaming any assets. The build copies files into `dist`.
2. Serve over HTTPS for the Clipboard API. The static page includes a manual copy fallback. Use the host's access controls for private sharing. The included `noindex,nofollow,noarchive` is a crawler preference. It does not control access.
3. Set `404.html` as the host's missing-page response with a 404 status. All project and section links use hash routes. They require no history fallback or server-side routing. Deploy at the domain root by default. Under a subdirectory, adapt the two root-relative paths in `public/404.html` and rebuild.
4. Serve WOFF2, WebP, SVG, JPEG, JSON, PDF, MP4 and WebM with their normal MIME types. Allow byte ranges for video and PDF. Enable gzip or Brotli for scripts, CSS, text and SVG. These files keep stable names, so use revalidation or purge old versions together. A strict policy must accommodate the inline styling, generated image URLs and JSON-LD used by this build.
5. Test the root, `#map`, `#project/listjet`, `#archive`, `#lab`, `#about`, `#skills` and `#contact` in a fresh tab. Check Back, the CV download, keyboard navigation and the missing-page link. Locally `node tests/delivery.mjs` checks the bundled Node server against `dist`. The assertions about caching and compression are specific to that server.

## GitHub Pages

The [public portfolio](https://danyvx.github.io/Danial-Hassan-Portfolio/) is served over HTTPS from the root of the [gh-pages branch](https://github.com/DanyVX/Danial-Hassan-Portfolio/tree/gh-pages). The source stays on `main`. A push to `main` alone leaves the live site unchanged.

Run these commands in a clean checkout to reproduce the public build and compare it with the deployed files. The last command uses Python 3 with the standard library and needs internet access.

```sh
npm ci
npm test
npm run build:pages
python3 tests/pages.py
```

The Pages build writes `.pages/Danial-Hassan-Portfolio/`. It sets the canonical address, social image and profile URL, allows search indexing and adjusts the 404 link and font path. The empty `.nojekyll` file keeps the static output intact. Before a new deployment, serve `.pages/` with a local static server and check the project subdirectory. Publish only the contents of `.pages/Danial-Hassan-Portfolio/` to the root of `gh-pages`, including `.nojekyll`. Remove stale site files when replacing a build. Once GitHub reports a successful deployment, rerun `python3 tests/pages.py`. The check will catch a stale cache or a different build.

For a browser check with the [test dependencies](README.md#run-the-browser-checks) installed, run the following command.

```sh
TEST_URL=https://danyvx.github.io/Danial-Hassan-Portfolio/ python3 tests/browser.py
```

The ordinary `npm run build` keeps `dist/` portable and requests no indexing. Setting `SITE_URL` on that command adds canonical and social metadata without changing the indexing policy. Neither build command uploads any files. The public site includes the CV and professional contact details. The separate Cloud preview requires authentication.

## Rollback and portability

For GitHub Pages, revert a deployment commit on `gh-pages` to republish its predecessor. For other hosts, retain the previous deployment ZIP. Replace the document root as a unit and revalidate cached files to roll back. Install packages afresh on each operating system because esbuild includes a platform-specific binary. Do not upload the editable archive, tests, reports or package directory as public site content. The [QA report](FINAL_QA.md) lists local verification commands and coverage boundaries.
