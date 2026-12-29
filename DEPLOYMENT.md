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

## When choosing to go public

The source repository is public. The running preview is private. To publish with indexing, change the robots tag in `src/page.mjs` and set the final directory URL at build time. Keep the error page excluded. For example, on a POSIX shell with the actual domain substituted, run the following command.

```sh
SITE_URL=https://example.org/ npm run build
```

`SITE_URL` is optional. It sets the canonical address, absolute social preview paths and structured profile URL. It never publishes files. Check the profile, supplied email, local résumé, generated portrait interpretation and links against what you wish to make public. The download includes professional contact information. There is no analytics service, API key, backend, paid account or remote model to provision.

## Rollback and portability

Retain the previous deployment ZIP. Replace the document root as a unit and revalidate cached files to roll back. Install packages afresh on each operating system because esbuild includes a platform-specific binary. Do not upload the editable archive, tests, reports or package directory as public site content. The [QA report](FINAL_QA.md) lists local verification commands and coverage boundaries.
