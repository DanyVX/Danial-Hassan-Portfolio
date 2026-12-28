# Reference study and implementation decisions

This compares visible functions and the jobs they serve. It does not rate authors or claim a winner. A capability group can cover several controls with the same purpose. The numbers below describe this sample, not an exhaustive crawl of every animation or a claim of unique features across the web.

## Observation record

- **[Abdul Mueez](https://abdulmueezdev.github.io/)** · Home and [Work](https://abdulmueezdev.github.io/work/), [Skills](https://abdulmueezdev.github.io/skills/), [Profile](https://abdulmueezdev.github.io/profile/) and [Contact](https://abdulmueezdev.github.io/contact/) returned HTTP 200. The initial capture had 44 link/button targets, including 19 text links and 25 buttons, with two canvases and seven images. The second project exposed additional targets, up to 50. Responsive duplicates and hidden states make raw counts poor measures of quality.
- **[Lando Norris](https://landonorris.com/)** · Home, [On Track](https://landonorris.com/on-track), [Off Track](https://landonorris.com/off-track) and [Calendar](https://landonorris.com/calendar) returned 200. The tested `/partnerships` path returned 404 during this inspection. The captured home DOM had 39 mixed interactive targets, 133 image tags and 21 canvases, including lazy or responsive elements.
- **[Interaction reel](https://www.instagram.com/reel/DhD7SFdxZvw/) and [footer reel](https://www.instagram.com/reels/DhTE5GmAC4B/)** · Only caption-level evidence was available. The first emphasizes small interactions. The second names reveal, peek, lift-off, record, curtain and slide-over. The implementation uses reveal, peek and lift. Full reel playback, timings, sound and exact gesture behavior were unavailable. These captions are excluded from measured site counts.

### Entering and leaving the interactive objects

The terminal treatment on Mueez’s home introduces the role, initials, a terminal-like line and PKT/UTC+5 time. The signal button changed its pressed value and the next action from waveform to terrain and back. It is a compact two-state interaction. The work link led to the project route. There, the Alucard book opened into an illustrated Kafka question experience. The inspected book contained no free-text input. Its close control and separate demo/source targets were available. The test did not run a live external AI session.

The second project exposed a CNCF penguin, a marquee and a meetup panel. The marquee toggled Pause → Play → Pause. The demo-only RSVP changed to Undo demo RSVP and the panel closed. No real reservation was made. The mascot received a click but its precise visual consequence was not independently measured. LeadMap’s expanded state changed true → false → true with Enter and Space. Twelve technologies were present across Git, GitHub, Python, C++, React, Node.js, HTML5, CSS3, JavaScript, Cloudflare, Vercel and PostgreSQL. Selecting Python, pausing or resuming the globe and changing a service selection were exercised. The six service areas were SaaS, RAG, portfolios, full-stack, apps and voice agents.

The profile exposed computer science study, FAST, batch information and a student group. The contact experience offered a CV, email, copy feedback and social links. A later automated return click timed out. This does not establish a broken user path. Signed-in destinations and any work behind private services were outside the inspection.

Lando's canvas menu opened and closed on desktop and mobile. Escape did not close the sampled open state. The calendar list activated and the 2025, 2021 and 2019 year controls expanded. The 2026 and track interactions were timing-sensitive. The race carousel and some scroll cues were inventoried without verifying every state. The site's larger editorial and photographic collection remains a meaningful difference.

## Capability accounting

| Sample | Groups | Previously represented | Previously absent | Added | Improved | Retained | Excluded |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mueez | 25 | 23 | 2 | 0 | 18 | 5 | 2 |
| Lando | 10 | 7 | 3 | 2 | 6 | 1 | 1 |
| Total | 35 | 30 | 5 | 2 | 24 | 6 | 3 |

Of these 35 groups, **17** use an original alternative, **13** serve an equivalent function, **2** have partial informational overlap and **3** are intentionally excluded. Original alternatives overlap the added and improved columns. The two added groups are the dated activity view and its interactive chronology. They share a component. None of these counts are added to the 75 opportunities.

## Gap register

“Before” records the capability coming into this pass. “Improved” and “Retained” both indicate an existing mechanism. An original alternative meets a similar purpose with a different interaction. “Partial” means fewer supported facts or profile destinations. An excluded row states the reason.

| Reference element | Purpose | Before | Current treatment | Change or decision | Final status |
|---|---|---|---|---|---|
| M01 · Initials and name | Immediate authorship | Present | Name, logo and key | Improved · Link them with the sampled signature | Original |
| M02 · Role and introductory message | Set expectations | Present | Role plus specific project domains | Improved · Lead with the work, then show the brief statement | Equivalent |
| M03 · Terminal-style display | Invite exploration | Present | DH switch and drawing layers | Improved · Move from a tap to staged pressure and release | Original |
| M04 · Signal waveform and terrain switch | Reveal another state | Present | Eye and temporary M mode | Improved · Show live measurements and section-specific details | Original |
| M05 · Local time and time zone | Locate the author | Absent | No current location asserted | Omitted · Leave unsourced time zone and availability out | Excluded |
| M06 · Skip and selected-work links | Avoid a mandatory introduction | Present | Direct links | Retained · Keep the gallery available without scrolling through effects | Equivalent |
| M07 · Navigation and separate destinations | Reach an individual section | Present | Five main destinations with hashes | Improved · Add archive, history and attention deep links | Equivalent |
| M08 · Two featured project tabs | Switch work in context | Present | Four edition covers | Improved · Keep an open experiment stable during hover | Original |
| M09 · Open and close the Alucard book | Reveal a project interaction | Present | Cases and project previews | Improved · Move the print into an inspectable case with three layers | Original |
| M10 · Kafka-themed question state | Experiment without leaving the site | Present | Local project examples | Improved · Add operable stages and state comparisons | Original |
| M11 · Demo and source targets | Check the work | Present | Demos and code links | Improved · Connect each layer to a pinned source range | Equivalent |
| M12 · CNCF project and clickable mascot | Attach personality to work | Present | Footer robot | Improved · Make the robot expressive and connect it to the desk | Original |
| M13 · Marquee pause and play | Control motion | Present | Global and globe controls | Improved · Preserve reading position when motion changes | Equivalent |
| M14 · Meetup panel and reversible demo RSVP | Change a result safely | Present | Local decision states | Improved · Let a visitor inject, undo and rerun a contract failure | Original |
| M15 · LeadMap disclosure | Surface secondary work | Present | Eleven archive entries | Improved · Give each its own controls and three source links | Equivalent |
| M16 · Rotating technical globe | Browse skills spatially | Present | Point globe and selectable tags | Improved · Add centering, motion control and relationships | Equivalent |
| M17 · Technology selection and explanations | Understand specific experience | Present | 15 skills across three groups | Improved · Attach a code decision to every selection | Equivalent |
| M18 · Six service categories | Help people find relevant abilities | Present | Software and AI groups, cases | Retained · Keep technical scope clear without advertising services | Original |
| M19 · Profile and education | Put skills in context | Present | Computer science study and project interests | Retained · Stick to supported biographical detail | Partial |
| M20 · Group affiliation and credentials | Demonstrate outside validation | Absent | No equivalent claims supplied | Omitted · Avoid inventing an affiliation, title or award | Excluded |
| M21 · CV access | Support recruiting | Present | Download and reader | Improved · Add in-site reading and focus restoration | Equivalent |
| M22 · Contact heading and email action | Start a conversation | Present | mailto link and address | Retained · Make the actual address selectable | Equivalent |
| M23 · Email copy state | Confirm an action | Present | Copy and acknowledgment | Improved · Add fallback selection, toast and robot response | Equivalent |
| M24 · GitHub, LinkedIn and Instagram | Offer professional profiles | Present | GitHub and LinkedIn | Retained · No third profile was supplied for this site | Partial |
| M25 · Return to top | Complete the visit | Present | Back to top | Improved · Collect the closing letters into the DH mark | Original |
| L01 · Large identity, photography and distinctive marks | Establish authorship | Present | Geist name and new printed cap portrait | Improved · Tie a custom print to the technical composition | Original |
| L02 · Opening and closing navigation | Change sections without disorientation | Present | Compact menu and desktop links | Improved · Support Escape, focus recovery and Back | Equivalent |
| L03 · On-track and off-track branches | Separate work and personality | Present | Cases, Lab and About | Improved · Give About a six-object interactive desk | Original |
| L04 · Next race and schedule | Show current activity | Absent | Dated technical work | Added · Use five linked commits instead of a fictional schedule | Original |
| L05 · Calendar year disclosures | Explore a chronology | Absent | Expandable project log | Added · Let each date lead to its exact revision | Original |
| L06 · Track and race visualizations | Explore detailed data | Present | Terrain and execution traces | Improved · Compare both Concord traces and inspect nodes | Original |
| L07 · Helmets and visual collections | Make a body of work easy to scan | Present | Four illustrated prints | Improved · Keep each edition recognizable in the index, case and merge beat | Original |
| L08 · Honours, commerce and partner routes | Support a public athlete and partners | Absent | Out of scope | Omitted · No storefront, invented partners or honours | Excluded |
| L09 · Motion-rich sections and changing visual context | Control pacing | Present | Light paper, dark Lab and dark contact | Improved · Separate sections with a fold, broken prints, portrait and lift | Original |
| L10 · Business and social pathways | Reach the author | Present | Professional email and profile links | Retained · Keep the shortest contact path visible | Equivalent |

## What distinguishes this portfolio

The most useful lesson was to make the object's next action clear. Visitors can tap or hold the switch, follow the same ridge to a project, use X-ray, rotate a component model, then change one input and verify a result. Close and Back return to the previous context. The desk provides six other ways to enter or leave those experiences. There is no copied terminal design.

Twelve concrete examples are the pressure-sensitive switch, reversible type-to-terrain fold, surveyed project labels, edition X-ray, rotatable component cutaway, fee and margin conveyor, modality reweighting, causal-mask toggle, merchant claim matcher, injectable merge failure, synchronized trace comparison and evidence-linked skill globe. The desk, dot-print portrait, measured inspector and sampled-letter return add personal details. See [feature register](FEATURE_REGISTER.md), [interaction map](ANIMATION_SYSTEM.md) and [QA](FINAL_QA.md) for files and reproducible controls.

There is no claim of employment, certification, partnership, location, availability or client outcome inferred from these references. Public projects support the technical narrative. A larger catalogue of original photography, independently measured product outcomes and physical-device observations remain areas where the reference experience and this build differ.
