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

A second encounter has been authored through the same native controls: an eastern capture, a raised lower cross-ridge and a western cut. Its source-model witness conserves all rainfall through three distinct catchments and keeps increasing the archive of abandoned edges. Sixteen small endpoint perturbations retained each intended large transfer. Its actual high-density browser encounter is still a separate pending review; a source-model result is not evidence of browser dispatch or composition.

## Limits

This is a finite invented geography, not a forecast. The discretized tree can show angular local routes, regular comb-like tributary fans and raster-scale relief. The retained image is an authored drainage map rather than realistic geology. Some changes move channels within an existing catchment rather than transferring territory between outlets. The archived lines can become dense after repeated interference. The map and its history live only in the current document session.
