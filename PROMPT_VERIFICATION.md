# Scope and verification

This is a cross-reference for the work. It leaves personal messages, credentials and internal development conversations out of the site. The [plan](PLAN.md) gives the current scope. The [QA report](FINAL_QA.md) records measured results and limitations.

## Seven inputs, one project

| Input | Decision | Evidence |
|---|---|---|
| 1. Original project handoff | Keep the five destinations, existing source, DH identity, font files and direct contact information. | [Architecture](MASTER_BLUEPRINT.md), [source](src/), [assets](public/) |
| 2. Recovery and refinement | Continue the working implementation. Preserve existing behavior while correcting weak transitions and gaps. | [Stage history](PROJECT_STATUS.md), [changes](CHANGELOG.md) |
| 3. Creative interaction inventory | Separate five signatures, section interactions, small responses and hidden details. Count repeated mechanics once in engineering terms. | [Four layers and five signatures](ANIMATION_SYSTEM.md), [75 dispositions](FEATURE_REGISTER.md) |
| 4. Consolidated execution | Map 17 stages and 35 section checks to the source, plus nine motion sequences, mobile behavior and delivery. | [Stages](PROJECT_STATUS.md), section matrix below, [motion](ANIMATION_SYSTEM.md) |
| 5. Closure and acceptance | Require an actual build, clean install, visual and browser testing, recovery, walkthroughs and an honest limitation list. | [QA](FINAL_QA.md), [installation](README.md), [deployment](DEPLOYMENT.md) |
| 6. Comparative review | Inspect accessible reference actions, identify their purpose and choose original treatments. Do not infer superiority from totals. | [Reference comparison](COMPETITIVE_AUDIT.md) |
| 7. Creative storyboard | Give each of 35 more specific creative scenes an action, implementation and boundary. Include the optional desk and escaping decoration. | [Storyboard verification](STORYBOARD_VERIFICATION.md) |

Later design decisions keep the established typography and scrolling DH-to-roadmap connection. The shiny statue and full-screen blue tunnel are absent. A folded contour field replaces the latter. The cap portrait is a generated interpretation. Unsupported biographical dates have been replaced with real project commits. These adaptations account for decisions that differ from earlier examples.

The original archive, available project files and seven texts informed this check. The private external conversation and complete reel playback were unavailable. The register is limited to recoverable requirements. Hosting remains private despite the public GitHub source.

## 35 section checks

V is verified behavior, layout or a content check. R is a reviewed visual or refinement judgment. **25 V and 10 R**. The earlier evidence register had 14 V, 11 partial and 10 review items. The styling judgments do not count as automated passes. Each destination has exactly seven rows. All filenames below are relative to `src/`. Test names refer to `tests/`. Image numbers refer to the filename prefixes in the release gallery. See the [QA report](FINAL_QA.md) for the screenshots and walkthroughs captured for this release.

| ID | Destination | Level | Result | What was checked | Source | Evidence |
|---|---|---|---|---|---|---|
| H1 | Home | Reading order | V | Name and role lead, then direct work and the optional map. The key stacks above the name on phones. | `page.mjs`, `editorial.css` | responsive |
| H2 | Home | Elements | V | DH, social links, sound, motion and CV remain native controls. The name still reads without film. | `page.mjs`, `lettering.js` | browser, fallback |
| H3 | Home | Features | V | Skippable name composition, projected switch, pressure breakup and ink fold into four summits. | `compose.js`, `world.js` | entry, recovery |
| H4 | Home | Interaction | V | Pointer and keyboard release recover the key. Drag, zoom, reverse and direct navigation remain usable. | `pressure.js`, `map-controls.js` | journey, browser |
| H5 | Home | Theme | R | Ink and blue key on warm paper. Whole words become contour lines. No saturated tunnel. | `atlas.css`, `impression.js` | desktop 01–05, tablet 01–05 |
| H6 | Home | Content | V | The profile supplies Danial Hassan, role, public addresses and the unchanged CV. | `profile.mjs`, `page.mjs` | evidence, browser |
| H7 | Home | Refinement | R | Reviewed the first paint, skipped introduction, release, 815×786 transition and the short zoom layout. | `compact.css`, `world.js` | entry, zoom, walkthroughs |
| W1 | Selected Work | Reading order | V | The map is optional. The gallery shows name, purpose, stack and actions before the archive. | `work.mjs`, `library.mjs` | responsive, journey |
| W2 | Selected Work | Elements | V | Four distinct prints, X-ray, case controls, eleven archive entries and filters. | `editions.mjs`, `xray.mjs`, `library.mjs` | browser, details |
| W3 | Selected Work | Features | V | Four local models and twelve selectable source stages. Each smaller entry has a scoped experiment and three anchors. | `bench.mjs`, `cutaway.mjs`, `archive-proof.mjs`, `feedback.js` | core, details, evidence, runs |
| W4 | Selected Work | Interaction | V | Keyboard wrap, hover, swipe, case change, close, deep links and Back. Check the 43 illustrated destinations, saved inputs and four PNG exports. | `work.js`, `library.js`, `find.js`, `run-store.js`, `card.js` | expanded, continuity, finder, runs, cards |
| W5 | Selected Work | Theme | R | A receipt, film strip, layer stack and claim slip distinguish the work in color and silhouette. | `editions.mjs`, `gallery.css` | desktop 06–11 and 29–31 |
| W6 | Selected Work | Content | V | Examples distinguish sample fees, synthetic ranks, a toy head and unfinished provider parsers from full products. | `projects.mjs`, `models.mjs` | core, evidence, source review |
| W7 | Selected Work | Refinement | R | Reviewed the small deck, stacked case, dark example inputs, source legibility and project switching. | `work.css`, `bench.css` | mobile 06–11 and 29–31 |
| L1 | Engineering Lab | Reading order | V | The merge interruption sets up the problem. The graph, explanation, playback and comparison follow. | `page.mjs`, `lab.mjs` | browser, journey |
| L2 | Engineering Lab | Elements | V | Six node controls carry labels and stage-dependent values. Both evidence files and project links are local or pinned. | `fixture.mjs`, `lab.mjs` | evidence, journey |
| L3 | Engineering Lab | Features | V | Change the contract, compare both runs and approve the passing candidate independently. | `lab.js`, `compare.mjs` | details, core |
| L4 | Engineering Lab | Interaction | V | Pause, step, scrub, inspect, rewind, reset and change experiments on desktop and compact layouts. | `lab.js`, `examples.js` | timeline, expanded |
| L5 | Engineering Lab | Theme | R | Dark surface with branching paths, written state and different active and blocked signals. | `threads.js`, `lab.css` | desktop 12–17 |
| L6 | Engineering Lab | Content | V | Explicitly scripted disposable runs. No remote workers, provider calls, real pushes or simulated merge presented as a real action. | `fixture.mjs`, `lab.mjs` | core, evidence |
| L7 | Engineering Lab | Refinement | R | Reviewed vertical branch order and the transition from broken artwork through worker traces to portrait. | `story.js`, `darkroom.js` | browser, mobile 12–19 |
| A1 | About | Reading order | V | A short first-person introduction precedes deeper evidence. Phone layout keeps the portrait, biography and actions in order. | `about.mjs`, `sequence.css` | responsive, film |
| A2 | About | Elements | V | Monochrome image, optional dot print, desk controls, downloadable CV, dated entries and globe filters. | `about.mjs`, `desk.mjs`, `cv.mjs` | details, desk |
| A3 | About | Features | V | Six working desk routes, five dated project changes, 15 technologies and linked decisions. | `desk.js`, `revisions.mjs`, `skills.mjs` | desk, details |
| A4 | About | Interaction | V | Rotate, zoom, pause, choose a group, select a tag, follow its link and return. Portrait selection also works on touch. | `globe.js`, `darkroom.js` | journey, details |
| A5 | About | Theme | R | Character streams gather into DH, then reveal a portrait. The desk uses the same ink and paper palette. | `darkroom.js`, `desk-model.js` | desktop 18–25 and 28 |
| A6 | About | Content | V | The factual chronology links public changes. No invented life dates. The generated cap image is an interpretation of the visual reference. | `profile.mjs`, `revisions.mjs`, `cv.json` | evidence, PDF review |
| A7 | About | Refinement | R | Reviewed the transition, globe tag spacing, filters and evidence visibility. Rechecked the short laptop sizes. | `sequence.css`, `globe.js` | responsive, mobile 24–25 |
| C1 | Contact | Reading order | V | The main action is the visible address with copy beside it. Profiles, CV and return remain separate. | `about.mjs`, `closing.css` | responsive, browser |
| C2 | Contact | Elements | V | Letter springs, contour drawing, robot, copy feedback, social links and decorative Esc key. | `contact.js`, `about.mjs` | details, browser |
| C3 | Contact | Features | V | Paper edge lift, expressive character, two-hop key and sampled-letter return. | `contact.js`, `signature.js` | details, film |
| C4 | Contact | Interaction | V | Catch or release the key, pull a letter, copy the address or return. No required link can evade the visitor. | `contact.js`, `nav.js` | browser, details |
| C5 | Contact | Theme | R | Dark closing surface, large familiar type, pale print lines and restrained blue punctuation. | `closing.css` | desktop and mobile 26–27 |
| C6 | Contact | Content | V | Email, GitHub and LinkedIn match the supplied profile. The signed-in LinkedIn page and email delivery were not tested. | `profile.mjs`, `about.mjs` | evidence, browser |
| C7 | Contact | Refinement | R | Checked the lift on scroll, small screens, zoomed address width, final moment and return to home. | `contact.js`, `compact.css` | zoom, position, film |

## Closure criteria

| Group | Evidence | Residual limit |
|---|---|---|
| Recovery and scope | All eight original phase labels, 17 later stages, 35 section checks, 75 opportunities and 35 storyboard entries are accounted for. The five destinations and direct links are available. | Two research stages have external access limits. |
| Creative quality | Screens at desktop, phone and tablet widths, both walkthroughs, the preserved font files and the correction of the rejected transition. | Independent aesthetic acceptance and measured visitor retention are unavailable. |
| Function | Four cases, 11 archive controls, two recorded runs, six desk exits, CV, skill connections, copy, menu, focus and Back were exercised. | No real listings, payments, approval branches or outgoing messages are produced. |
| Technical | Clean installations, production rebuild, script-free view, media outage, GPU loss, three browsers, high zoom, reduced motion, 59 axe scans, Orca output and all 30 served files checked. | The Orca check reads its output log. Manual listening and physical-device certification remain open. |
| Professional content | Work records and supported calculations are explicit. Project limitations, supplied contact destinations and local CV links were checked. | Signed-in profile content, employer outcomes and external service availability are outside these tests. |
| Delivery | The repository contains source, production files, tests and documentation. Separate archives, screenshots and walkthroughs accompany the release. | The [public site](https://danyvx.github.io/Danial-Hassan-Portfolio/) runs on GitHub Pages. The Cloud preview remains access-controlled. |

See the [feature register](FEATURE_REGISTER.md) for mobile equivalents and performance cost, and [QA](FINAL_QA.md) for the five visitor paths and ten refinement priorities.
