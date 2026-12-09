# The Mending Line

**Exhibition:** After the Gesture — AUTOART Interactive Exhibition Renaissance 001.  
**Status:** Noncanonical exhibition work; no serial publication number.  
**Dominant priority:** Repair as a new structural condition.  
**Relationship:** Independent mechanical object, informed by the anthology's questions about reversibility.

## The panel

A glazed plane hangs from two small pins. Its image crosses an irregular field of enamel cells almost continuously: a deep green sweep, a pale filament and a red patch. Pulling one passage loads the joins around it. Some carry the force, some accumulate damage and some open.

A broken join can be mended with copper. The repair records the distance between its two anchor points at that moment. It does not put the fragments back. The stronger connection then changes which older joins carry a later pull. Fallen pieces can be reconnected into a displaced image; repair becomes a drawing of what happened.

This is neither a puzzle with an intact solution nor an instruction to repair every visible gap. A quiet almost-whole plane, a suspended fracture and a heavily bridged ruin are different possible endings.

## Corpus encounter and distinction

The material specialist read ordinary notes and critiques 0015–0028 and the note of 0041. The critique of 0015 questions friction that ultimately leaves no residue. The critique of 0028 questions a transform governed by one global exposure value. Here local joins have distinct persistent state, and a mended join changes future force transmission. These are questions taken from reading, not claims of freshly viewing those historical works.

The copper drawing does not simulate a particular craft procedure or quote a particular ceramic object. The panel, glaze, tessellation and mechanism were authored for this isolated exhibition. No existing AUTOART HTML, note or critique is rewritten. The source frontier is main commit 79f8ce21884125179d5106976edf2714322e5920; no serial slot is consumed and no serial predecessor is nominated.

## Handling

| Action | Result |
|---|---|
| Drag an enamel piece | Pulls at the chosen local point; force travels through its remaining joins. |
| Arrows with panel focused | Selects a nearby piece in that direction. |
| Shift + arrows | Pulls the selected piece in that direction. |
| Enter / Space / Pull selected | Gives the selected piece a downward pull. |
| M / Mend a seam | Mends one broken join beside the selection at its current displacement. |
| H / Hold | Stops automatic settling; deliberate handling still changes the held panel. |
| N / New panel | Starts again from the intact authored object. |

The two pin-bearing cells stay fixed. If the selected piece has no broken adjacent join, mending explains that no action was taken. The chosen piece has a restrained dashed inset contour. Native buttons and help retain keyboard behavior. Reduced motion begins held, where handling and settling occur as bounded still changes.

## Mechanical fiction

A clipped Voronoi construction produces 52 rigid cells and 126 adjacent bonds. Each cell has position, rotation, velocity, mass and approximate inertia. Its painted texture remains attached to it. Initial joins are damped springs between shared edge anchors. Excess separation accumulates irreversible damage until the connection opens.

A copper repair stores the current anchor displacement, raises the bond's stiffness and removes that bond from the breakable inventory. The original neighbors remain the only possible repair connections. Repairs do not create new cells, erase other gaps or reinitialize the panel. Convex polygon separation prevents most overlap; gravity and a lower boundary allow loose pieces to settle.

The mechanism is an authored toy model, not a validated ceramic constitutive model or engineering fracture solver. The copper joins are intentionally stronger and permanently unbreakable within this piece. The recorded rest vector is a pictorial constraint, rather than a claim of full material objectivity under every rotation. Damping, capped velocities and fixed bounds keep the object handleable.

The image is generated once into an internal texture; individual pieces carry the corresponding portion. There is one bounded animation clock, fixed-step simulation with at most three steps per frame, and no expanding object history. When a piece is held, the next interaction makes a bounded number of steps. The state persists through resize. Device pixel ratio is capped at 1.75. The HTML contains all CSS, JavaScript and generated imagery; no server, dependencies, network, fonts, storage, permissions or sibling file is required.

## Validation record

The exact authored inline script passed a V8 syntax compile on 8 December 2026. A separate exact-source state harness, using stub document and drawing objects rather than a browser, exercised six downward pulls. Broken joins progressed from 3 after the first pull to 31 after the sixth; every inspected numeric state remained finite. A repair retained a 212.58-unit anchor span. Three later pulls preserved that repair while increasing damage elsewhere. New panel restored 52 cells, 126 bonds, zero breaks, zero repairs and zero ticks.

A second controlled model witness isolated repair from elapsed time. Both sessions received three pulls, then fifteen settling steps, then two more pulls: 315 model steps in each. Only one session repaired the broken join between cells 30 and 31 before those fifteen steps. The unrepaired session ended with 35 open joins; the repaired session with 30 open joins and one copper connection. The selected cell ended about 23.35 model units from its unrepaired counterpart, and other fragment positions also differed. The temporary test harness exposed the existing settle function solely to equalize time; it changed no model formula and is not shipped in the artwork. This supports a causal structural difference without claiming that copper always reduces every later fracture.

The parent subsequently ran an actual direct-file Chromium/Firefox opening survey at [workflow run 48188422909](https://github.com/techrote/autoart/actions/runs/48188422909), frozen exhibition source 963e8df9d7bd07aa78db192fb97f7ce1ff7fd9ae. Page-error, external-request and 280-pixel overflow checks passed. The specialist independently viewed desktop and mobile openings. The glaze remained continuous across the material grain, and the two anchors were legible. The surrounding green field was retained to leave room for displaced pieces.

The subsequent actual encounter run [48189962127](https://github.com/techrote/autoart/actions/runs/48189962127), frozen source 7a7eb049cabc0243b9eaf642379b5c7930906b65, passed this work in Chromium 151.0.7922.34 and Firefox 153.0 at 1440 × 900 and 390 × 844. Each of the four cases passed 29 recorded checks. Real keyboard and pointer pulls broke joins; native Mend and Pull buttons acted once; a repair retained its original gap under subsequent loading; both pins stayed fixed. Held screenshots stayed byte-identical. Resize preserved every fragment position, angle, fracture and repair, and New panel restored exact original geometry. Direct-file navigation, no external HTTP requests, no page/console errors and no horizontal overflow at 280 pixels also passed.

The specialist then reviewed the opened and repaired desktop images and the repaired Firefox mobile image. The missing centre interrupts the continuous glaze, while suspended pieces and a slender copper bridge give the repair a visible structural role. The small mobile panel still reveals both missing mass and retained connection. The surrounding field was retained because it holds the dispersed object without clipping. The curator independently judged the repaired image worth retaining. Native help Enter/Space is an added replay check for the next run; no additional material or visual change was made.

## Deliberate limits

The polygon cells are the material grain; sufficiently close viewing reveals their boundaries even before a pull. A long repair can read as a wire bridge rather than filled lacquer, and this is accepted: the copper keeps a distance as well as a memory. Collision handling is deliberately simple and may leave tiny seams or residual contact motion. Repeated severe pulling can produce an arrangement with little intact enamel continuity. New panel is an explicit new session, not an undo of that history.
