# Creative feature register

**75 opportunities reviewed.** There are 68 direct implementations, five combined treatments (09, 19, 63, 65, 71) and two replacements (14, 49). This is a map of the brief to the build. It counts three different dispositions and makes no claim of 75 independent effects.

The previous build had mechanisms for 74 rows but no dated history. The ink fold and the project history are deliberate alternatives to the blue tunnel and an unverified personal chronology. Several effects are scaled down when motion is paused. Touch equivalents focus on the underlying action.

**Evidence.** Names in the last column match `tests/` scripts. The shorter core, motion, geometry and evidence names refer to `*.test.mjs`. Delivery uses `delivery.mjs`. Film means a captured interaction. Review means a source or visual check of the treatment, with no assertion about subjective preference. Tests of a control do not certify every rendered pixel, sound or third-party destination. See [QA](FINAL_QA.md) for scope.

**Cost.** L covers bounded UI work, small calculations and event-driven changes. M covers changing local projections, transient rasterization or multiple animated elements. H identifies heavier active draws with adaptive quality. These are relative engineering estimates. The measured scene samples are in [QA](FINAL_QA.md).

## Home

| ID | Opportunity | Disposition | Purpose and implementation | Touch or compact layout | Source in `src/` | Cost | Checked by |
|---|---|---|---|---|---|---|---|
| 01 | Digital boot sequence | Direct | Start with Danial’s initials and typed name, then sample the same paths used in the title. | Input skips it. A slow bundle settles on the finished name. | `compose.js`, `world.js`, `page.mjs` | M | entry, film |
| 02 | Video-masked typography | Direct | Put the silent liquid texture inside the existing Geist outlines. | Inline muted playback or a solid name on pause or failure. | `lettering.js`, `page.mjs` | M | browser, fallback |
| 03 | Elastic lettering | Direct | Pull individual letters toward a visitor and spring them back. | Touch the name. Normal vertical scrolling stays available. | `lettering.js` | L | journey, review |
| 04 | Interactive digital sculpture | Direct | Give DH an object visitors can take apart. Five separately drawn pieces respond to tilt and compression. | Tap, hold or drag across the key. | `key-shape.mjs`, `mechanism.js` | H | geometry, journey |
| 05 | Matrix inspection lens | Direct | Expose the code layer only around the moving contact point. | Press or pin inspection with the eye. | `skin.frag.glsl`, `software.js` | M | inspection, review |
| 06 | Reality collapse | Direct | Progress from compressed parts to wire, text and dispersed points under a held press. | Hold the switch and release. A tap gives a shorter response. | `pressure.js`, `vortex.js` | H | recovery, film |
| 07 | Particle reconstruction | Direct | Reverse the breakup, pulse the surface and reseat all five parts on release or interruption. | Lift, cancel or scroll out of the target. | `pressure.js`, `software.js`, `webgl.js` | H | recovery |
| 08 | Spatial camera | Direct | Treat the switch as a projected assembly. Pointer tilt and scroll change depth, with a lighter CPU approximation. | A horizontal drag changes the view. | `pressure.js`, `space.glsl`, `mechanism.js` | M | journey, review |
| 09 | Reactive environment | Combined | Tie the surroundings to pressure and map focus through the same disturbance field as 06 and 18. | Press or select a landmark. | `overlay.js`, `pressure.js` | M | browser, review |
| 10 | Digital interference | Direct | Let a sustained hover fracture type briefly. A deep press exposes a second line. | Hold near full charge to see the alternate message. | `compose.js`, `atlas.css` | L | review |
| 11 | Magnetic navigation | Direct | Pull marked controls towards a fine pointer while keeping the link hit location predictable. | Visible press feedback and direct navigation. | `pointer.js`, `page.mjs` | L | journey, review |
| 12 | Dynamic monogram | Direct | Let a deliberate second activation unfold the mark. Reuse the mark on the return trip. | Two taps at home or the footer return. | `signature.js` | M | details |
| 13 | Interactive sound system | Direct | Give a visitor control over sonic feedback. Start muted, unlock audio on request and toggle it off again. | Sound button if Web Audio is supported. | `sound.js` | L | browser |
| 14 | Dimensional scroll tunnel | Replaced | Carry momentum into work with a folding ink horizon. This replaces the full-screen blue tunnel after visual review. | The same fold uses portrait-specific terrain. Direct links bypass it. | `vortex.js`, `impression.js` | M | travel, motion, film |
| 15 | Environmental reconstruction | Direct | Land on a navigable surface. Ridges, surveyed locations and captions share the terrain math. | Scroll forward and back or jump to map. | `terrain.js`, `overlay.js` | M | geometry, journey |

## Selected Work

| ID | Opportunity | Disposition | Purpose and implementation | Touch or compact layout | Source in `src/` | Cost | Checked by |
|---|---|---|---|---|---|---|---|
| 16 | Three-dimensional project atlas | Direct | Give four cases stable addresses in a projected mountain field. | Swipe the map or tap one of four named native links. | `terrain.js`, `map-controls.js` | M | journey, responsive |
| 17 | Dynamic project coordinates | Direct | Project each pin and choose a caption box clear of nearby labels and controls. | Recompute at rotation, zoom and resize. | `markers.js`, `overlay.js` | L | geometry, responsive |
| 18 | Interactive terrain | Direct | Let the visitor steer, zoom and reset without losing the survey anchors. | Horizontal drag and three explicit camera buttons. | `map-controls.js` | M | browser, expanded |
| 19 | Map-to-index transformation | Combined | Keep map and index in one flow. View index travels into the cover fan of 21. There is no literal pin-to-row morph. | View index and Project map are direct links. | `nav.js`, `work.js` | L | journey, film |
| 20 | Editorial hover index | Direct | Reveal the current project's purpose, stack and actions through the active row. Keep an open demo stable. | Choose the cover, arrows or project row. | `work.js`, `work.mjs` | L | browser, expanded |
| 21 | Mouse-driven image fan | Direct | Move the active print forward with the pointer and vary the spread as the deck enters. | Swipe or use Previous and Next. | `work.js`, `gallery.css` | L | browser, film |
| 22 | Stacked artwork | Direct | Give all four projects their own artwork. Preserve reading order when the deck stacks. | One print leads the mobile deck at a time. | `editions.mjs`, `gallery.css` | L | responsive, film |
| 23 | X-ray inspection | Direct | Replace the front print with a view of its engineering and expose the demo logic in the case. | X-ray and Show logic buttons. | `xray.mjs`, `work.js`, `examples.js` | M | expanded, details |
| 24 | Interactive architecture diagrams | Direct | Explore the three component layers, change viewpoint and jump to exact source lines. | Select a stage, turn the model or use the sliders and reset. | `cutaway.mjs`, `projects.mjs` | M | details, evidence |
| 25 | Project-specific environments | Direct | Use a conveyor, illustrated film frames, attention arcs and a payment receipt to show different problems. | Responsive figures follow the same controls. | `bench.mjs`, `examples.mjs` | M | browser, details |
| 26 | Functional miniature demonstrations | Direct | Test fees, rank fusion, attention masking and matching. These are deterministic local models. | Sliders, query buttons, tokens and payment presets. | `examples.js`, `models.mjs` | L | core, browser |
| 27 | Animated processing pipelines | Direct | Play, stop or inspect three successive operations in each of the four cases. | Play flow and individually selectable stages. | `work.js`, `projects.mjs` | L | expanded, details |
| 28 | Before-and-after comparisons | Direct | Compare the current inputs and result with the known starting state for each case. | Expand the comparison below the example. | `examples.js`, `examples.mjs` | L | expanded, details |
| 29 | Expanding project transitions | Direct | Carry the selected art into the dialog, with a longer dive from terrain. Remove the temporary copy on completion. | The same case opens directly on reduced motion. | `work.js`, `work.css` | M | journey, film |
| 30 | Seamless project switching | Direct | Replace the active case in place with a matching URL. Close back to the starting surface. | Next project, Back and Close actions. | `work.js`, `nav.js` | L | journey, continuity |

## Engineering Lab

| ID | Opportunity | Disposition | Purpose and implementation | Touch or compact layout | Source in `src/` | Cost | Checked by |
|---|---|---|---|---|---|---|---|
| 31 | Interactive execution environment | Direct | Explain what Concord checks using two scripted, disposable runs and an explicit review action. | Use the same state machine in the stacked layout. | `lab.mjs`, `fixture.mjs` | L | core, journey |
| 32 | Animated worker agents | Direct | See backend and frontend workers diverge from their common base. The signals indicate simulated progress. | Read the two named branches on the vertical diagram. | `threads.js`, `lab.js` | M | browser, film |
| 33 | Live dependency visualization | Direct | Trace which worker state affects the candidate, contract and review. Paths update at each step. | Tap a node for its current value and constraints. | `threads.js`, `fixture.mjs` | M | journey |
| 34 | Execution timeline | Direct | Review seven positions from Start to Review. Rewind clears decisions that no longer apply. | Native range control, Back and Step. | `fixture.mjs`, `lab.js` | L | timeline, browser |
| 35 | Failure injection | Direct | Introduce an incompatible output, observe a blocked check, repair it and rerun. | Use the same fault and repair controls. | `lab.js`, `fixture.mjs` | L | details |
| 36 | Conflict visualization | Direct | Identify a contract mismatch even though the two edits touched separate paths. The text and branch colors identify the failure. | Select Frontend or Contract for detail. | `fixture.mjs`, `threads.js` | L | core, journey |
| 37 | Simulation playback | Direct | Pause, continue, step, replay or reset the simulation. Approval is a separate decision. | Use the playback row or scrub manually. | `lab.js` | L | browser, expanded |
| 38 | Side-by-side comparison | Direct | Compare both outcomes at a shared stage and change the divider width. Neither changes a repository. | Drag the shared range or use its accessible input. | `compare.mjs`, `bench.css` | L | details |
| 39 | Source inspection | Direct | Inspect six nodes, the local JSON and links to checked implementation ranges. | Tap a node and use its evidence links. | `lab.mjs`, `lab.js` | L | journey, evidence |
| 40 | Neural attention visualization | Direct | Reveal the available context by selecting tokens and switching the causal mask. Educational weights are computed locally. | Tap a word and change the mask. | `models.mjs`, `bench.mjs` | L | core, browser |
| 41 | Retrieval experimentation | Direct | Change the query and modality weight. Removing speech can leave the query without an active ranking channel. | Move the visual slider and toggle speech. | `models.mjs`, `examples.js` | L | core, browser |
| 42 | Interactive experiment switching | Direct | Switch between Video search and Attention inside the Lab and continue into the corresponding case. | Two visible experiment buttons. | `lab.js`, `lab.mjs` | L | expanded, details |

## About

| ID | Opportunity | Disposition | Purpose and implementation | Touch or compact layout | Source in `src/` | Cost | Checked by |
|---|---|---|---|---|---|---|---|
| 43 | Interactive particle globe | Direct | Turn a point-sampled globe and reveal the far hemisphere. The globe has its own pause control. | Drag, tap or pause rotation. | `globe.js`, `earth.mesh` | H | journey, performance |
| 44 | Orbiting skills | Direct | Rearrange the orbit when a different skill is selected. Chip motion stays within stable hit areas. | Tap to bring the selection to the center. | `globe.js`, `sequence.css` | M | details, responsive |
| 45 | Magnetic technology icons | Direct | Nudge the labels and available brand icons towards the pointer, then let them relax. | Selection and recentering replace hover. | `globe.js`, `brands.json` | L | details, review |
| 46 | Skill relationship network | Direct | Draw links only to relevant skills in the active selection. Check relationship symmetry in the data. | Tap another technology to change the links. | `skills.mjs`, `globe.js` | L | evidence, expanded |
| 47 | Project evidence connections | Direct | Open the case or pinned source for a specific skill decision. Fifteen distinct entries are available. | Use the two evidence links underneath. | `skills.mjs`, `globe.js` | L | details |
| 48 | Dynamic skill filtering | Direct | Switch among Core, Software and AI & data. Each group uses eight positions. | Tap the filters above the globe. | `skills.mjs`, `globe.js` | L | responsive, details |
| 49 | Interactive personal timeline | Replaced | Replace unsupported personal milestones with five real dated changes. Expand a record and inspect its commit. | Disclosure rows beneath Project history. | `revisions.mjs`, `revisions.json` | L | details, evidence |
| 50 | Reactive biography | Direct | Connect specific phrases in the biography to the relevant technical work. | Tap a highlighted phrase to move to the globe. | `about.mjs`, `globe.js` | L | expanded, review |
| 51 | Interactive CV preview | Direct | Read the résumé, close with focus restored or download the exact local PDF. | Use the native dialog and download link. | `cv.mjs`, `cv.js` | L | details |
| 52 | Personal discoveries | Direct | Turn a projected desk and follow the laptop, notebook, CV, attention layers, receipt printer or robot. Change the portrait print too. | Drag, tap dots or use arrows, zoom and the action link. | `desk.js`, `desk-model.js`, `darkroom.js` | M | desk, details |

## Contact

| ID | Opportunity | Disposition | Purpose and implementation | Touch or compact layout | Source in `src/` | Cost | Checked by |
|---|---|---|---|---|---|---|---|
| 53 | Lift-off footer | Direct | Lift the preceding paper surface away from the dark contact section without moving the document anchor. | Natural scrolling or direct Contact link. | `closing.css`, `contact.js` | L | position, film |
| 54 | Peeking character | Direct | Reveal an original robot just above the closing rule. Tap through its responses and the copy acknowledgment. | Tap the robot or reach it from the desk. | `contact.js`, `closing.css` | L | browser, desk |
| 55 | Cursor-tracking eyes | Direct | Track the pointer with the eyes and vary the expression in response to actions. | Tap for a new expression and message. | `contact.js` | L | browser, review |
| 56 | Elastic contact typography | Direct | Pull or disturb the closing letters and let their individual springs settle. | Drag across the words or tap them. | `contact.js`, `about.css` | M | expanded, review |
| 57 | Interactive background distortion | Direct | Let the final contour drawing respond to the interaction and page lift. | Touch the invitation and scroll naturally. | `contact.js`, `closing.css` | M | film, review |
| 58 | Copy-email animation | Direct | Acknowledge copying with a stamp and a live message. If automatic copying fails, select the address for manual copying. | Tap Copy email or use the native selection menu. | `contact.js` | L | browser, review |
| 59 | Reactive social links | Direct | Give each outgoing link a direction, underline and focus treatment. The addresses use the shared profile. | Direct profile, CV and mail links. | `about.mjs`, `print.css` | L | browser, review |
| 60 | Reverse journey | Direct | Sample the actual closing letters and travel back to the header mark. The return also works without particles. | Back to top, with an immediate reduced-motion path. | `signature.js`, `nav.js` | M | details, film |

## Global controls and discoveries

| ID | Opportunity | Disposition | Purpose and implementation | Touch or compact layout | Source in `src/` | Cost | Checked by |
|---|---|---|---|---|---|---|---|
| 61 | Physics-based floating cursor | Direct | Keep the cursor center accurate and let a spring ring respond to movement and press. | Native touch feedback. No synthetic finger cursor. | `pointer.js` | L | browser, review |
| 62 | Velocity stretching | Direct | Orient the ring along its velocity and flatten it across the other axis. | No hover animation on touch or paused motion. | `pointer.js` | L | review |
| 63 | Directional particle trails | Combined | Use seven directional points in the cursor from 61. This avoids a second full-screen particle layer. | Trail omitted on touch. The key pulse still marks input. | `pointer.js` | L | review |
| 64 | Context-sensitive labels | Direct | Expose local actions such as Drag and Inspect without displacing the pointer hotspot. | Visible labels, tool controls and accessible names. | `pointer.js` | L | journey, review |
| 65 | Magnetic button deformation | Combined | Combine button response with 11. Translation is capped at six horizontal and five vertical pixels. The cursor ring changes shape while the label stays legible. | Direct activation and pressed state without magnetism. | `pointer.js` | L | review |
| 66 | Interactive page transitions | Direct | Keep scroll jumps interruptible. Restore focus and previous location when a modal, hash or desk route closes. | Menu links, native Back and close buttons. | `nav.js`, `work.js`, `desk.js` | L | continuity, position |
| 67 | Scroll velocity distortion | Direct | Apply velocity to the moving fold, then remove the bias as the terrain reaches its final survey position. | The same bounded response works during a swipe. | `world.js`, `vortex.js` | M | motion, travel |
| 68 | Reactive text scrambling | Direct | Briefly rebuild focused navigation text one character at a time while preserving its accessible name. | Ordinary stable labels where there is no hover. | `main.js` | L | review |
| 69 | Animated menu transformation | Direct | Move the compact menu into view, turn the button into a close control and manage keyboard focus. | Tap, navigate or dismiss the full-height menu. | `nav.js`, `style.css` | L | browser, a11y |
| 70 | Custom text selection | Direct | Make selected text readable against paper, ink and contact surfaces. | Native text selection with section colors. | `print.css` | L | review |
| 71 | Original interaction sounds | Combined | Use original short non-musical interaction sounds inside 13. They run only after opt-in. | Toggle Sound where Web Audio exists. | `sound.js` | L | browser, review |
| 72 | Hidden matrix mode | Direct | Show the active renderer and measured scene details alongside alternate prints and diagram annotations. | Pin with the eye control and close with a second tap. | `main.js`, `diagnostics.js`, `reality.js` | M | inspection, details |
| 73 | Secret monogram interactions | Direct | Unfold the identity on a second activation within 480 ms at home. Press D or H to trigger the switch too. | Repeat activation and visible switch target. | `signature.js`, `pressure.js` | L | details, recovery |
| 74 | Interactive asset initialization | Direct | Show real progress for one composite and five plates, then choose a suitable renderer. Do not make visitors wait to navigate. | Use the smaller key asset on phones and skip the introduction on data saver. | `world.js`, `mechanism.js` | M | entry, fallback |
| 75 | Error and recovery experiences | Direct | Recover from invalid links, script failure, missing art and GPU context loss. Keep a navigable reading view and a branded HTTP 404. | Direct links and the readable project index survive script loss. | `static.mjs`, `world.js`, `nav.js` | L | delivery, recovery, fallback |

All 75 have a corresponding implementation or an identified substitute. [Storyboard verification](STORYBOARD_VERIFICATION.md) documents where visual intent differs from a literal interpretation. No private biographical dates, live account operations or unsupported outcome claims were added.
