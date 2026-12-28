# Interaction and motion

Everything shares the same physical vocabulary. Pull the switch apart, lay the parts flat, follow a contour into a project, then separate the code paths that make it work. Each sequence has a reading state so a visitor can stop anywhere or go back.

## Four layers

1. Five signatures carry the main narrative. Their limits are explicit below.
2. Section controls work on the underlying data. Rotating terrain changes the projection. A case input changes the result. Selecting a skill changes the supporting evidence.
3. Details mark state changes. Examples include the gauge, focus ring, pressed tabs, current destination, worker labels, copy stamp and error selection. The sound switch opts into short synthesized effects.
4. Optional discoveries include holding D or H at home, double-activating the monogram, holding M, changing the portrait, chasing the loose Esc key and visiting the robot. No destination depends on discovery.

## Five signatures

| Name in the brief | Delivered behavior | Limits and alternatives |
|---|---|---|
| Reality collapse | Five moving parts compress, expose the drawing, fragment and rebound. The release wave originates at the active switch. | A tap gives a short impulse. Space, Enter, D or H work from the opening. Reduced motion suppresses the breakup. |
| Project universe | A band of lines sampled from the upcoming landscape spreads into the same field that anchors the four projects. Reverse scrolling restores the name. | The full-screen blue tunnel was expressly rejected. Direct links bypass the transition. |
| Engineering X-ray | Revealing a print exposes its structure. Move a cut, rotate the component model, inspect three stages and test the example beside the source link. | Models describe selected decisions, not a complete running product. The compact archive uses smaller experiments. |
| Skill universe | A rotating point globe, three groups and related tags respond to drag, keyboard and selection. Tags settle into eight measured positions. | The hit areas stay stable while the text moves slightly. The selected tag is brought to the central position rather than making people chase labels. |
| Hidden reality | Hold M temporarily, or pin the eye toggle. Key samples, artwork, worker paths, print and contact respond with local measurement and drawing detail. | This is a view of the active section. It leaves ordinary text and controls readable. Escape cancels the view. |

## Nine sequences

| Beat | Trigger and choreography | Main modules in `src/` |
|---|---|---|
| 01 Initialization | First eligible session loads the composite and five plates. Actual decodes drive the count. The short composition can be interrupted immediately by input. | `world.js`, `mechanism.js` |
| 02 Identity | DANIAL resolves through its binary representation to samples of the same glyph paths that clip the silent film. No splash screen blocks the links. | `compose.js`, `lettering.js`, `name.json` |
| 03 Disturbance | The cursor core follows the pointer exactly. A damped ring stretches along velocity, seven trailing marks lag, and the label avoids the target. Type has its own spring. | `pointer.js`, `lettering.js`, `pressure.js` |
| 04 Collapse | Charge rises over 2.36 s. Wire, code and particle stages overlap. Release decays over 0.69 s with a separate damped kick. Blur, scroll and cancellation release capture. | `pressure.js`, `software.js`, `webgl.js`, `vortex.js` |
| 05 Traversal | Scroll drives a normalized 0–1 phase. Copy fades by .225, whole words break into a ridge, the map takes control above .63, and its labels resolve by .92. | `world.js`, `impression.js`, `overlay.js`, `map-controls.js` |
| 06 Inspection | The active cover leads into the case. X-ray, stage selection, model orientation and comparisons respond independently. The four prints next pull apart around the merge warning. | `work.js`, `xray.mjs`, `cutaway.mjs`, `story.js` |
| 07 Execution | A scripted worker run advances along a seven-position timeline. An input can introduce the bad contract. A shared scrubber aligns both outcomes. Threads collect into DH and the cap silhouette on exit. | `lab.js`, `fixture.mjs`, `threads.js`, `compare.mjs`, `darkroom.js` |
| 08 Capabilities | Cycle photograph-style print, dots and the inspection treatment. Drag the illustrated desk to its six destinations or move the globe to inspect a technical decision. | `desk-model.js`, `desk.js`, `globe.js`, `skills.mjs` |
| 09 Closing | The paper layer lifts above dark contact. The robot, key and type respond independently. Returning samples the closing letters and reassembles the header mark. | `closing.css`, `contact.js`, `signature.js`, `nav.js` |

## Project artwork and printed runs

The gallery and project cases share a print with thirteen SVG groups across the four designs. `editions.mjs` generates the illustrations and `print-parts.mjs` names their layers. The active gallery print moves as the group enters view, when a visitor selects it, or on a deliberate return. The film lasts 1.62 seconds, the other motions 1.12 seconds. In a case the gesture follows the arrival of the cover. The pinned X-ray and pause controls hold the print still. On a phone, a shadow tints the sheets behind the active print so the browser can move the stack without animating an image filter.

The 43 search results reuse the illustrations and diagrams without starting another loop. The four local models support comparing, saving and restoring settings. The printer loads `print-run.js` on demand, draws the current data and plate to a 1200 × 1500 canvas, and offers a PNG. `card.js` manages a three-step paper feed, focus and cleanup. Reduced motion skips the feed. Sound is opt-in. Printing does not store inputs.

## Rendering and cost

- `main.js` runs the animation frame loop. Elapsed time is capped at 250 ms, physics at 55 ms. Modal and menu state stop background work. The hidden tab suspends the loop. Normal section jumps take 800–1540 ms depending on distance. The return takes about 1290 ms. Manual input can interrupt.
- `key-shape.mjs` defines millimetre-space assemblies. Static WebP plates and mesh data are bundled. `space.glsl` supplies shared transforms. `skin.vert.glsl` moves the projected pieces, `skin.frag.glsl` samples the printed surfaces and local code lens. `cloud.vert.glsl` and `cloud.frag.glsl` handle the point field. The GPU and Canvas versions share layout, pressure, terrain and the 2D line overlay. They differ in detail.
- Software-rendered graphics normally use Canvas. WebGL context loss or sustained slow GPU frames can fall back. The active renderer sets high, balanced or light budgets, bounds pixel ratio and samples fewer points on smaller screens. Software idle drawing and background globe rasterization run at roughly half of 60 Hz. Input can redraw immediately. Contour projections reuse intermediate data. The large earth raster, footer and hidden scene work are deferred.
- [Frame timing](src/cadence.mjs) tracks sustained slow callbacks. Under pressure, Canvas samples a smaller fixed subset of the DH points, draws fewer strands and intermediate ridges, and keeps the skill labels still while the Earth turns. The settled map has full detail. Fast callbacks restore the normal budget after a stable interval. The four character prints are computed on first inspection.
- Use `?render=canvas` or `?render=webgl` for diagnosis. The WebGL request still depends on platform support. The inspector's timing sample is the recent frame interval, not a hardware GPU or battery reading.
- On touch, use the visible controls, horizontal drags, sliders, a tap or a hold. Portrait layouts change the field and stack editorial controls. At 307 CSS pixels of height or less the opening and map scroll separately. Pinch zoom is allowed. With motion paused, the opener and map use discrete states, the motion control preserves the reading position, and the Lab can be stepped. Motion is never required to download the CV or send an email.

See [QA](FINAL_QA.md) for exercised inputs, measurements and limits.
