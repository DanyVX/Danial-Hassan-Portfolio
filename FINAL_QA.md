# Release verification · 1.2.1

**Ready with documented limitations.** These results cover the production files from [a43f715](https://github.com/DanyVX/Danial-Hassan-Portfolio/commit/a43f7155637acb30f67b3d4cbb93c4fe583af71e). Subsequent documentation edits leave the site unchanged. [Release downloads](https://github.com/DanyVX/Danial-Hassan-Portfolio/releases/tag/v1.2.1) include the source, static build, image gallery, two walkthroughs and SHA-256 checksums.

## What passed

| Check | Evidence |
|---|---|
| Fresh installation | A new GitHub clone with Node 24.22.3 and npm 11.19.1 passed `npm ci`, a development edit and restoration, the production build and all **34 code tests**. Its `dist/` matched the tracked files byte for byte. Node 22.12.0 and npm 10.9.0 also rebuilt the extracted project with install scripts disabled and passed all 34 tests. |
| Packaging and delivery | The included build started without installing packages. All 30 files (2,944,897 bytes) matched the server responses. MIME types, HEAD, Brotli, gzip, revalidation, MP4 and PDF ranges and 404 recovery passed. The original Geist, IBM Plex Mono and CV files match the handoff ZIP. |
| Browser suite | **52 of 52 checks passed** on the clean checkout. The [runner](tools/verify.py) uses Playwright 1.62.0. Fourteen groups ran in Chromium 156.0.8078.79, Firefox 153.0 and WebKit 26.5. Nine specialized Chromium checks and one delivery check complete the set. |
| Layout and navigation | All 19 viewport sizes passed in all three engines. The checks include touch, desktop, keyboard, cold links, Back, focus, interrupted entry, repeated gallery taps, reduced motion and short layouts. Chromium also covered zoom from 80% to 400%. |
| Projects and Lab | Four demos, 11 smaller experiments, source stages, 43 search results, the six desk objects and 15 skills were exercised. Tests covered failure injection, repair, explicit approval, stage comparison, saved run replacement and restore, blocked storage and four 1200 × 1500 PNGs at wide and narrow widths. |
| Resilience | Script-disabled and blocked-script views, missing media, interrupted press, Canvas, forced WebGL and loss of the WebGL context passed. After context loss, a project could still be opened. The Chromium listener count stayed at 403 after 4, 8 and 12 visits through the test loop. |
| Accessibility | axe-core 4.11.1 found **zero violations in 59 scans** using WCAG A/AA rule tags at 1366 × 768, 390 × 844 and 320 × 568. The scans include empty search, X-ray, print, the desk, skills and the CV. Automated checks cover part of the standard. |
| Visual review | The offline gallery contains 36 desktop, 36 phone and 9 tablet captures plus four exported cards. Open `index.html` in the extracted screenshots folder. The two chaptered videos record real browser actions, including touch emulation. |

### What the screen reader caught

Orca originally announced an unrelated search ranking or archive result after a dialog closed. Some sliders were missing a spoken name. The [feedback code](src/feedback.js) now separates persistent results from short announcements, and the slider labels target their inputs explicitly.

A 37-action Chromium pass on Linux with Orca 48.1 and AT-SPI checked speech output with automatic full-page reading off. It included both skip links and navigation, search, opening ListJet, changing supplier cost from $25 to $26, hearing the new $36.84 suggested price, printing, stepping Concord, opening the CV and desk, copying email and returning home. The unrelated results were absent. This checks the text sent for speech. Manual listening, timing, VoiceOver and TalkBack remain open.

## Performance

Three local Lighthouse 13.9.1 runs per profile used headless Chromium with the GPU disabled. These are medians. The mobile performance scores were 79, 83 and 88. Total blocking time varied from 455 to 902 ms, the largest remaining loading cost.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Desktop | 100 | 100 | 100 | 54 | 0.45 s | 10 ms | 0 |
| Mobile | 83 | 100 | 100 | 54 | 1.81 s | 630 ms | 0 |

The load transferred about 824 KiB. The two crawl checks flag the deliberate `noindex` policy and the hidden PNG link, which receives its URL after an export is generated. The download itself was exercised. Field Core Web Vitals and real-user interaction latency are unavailable for a private preview.

Isolated Chromium Canvas samples used the page’s animation callbacks. They measure opportunities to draw on this machine. They do not measure a device’s displayed frame rate.

| Viewport | Hold | Moving through the fold | Globe | Full forward / reverse scroll |
|---|---:|---:|---:|---:|
| Desktop 1366 × 768 | 57.1 Hz | 48.8 Hz | 55.9 Hz | 46.6 / 49.3 Hz |
| Touch 390 × 844, 2× | 57.8 Hz | 59.6 Hz | 59.6 Hz | 58.2 / 59.7 Hz |
| Touch 412 × 839, 2×, 4× CPU slowdown | 17.4 Hz | 16.7 Hz | 23.5 Hz | 22.3 Hz forward |

The throttled hold reached a 150 ms 95th-percentile frame interval. A slow phone may visibly stutter. The motion switch and direct links remain available. For the earlier repeated comparison against 1.2.0, see [patch verification](PLAN.md#patch-verification).

## Five ways through the portfolio

These are scripted visits and a design review. None represent an independent user study.

| Visitor | What the review found |
|---|---|
| Recruiter | The opening names Danial and his role. Selected work, the source links, résumé, email and profiles are accessible without waiting for a scroll sequence. |
| Senior engineer | Changing a pricing input changes the result. Each case links its three component stages to source. Concord demonstrates why passing a file merge is insufficient and keeps acceptance a separate action. The models state their limits. |
| Creative developer | Holding DH, reversing the transition and inspecting the prints expose different layers. The return uses the actual footer letters. The illustrated desk provides six optional shortcuts. |
| Phone user | Touch, the small gallery, compact search, Lab controls, globe, CV and footer worked at narrow widths. A slow processor still makes the heaviest scenes less fluid. |
| First visit | The name resolves on a fresh load. Navigation can interrupt the sequence. On a return visit the intro yields immediately. Recall and the desire to explore need a person to judge. |

## Creative review

The earlier working copy scored 77/100. Applying the same weights to the rendered views and interactions gives **86/100**. This is an internal judgment. It measures neither visitor preference nor performance against another designer.

| Criterion | Earlier | Release | Reason |
|---|---:|---:|---|
| First impression | 9/12 | 10/12 | The switch, role and skip paths read clearly during entry. |
| Originality and identity | 8/12 | 10/12 | Custom project prints, desk, source-linked experiments and the returning DH reinforce one identity. |
| Art direction | 8/10 | 9/10 | Paper and ink carry through the fold. The saturated tunnel is gone. |
| Typography and composition | 7/8 | 7/8 | The original type survives compact, wide and zoomed layouts. Some technical panels remain dense. |
| Motion | 10/13 | 11/13 | Pressure, reconstruction, chapter transitions and return are reversible or interruptible. Heavy scenes can drop frames. |
| Interactive engineering | 10/12 | 11/12 | Inspection, failure injection, saved inputs and PNG export have working consequences. |
| Project demonstrations | 8/10 | 9/10 | Four layered examples and eleven smaller experiments link to code. |
| Mobile | 7/8 | 7/8 | The gallery crash was fixed and result thumbnails are visible. Hardware profiling remains open. |
| Performance and accessibility | 5/8 | 6/8 | Adaptive drawing, fallback paths, focus, zoom and assistive technology checks improved coverage. |
| Professional credibility | 5/7 | 6/7 | Five public changes supply dates. The portfolio avoids invented client, employment or performance claims. |

## Ten weaknesses addressed or bounded

1. Rapid taps could crash WebKit. The gallery now shades covers using an overlay. Repeated touch selections have a regression test.
2. The return depended on the last scroll pixel. It now checks the visible letters, including an 87-pixel early stop.
3. The rejected blue tunnel broke the transition. Type now folds into the map's own ridges. The tablet captures show the change at 815 × 786.
4. The key and globe were costly on slow devices. Both reduce detail under sustained load. The stress results show the remaining cost.
5. The gallery and case artwork diverged. Both now use the same 13 SVG parts and move under the same motion preference.
6. Search results were difficult to distinguish on a phone. Each of 43 destinations has a distinct print, including 15 illustrated skill keys.
7. An example disappeared after navigation. Visitors can now save one run per project, compare and restore it, or print the actual result to a PNG.
8. Assertions about projects were hard to check. The [source index](docs/source-index.md) lists 60 distinct line ranges in 25 files across 17 public repositories. A compact archive experiment still covers less than a full case.
9. There was insufficient evidence for a personal chronology. Dated public commits supply the history. The generated portrait interpretation and project-based CV warrant owner review.
10. Automated coverage missed assistive technology behavior. Keyboard, focus, zoom and reader checks add evidence. Manual listening and unguided visits remain open.

## Reproduce the checks

Use the [setup instructions](README.md#run-the-browser-checks) to install Playwright, the engines and axe-core. Start the project in one terminal and run the browser suite in a second.

```sh
npm ci
npm run build
npm test
npm start -- --host 127.0.0.1 --port 3000
```

```sh
python tools/verify.py --jobs 2
```

The screenshots ZIP includes `Checks.txt` with the run logs and measurements. The [scope matrix](PROMPT_VERIFICATION.md), [feature register](FEATURE_REGISTER.md), [storyboard](STORYBOARD_VERIFICATION.md) and [comparison](COMPETITIVE_AUDIT.md) distinguish working features, visual judgments and alternatives.

## GitHub Pages launch

The public build uses the same scripts, styles, fonts, media, CV and project data as the portable build. The homepage adds canonical, social and structured profile URLs and permits indexing. The custom 404 uses paths under the repository name. The [public delivery check](tests/pages.py) compared the homepage and all 30 hosted files byte for byte, then confirmed that a nested missing route returned the custom error page with HTTP 404. The [Chromium smoke test](tests/browser.py) ran against the public HTTPS address in desktop, simulated mobile and reduced-motion contexts. The map, case studies, lab, CV download, contact controls and keyboard return passed with no unhandled script or resource errors.

## Remaining boundaries

The private conversation, full reel playback and signed-in LinkedIn presentation were unavailable. No visitor panel, employment claims, live payments or external merge operations are implied. The site uses local examples and a scripted Concord replay. The [public portfolio](https://danyvx.github.io/Danial-Hassan-Portfolio/), source and downloadable materials are available without a login. The separate private preview returned HTTP 401 without authentication. The [deployment guide](DEPLOYMENT.md) explains how to verify the public build.
