# Changes in 1.2.1

- **Gallery and case studies** Fixed a WebKit page crash on rapid touch navigation. The deck shades moving covers with a separate overlay. Shared illustrations now move inside each case and use 45,681 fewer bytes of page markup.
- **Motion** Frame timing adapts Canvas point density during the hold and the ink fold. The skill labels move without a layout pass on every frame. Character artwork is prepared the first time inspection opens.
- **Back to top** The footer lettering forms the DH mark when the return control is visible, even after a change of motion settings leaves a small amount of scrolling left.
- **Illustrated search** All 43 destinations have a distinct preview. The 15 skills are printed on individual keys. Open a desktop preview directly or scan the drawings beside the results on a phone. The sheet loads with Search.
- **Screen readers** Named the pricing and visual weight sliders explicitly. Changes to examples, source stages, skills and Lab readings now have short announcements. Opening and closing another part of the site no longer repeats the initial results in Orca.
- **Verification** Added tests for rapid selection, moving case artwork, adaptive detail and constrained CPU behavior. The optional [browser runner](tools/verify.py) covers desktop, touch, reduced motion, HTTP delivery and accessibility. See [the test report](FINAL_QA.md).

# Changes in 1.2.0

This release continues the supplied site. Older generated reports have been reconciled with the working source and the latest visual feedback.

- **Opening** Preserved the fonts and DH-to-map route. Added a skippable typesetting sequence, a progressive key press, a release pulse, a local inspection lens and a continuous ink landscape in place of the rejected blue tunnel.
- **Work** Connected the map and the four-cover index to the same case studies. Expanded the source-linked models, selectable stages, before/after tools and all eleven archive experiments. Hover no longer replaces a demo in use.
- **Search and results** Indexed 43 destinations with individual archive and skill links. Saved comparisons work across the gallery, cases and Lab. The optional print preview generates a full-resolution PNG from the live result and redraws its matching illustration.
- **Lab** Connected the case artwork to the merge experiment. Added failure injection, synchronized comparisons, evidence links, alternate experiments and a reversible transition into About.
- **About** Added three portrait treatments, a six-object perspective desk, five dated commit records, links from 15 skills and a working CV reader. Resized the globe and its labels for short screens.
- **Contact** Added the lifting paper edge, dark footer, expressive robot, loose Esc key, copy recovery and kinetic return.
- **Global** Added measured inspection overlays, monogram discovery, protected focus during navigation, direct archive/history/attention links, position restoration across motion changes and scrollable high-zoom scenes.
- **Resilience** Reduced redundant drawing, cached terrain samples, deferred offscreen work and restored the map when images or WebGL fail. Added a readable script-free index, compressed delivery, conditional requests, media range support and a real 404 page.
- **Verification** Added evidence, renderer, desk, history, zoom, media-failure, download, repeat-visit and delivery checks. See [QA](FINAL_QA.md) for the runs and [prompt verification](PROMPT_VERIFICATION.md) for scope and substitutions.
