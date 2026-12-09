# Rooms for Leaving

**After the Gesture — noncanonical exhibition, narrative direction.**  
**Dominant artistic priority:** the shape of a departure.  
**Relationship:** independent, with a concern for durable and causally active memory shared by the exhibition. No ordinary publication slot is used.

## A house that changes its possible walks

A small house lies open in a blue night. Its nine rooms have distinct furnishings: a table left warm, a closed piano, a stair, a shelf of dates, a little roof garden, a trunk under stored rain. There is no absent character for the viewer to locate. The visitor starts in the hall, with three open thresholds and no appointed destination.

Crossing into another room folds the room just left into a small carried object. The house loses a traversable place. Its floor remains as a dark outline labelled by what came away: warmth, silence, weather, weight, dates, welcome, rain, distance or elsewhere. A row of folded room-colours records the itinerary below the building.

Some rooms can become inaccessible without being entered or removed. They remain intact but recede into darkness. This is different from the dark holes of rooms already carried. A choice therefore changes both the memory of the walk and the set of walks still possible.

The graph can reach an actual dead end. The viewer may also choose to stay before that happens. There is no condition requiring every room to be collected, and indeed no continuous walk from this hall can consume all nine rooms. At least one room remains. Staying in the untouched hall leaves the building whole; staying after several crossings leaves a partial house and an ordered group of memories.

The text responds to the current room and the consequences of the route. A voluntary stay explicitly retains the fact that other thresholds were available. A forced endpoint says that none remains. Intact but unreachable rooms are named as untouched, and do not appear in the carried itinerary. It does not pretend to generate an unlimited story. The particular order, what can still be reached and the final place are supplied by the viewer's walk through the authored structure.

## Form

The work is a cutaway architectural drawing rather than a photorealistic house or a game camera. Warm, differently coloured floors and small furnishings give the building a materially specific opening image. The night occupies the surrounding space without becoming a star field or a particle system. A tiny pale visitor supplies scale.

The house does not continuously orbit, drift or breathe. A crossing briefly moves the visitor and folds the vacated floor; the image then becomes still. When movement is held, a deliberate new crossing produces a settled next drawing. All rooms remain in the composition at narrow widths; the practical choices remain available through separate native door buttons even where small furnishings are difficult to inspect.

The removed rooms do more than decorate a history. They cease to participate in the route graph. Their disappearance can separate rooms the viewer has never touched. The carried strip also preserves order rather than simply counting visits.

## Actual ancestry

The notes and critiques for 0029–0041 and the excavation line were reviewed. Several repeatedly identify the limits of a beautiful object followed by one repeated reveal. The e0005 critique also identifies a specific mismatch between visual memory and dynamic memory. Rooms for Leaving uses the same visited-room state for both the remaining building and future adjacency; no retained room scar outlives its causal removal.

The source of 0040 was inspected for context. Rooms for Leaving is not another false exit or a theatre with one known secret. Its routes are genuine within the authored graph, and the consequences depend on their order. No source, artwork asset or historical title was copied or changed.

## Encounter

- Click or tap a neighbouring room, or use its **To the …** door button. A pointer crossing commits on a completed tap; dragging across the house does not consume a room.
- Keys **1–4** cross the corresponding currently offered threshold.
- With the house focused, **Left / Right** selects a door; Enter or Space crosses it.
- **Stay here**, or **S**, ends the current walk deliberately.
- **Hold movement**, or **H**, pauses a crossing. A new deliberate crossing while held settles the old transition and proceeds immediately to the next state. Resuming permits finite movement again.
- **Enter again**, or **N**, restores the original whole house and starts a separate walk.
- **The walk, in words** exposes an ordered text account of the visited rooms and what each left behind.

A reduced-motion session starts held. An explicit resume allows movement; a live change into reduced motion settles the current crossing and holds future movement. Hidden documents and page lifecycle events suspend the one finite clock.

Room memory is current-session state. Enter again or reloading discards that walk. There is no browser storage, collection of travel histories, account, telemetry or network request.

## One possible second encounter

> Carry silence and distance into the open air. Stay while a door remains open, and notice where welcome has become unreachable.

One short walk goes from the Hall through the Music room and Window room to the Roof garden. At the Window room, the Roof garden and Vestibule are both available. Crossing to the garden removes the Window room and disconnects the still-untouched Vestibule. Choosing to stay then leaves the Stair as an unchosen threshold; the Archive also remained reachable when the walk was ended.

The carried order is elsewhere, silence, distance. Weather belongs to the place where the visitor stops, and welcome remains in a room never entered. This voluntary ending gives a different shape to the house from the longer route that finishes in the Vestibule with the Archive unreachable. Neither itinerary is a solution the work demands.

## Construction and limits

The full artwork is contained in one HTML file. Inline Canvas 2D drawing supplies the architectural image; native HTML buttons, status and narrative text supply the corresponding operation. System fonts and local geometry are the only assets. No server or build is required.

The nine-node orthogonal graph and its room inventory never grow. At most nine room indices can be in a path; the longest reachable itinerary from the authored start is eight. At most one crossing transition and one pending animation frame exist. The clock sleeps when a crossing is finished. Resizing reconstructs the same state using a portrait or landscape projection without resetting the walk.

This is an architectural fiction, not a physically navigable building or a structural folding simulation. Some furnishings become small in portrait, where the whole map and available threshold controls take priority. The narrative endings are finite authored passages; different routes can end in the same room, but leave different memories and inaccessible rooms.

## Validation record

The exact inline source parses in V8. An exact-source DOM/Canvas witness exercises the opening three doors, a route that leaves the Archive unvisited and unreachable, a true dead end, duplicate/terminal rejection, a voluntary stay, reset, finite animation, held stepping, explicit resume from reduced motion, and visibility suspension. A separate input witness checks that pressing without release and dragging do not cross; a completed tap does.

A traversal using the actual source's offered doors replays **all 69 reachable walk prefixes**, including **22 terminal paths**. Every replay preserves unique visits, the correspondence between path and removed rooms, and the absence of removed rooms from reachable choices. The longest path contains eight rooms, confirming that no walk from the hall consumes all nine. These are executed source-state results; the Canvas methods in that witness are stubs.

Actual direct-file Chromium and Firefox survey images were inspected at desktop, mobile and 280-pixel widths. Their small cutaway remains coherent. Occluded floor captions were removed after this visual review; complete room names remain in native controls and text. The curator's acted-state encounter retained the final Vestibule, untouched inaccessible Archive and ordered carried objects as a legible consequence.

The [first full browser replay, run 48189962127](https://github.com/techrote/autoart/actions/runs/48189962127), passed its real pointer crossings, alternate routes, voluntary stay, true dead end, state-preserving resize and clock suspension checks. Firefox passed the complete replay at both sizes. Chromium's final pixel-equality assertion failed while authored state was settled and no animation frame was pending: its baseline had been sampled immediately after a viewport restore, before the browser's resize redraw. The witness now waits for actual layout frames and the canvas's correct pixel dimensions before taking that baseline. Exact image equality remains required; the test has not been relaxed.

A subsequent editorial review found an independent narrative problem: “stayed” had conflated deliberate refusal with running out of doors, and “back” could imply that an unreachable room had been entered. The wording now derives its ending reason from the remaining graph thresholds. The ordered text itinerary distinguishes carried rooms from the final place, states whether staying was chosen, and names untouched inaccessible rooms separately. Focused actual-DOM replay assertions check both a chosen stay with an unchosen Kitchen threshold and the forced Vestibule endpoint.

The [revised direct-file replay, run 48192529629](https://github.com/techrote/autoart/actions/runs/48192529629), at qualification commit `bfaddef477111e5abf3830c02bde363b98e3d561`, passed all four Chromium/Firefox desktop/mobile encounters, with **50 checks per encounter**. The actual pointer replay rejected a drag before accepting a completed tap. Native keyboard operations, held movement, both ending reasons, exact carried order, the untouched Archive, text-summary opening, resize preservation and the settled canvas's exact pixel equality all passed. There were no page exceptions, console errors or HTTP/HTTPS requests. The qualified HTML blob is `97f279214c0be289fa46ca77f529266ae966b485`.

The specialist independently inspected the revised desktop chosen-stay and mobile forced-end images with their text histories open. The Attic keeps its unchosen threshold in the prose; the Vestibule states that none remains and names the untouched Archive. The expanded text account stays subordinate to the house while preserving the entire route. No physical Windows, Safari or screen-reader test is claimed.

The real-time review at qualification commit `efbc2ed29095348ea4b5857220bf93219defbafd` used normal-motion desktop Chromium and actual elapsed time. A Hall-to-Music-room crossing produced before and arrival images and three captures wholly inside the transition. The specialist inspected all five. The visitor's move, contracting ochre floor and lasting dark Hall trace make the departure legible. The carried envelope appears at departure while the floor contracts separately: this is a stylised removal with a memory record, not one continuous physical fold travelling into a tray. The sampled transition settles and the door choices become available again. These frames are not a performance benchmark.

The [curated second encounter, run 48206000210](https://github.com/techrote/autoart/actions/runs/48206000210), at qualification commit `360fc18333bd0b0eb103b35bd5f15ccbb80be8f0`, replayed the short Roof garden walk above using actual native door and stay buttons. Both Chromium layouts passed **18 checks each**: desktop 1440 × 900 at pixel density 1, and an emulated 390 × 844 touchscreen layout at pixel density 2. The witness verified both choices at the Window room, the subsequently disconnected untouched Vestibule, the still-reachable Archive, the voluntary ending reason and the exact ordered text history. No page exceptions, console errors or remote requests were reported.

The specialist inspected the actual desktop intermediate and final and the complete dense mobile final with its text history open. Three removed floors, the dim intact Vestibule, the bright remaining rooms and three carried envelopes stay distinct. The prose says that staying was chosen while one threshold remained open; it does not claim that the Vestibule was visited. This short final is recommended as a gallery plate because a substantial remaining house makes the difference between removal and inaccessibility readily visible. The additional narrow encounter is emulation, not a physical-device touch test. The HTML remained unchanged.

The parent curator is responsible for the independent exhibition review. This note is not an historical AUTOART critique.
