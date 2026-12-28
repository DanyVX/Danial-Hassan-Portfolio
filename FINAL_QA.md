# Release verification · 1.2.0

The production site was rebuilt from the tracked files at [`238571d`](https://github.com/DanyVX/Danial-Hassan-Portfolio/commit/238571dbf76035bec9a1c01f8b16e5bca3fc6e0f). The release adds documentation to that tested site. See the [release downloads](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.0) for the editable project, static deployment, evidence and checksums.

## Results

| Check | Result |
|---|---|
| Clean install and production build | Node 24.22.3 and npm 11.19.1 installed from the lockfile. The rebuilt `dist/` matched the tracked build byte for byte. |
| Automated code checks | All 32 passed. They cover the four project models, saved runs, print art, Concord fixtures, site metadata, geometry and motion. |
| HTTP delivery | All 29 production files matched their local bytes, MIME types and HEAD metadata. Brotli and gzip, cache revalidation, PDF and video ranges, and the 404 response passed. |
| Search and saved runs | Chromium verified all 43 searchable destinations and their category totals, keyboard and touch navigation, run persistence, replace and restore, shared slots, clearing and blocked storage. The narrow test views were 390 × 844 for search and 320 × 568 for saved runs. |
| Result cards | Chromium generated and downloaded all four 1200 × 1500 PNGs at 1366 × 768 and 320 × 568. Checks covered changed inputs, scoped storage, focus return and exports from the case, gallery and Lab. The final rerun on this build used a 20-second assertion timeout after the default timed out. |
| Cover motion and fallback | Chromium exercised the four cover effects at 1440 × 900 and 390 × 844. The X-ray view and reduced-motion mode used the resting artwork. The script-free project index remained readable. |
| Visual evidence | The evidence ZIP contains the four repository views at 1440 × 900, two phone captures at 390 × 844 and a tablet desk capture at 820 × 1180. Two silent browser recordings show the live desktop and phone flows. These are current release captures. Numbered images cited in the original verification matrix refer to its earlier review. |

The broader project review recorded 19 viewport sizes across Chromium, Firefox and WebKit and 44 automated axe scans. Those are historical results documented in [Project status](PROJECT_STATUS.md). The focused release browser checks above used Chromium. The evidence ZIP includes the build, delivery and browser results available for this release.

## Five visitor paths

| Destination | Reproduce the check |
|---|---|
| Home | Hold and release DH, then follow Project map. Reverse the scroll and use a direct case URL. Use reduced motion and reload to check the readable entry. |
| Selected Work | Cycle the four covers with the gallery arrows or the focused cover's arrow keys. Toggle X-ray, then search for ListJet. Save a run, change a value, restore it and download a result card. |
| Engineering Lab | Select Incompatible and scrub to the last stage. Confirm the failed contract blocks review. Switch to Compatible at the same point and approve the passing run explicitly. |
| About | Open the desk, select an object and follow its destination. Use Back to check focus. In Tools I use, select a technology and follow the linked project evidence. |
| Contact | Tab through email, copy, profiles and CV. Activate the return control and confirm navigation reaches Home. |

## Ten refinement checks

1. Preserve the readable name during loading and script failure.
2. Keep hold and release usable with a pointer, keyboard and touch.
3. Keep map labels reachable in narrow and short viewports.
4. Preserve cover selection, artwork and X-ray across motion settings.
5. Keep case deep links, Back and focus restoration consistent.
6. Keep the search, saved state and card controls usable on narrow screens.
7. Maintain an explicit approval step for the passing Concord replay.
8. Keep desk exits, skill links and CV navigation reachable.
9. Preserve copy and return controls under reduced motion and keyboard navigation.
10. Keep the static build portable with local assets, correct HTTP delivery and a readable fallback.

## Reproduce the checks

Use the editable source ZIP or a checkout of the release tag. Start the local test server in a second terminal after building.

```sh
npm ci
npm run build
npm test
npm start -- --host 127.0.0.1 --port 3000
```

```sh
node tests/delivery.mjs
python3 tests/finder.py chromium
python3 tests/runs.py chromium
python3 tests/cards.py chromium
```

The browser checks require Python Playwright and Chromium. Refer to [Deployment](DEPLOYMENT.md) for the browser-facing paths and static host settings. The [scope matrix](PROMPT_VERIFICATION.md), [feature register](FEATURE_REGISTER.md) and [storyboard verification](STORYBOARD_VERIFICATION.md) link individual behaviors to their source and checks.

## Open follow-ups

Physical mid-range iOS and Android profiling, a manual screen-reader pass, first-time visitor observation and signed-in profile presentation remain open. The interactive models use local illustrative data. The release publishes the code and downloads on GitHub. The running site remains a private preview, and GitHub Pages is disabled.
