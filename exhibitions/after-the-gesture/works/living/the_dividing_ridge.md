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

A 120 × 88 heightfield defines 10,560 cells. A priority flood from three fixed outlets constructs an acyclic parent tree. Each upstream node lies at a strictly greater filled height than its parent. Uniform unit rain is accumulated in reverse traversal order, so the outlet totals sum to the same 10,560 units after every change.

A stroke creates a bounded Gaussian ridge or cut. Taking the maximum brush influence along the stroke avoids making dense pointer-event sampling deposit more terrain than sparse sampling of the same path. Heights remain between -0.6 and 2.25. The routing is recomputed from the modified terrain after release.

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

An unfinished pointer stroke is discarded on cancellation, blur, hiding or page lifecycle exit. Only unmodified primary pointer actions are accepted. No network or storage is used.

## Validation record

The exact inline JavaScript compiled in the code-mode V8 runtime; the pure terrain/routing model extracted from that HTML executed there.

A seventeen-edit mixed raise/cut witness retained finite heights, the stated height bounds, strictly descending parent routes and outlet discharge equal to total rain. Restoring the original land reproduced its exact route hash, catchment totals and zero archived edges.

A separate causal witness cut from normalized (0.20, 0.93) to (0.35, 0.75). It changed the west/south/east catchments from **3292 / 4495 / 2773** to **5542 / 2245 / 2773**: 2,250 upstream cells changed receiving outfall. This distinguishes a real nonlocal routing change from an aesthetic line overlay. Other tested strokes changed hundreds of local reaches while retaining broadly similar catchment shares; not every ridge crosses a watershed divide.

The first actual screenshot review revealed a mobile intrinsic-canvas sizing defect. The canvas now fills its stage explicitly and observes stage size changes. The corrected HTML, blob `360eb2ecb6ca379dbf363ca6cf6e7618a0931696`, passed all four Chromium/Firefox × desktop/mobile encounters in [browser run 48192529629](https://github.com/techrote/autoart/actions/runs/48192529629). Actual pointer and keyboard terrain changes, native focused-button activation, modified-key rejection, reduced-motion changes, pixel-identical held state, responsive plate extent, exact resize/reset state and valid PNG exports were exercised. All four cases reported no page exceptions, console errors, network requests or horizontal overflow at 280 pixels.

Full-size opening and catchment-capture images were critically reviewed. The changed receiving outfall and bar clearly communicate nonlocal consequence; the long parallel tributaries and near-black relief troughs remain compositional weaknesses. A separate study changes routing and terrain articulation for an actual browser comparison before any adoption. The corrected mobile map fills its intended plate, while that formal comparison remains pending.

## Limits

This is a finite invented geography, not a forecast. The discretized tree can show angular local routes and raster-scale relief. Some changes move channels within an existing catchment rather than transferring territory between outlets. The archived lines can become dense after repeated interference. The map and its history live only in the current document session.
