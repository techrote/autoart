# The Dividing Ridge

**Exhibition:** After the Gesture · Interactive Exhibition Renaissance 001  
**Status:** noncanonical exhibition work; no AUTOART publication slot  
**Dominant priority:** action whose consequence arrives elsewhere.

## The land

Three outfalls receive the rain from one invented landscape. Dark lichen relief, chalk-coloured channels and close contour lines establish a complete map before the hand arrives. The broad trunks and fine tributaries have different weights; the image is a connected geography rather than a cloud of moving marks.

Draw a ridge and release. The land rises along the drawn line, and every channel must ask again which way to descend. Cut a valley instead and a whole upstream territory may change allegiance. The three strips under the map record each outfall's share of the same rainfall.

Abandoned channels remain faintly printed into the land. A later cut can reactivate a former route, but restoring the surface does not automatically remove its earlier traces. **Original land** is the explicit fresh start.

## Relationship to AUTOART

This is an independent exhibition work outside the numbered sequence. Its concern with nonlocal consequence responds to the early anthology's recurrent critique of interactions whose second event repeats their first.

The substantial current frontier, 0041 — Second Shore, was examined through its note and source. Second Shore moves finite pigment through a printed estuary. The Dividing Ridge changes a heightfield and its drainage connectivity. It neither reuses that source nor claims to improve or replace its material process. Its dark lichen, chalk and muted three-way catchment colour also separate it from the indigo/copper print.

No real landscape, scientific dataset, external image or borrowed artwork asset underlies the geography.

## Mechanism

A 120 × 88 heightfield defines 10,560 cells. Two authored sinuous divides, broad shoulders and several quieter terrain frequencies establish its initial geography. A priority flood from three fixed outlets constructs a strictly draining filled surface. Each cell then chooses the steepest descent among its lower neighbours. Catchment identity follows that parent in ascending filled-height order; unit rainfall accumulates in reverse order. Every upstream node is higher than its parent and the outlet totals sum to the same 10,560 units after every change.

A stroke creates a Gaussian ridge or cut with peak height change 0.42. Taking the maximum brush influence along the stroke avoids making dense pointer-event sampling deposit more terrain than sparse sampling of the same path. Heights remain between -0.6 and 2.25. The routing is recomputed from the modified terrain after release.

The filled routing surface permits enclosed depressions to escape at a spill height. This is a drainage construction, not time-resolved water flow, sediment transport or a calibrated hydraulic solver. The moving accents show current route direction; holding them does not prohibit a deliberate terrain edit.

A fixed eight-direction archive retains abandoned channel edges. It cannot grow an unbounded vector history. Terrain, rainfall, route state, archive and hand position use canonical coordinates and survive resize. The relief and contours are derived from the same heightfield that determines routing.

## Interaction

- **Raise:** drag a ridge across the relief and release.
- **Cut:** drag a valley and release. Cutting across a low divide near an outfall can transfer a large upstream catchment.
- Focus the map with Tab. Arrow keys move the hand; Shift makes larger steps. Enter makes a mound or cut at the hand. Keys 1 and 2 choose the tool.
- **Hold the rain**, or Space while the map is focused, stops the visible current. Deliberate terrain edits still produce a new still map.
- Reduced motion begins held; a live change into reduced motion also holds the rain.
- **Original land** restores the terrain, channels and catchments and clears old traces.
- **Keep map** saves a 1500 × 1200 PNG without the hand or an unfinished stroke.

An unfinished pointer stroke is discarded on cancellation, blur, hiding or page lifecycle exit. On the canvas, only a primary pointer gesture acts. Holding Control, Command or Alt suppresses that gesture. No network or storage is used.

## Validation record

The exact inline JavaScript compiled in the code-mode V8 runtime; the pure terrain/routing model extracted from that HTML executed in V8 and Node.

Actual browser opening and acted images of the first checkpoint established that the capture of a catchment and its change of colour were legible. They also exposed two formal weaknesses: long parallel combs of tributaries and large almost-black relief troughs. The reviewed study therefore separates flood filling from steepest-descent routing, adds finer terrain articulation and softens the relief lighting and contour contrast. Actual desktop and mobile comparison accepted those changes: the lighter ground plane keeps its relief, and the captured central river reads as one continuous new route. The adopted source is the exact qualified study HTML, now retained under the exhibition filename without a study suffix.

An eighteen-edit witness, beginning with catchment capture and followed by mixed raises/cuts, retained finite heights, strictly descending routes and outlet discharge equal to all 10,560 rainfall units. A separate 110-edit concentrated raise/cut sequence retained the same flow invariants. Reset restored the exact initial route hash, catchment totals and zero archived edges.

The explicit capture witness cut from normalized **(0.85, 0.98) to (0.61, 0.75)**. It changed west/south/east catchments from **3307 / 4491 / 2762** to **3307 / 1925 / 5328**: 2,566 upstream cells changed from the south outfall to the east outfall, and 564 reaches changed their immediate downstream neighbour. Perturbing both stroke endpoints by up to 0.004 in each axis still transferred 2,467–2,579 cells. Other strokes can move local reaches while retaining broadly similar catchment shares.

The actual mobile survey exposed an intrinsic-canvas sizing defect shared by the first living-work layout. The canvas now fills its stage explicitly and redraws when that stage changes size. The isolated browser study plan records the opening, catchment capture and a raised cross-ridge, and checks conservation, acyclicity, responsive extent and pixel-identical held state. The exact revised HTML, blob `969f3abd0adfdaa130fee70491279bc36c461aab`, passed all four Chromium/Firefox × desktop/mobile study encounters in [browser run 48201038596](https://github.com/techrote/autoart/actions/runs/48201038596). Those encounters included native terrain actions, keyboard and focused-button behavior, reduced-motion changes, conservation and acyclicity after edits, stable held pixels, responsive extent, resize preservation, exact reset and valid PNG exports. The desktop opening and two-intervention image and the Firefox mobile capture were independently inspected by the specialist and curator. The new routing, relief and action consequence were retained after that review.

A second encounter through the same native controls subsequently passed in Chromium at desktop 1440 × 900 and at an emulated 390 × 844 viewport with device scale factor 2 in [browser run 48206000210](https://github.com/techrote/autoart/actions/runs/48206000210). Three browser-dispatched pointer drags produced an eastern capture, a raised lower cross-ridge and a western cut. Time remained held. Both layouts produced the following catchments and archived-edge counts:

| Stage | West | South | East | Archived edges |
|---|---:|---:|---:|---:|
| Opening | 3,307 | 4,491 | 2,762 | 0 |
| Eastern capture | 3,307 | 1,925 | 5,328 | 176 |
| Lower cross-ridge | 3,307 | 3,975 | 3,278 | 553 |
| Western capture | 6,319 | 963 | 3,278 | 668 |

The native sampled strokes changed 565, 1,107 and 407 immediate downstream connections respectively. Every recorded state remained finite and strictly draining, and discharge remained exactly **10,560**. Sixteen source-model endpoint perturbations had independently retained each intended large transfer before the actual replay.

All three full-size stages were independently inspected in both layouts. The final **ridge-curated-three-histories** state is the recommended gallery plate. Its raised lower band and later western cut read together; the small surviving southern system makes the unequal redistribution clear. The old central route remains a faint trace in the ground. The intermediate cross-ridge state has a more even three-colour balance, while the final geography carries the stronger consequence of successive decisions. Both encounters completed without page exceptions, console errors or network requests, with the single HTML file isolated in its directory.

The same retained HTML also passed four standard Chromium/Firefox × desktop/mobile encounters in that run. A separate normal-motion Chromium encounter used the actual page clock: four samples over approximately 1.13 seconds had distinct current pixels while retaining route hash **3036865290**, opening catchments **3307 / 4491 / 2762**, and discharge **10,560**. The native hold control then stopped the frame chain and left pixel-identical held images. The first and last actual motion frames were inspected; they preserve the map's quiet hierarchy. Individual stills establish changed accents, with downstream movement better judged in the running work.

**Optional visitor invitation:** Cut near an outfall, then raise a ridge across the new river. Follow its abandoned channels.

## Limits

This is a finite invented geography, not a forecast. The discretized tree can show angular local routes, regular comb-like tributary fans and raster-scale relief. The retained image is an authored drainage map rather than realistic geology. Some changes move channels within an existing catchment rather than transferring territory between outlets. The archived lines can become dense after repeated interference. The map and its history live only in the current document session.
