# A Country of Sediment

**Exhibition:** After the Gesture — AUTOART Interactive Exhibition Renaissance 001.  
**Status:** Noncanonical exhibition work; no serial publication number.  
**Dominant priority:** Material relocation.  
**Relationship:** A distinct cross-section counterpoint to the anthology's moving geographical prints.

## The section

A red, ochre, dark and chalk cliff descends into a basin. Its layers have different resistance to water. The viewer may score a weakness through the rock, relocate the rain and pass a finite storm. Scoring changes resistance at the chosen place before erosion reaches it. Rain then meets the section that previous weather has left.

The removed mineral becomes suspended sediment and is deposited elsewhere in the same section. A dotted former surface remains as a witness. The image asks the viewer to recognize that a lower country's new ground was an upper country's lost layer. Later storms do not replay an authored animation; they encounter an altered height, exposed mineral and remaining weakness.

The form is deliberately side-on. It is neither a plan-view drainage map nor a landscape painting whose particles merely suggest erosion.

## Corpus encounter and distinction

The artist read all ordinary notes and critiques from 0015 through 0028, plus the note for 0041. The critique of 0022, The River Carries Its Own Banks, identifies the strength of a substantial geographical body and the limit of repeatedly dispensing similar islands. This work takes a different form: a cross-section whose material inventory and exposed surfaces really change. It does not reuse that work's image or code.

The parent curator requested the cross-section specifically to distinguish this direction from the living-system specialist's topographic work. The water serves the visible rock history, not a general modelling laboratory. An earlier wet-pigment proposal elsewhere in this material group was abandoned because it would overlap 0041.

The exhibition starts from main commit 79f8ce21884125179d5106976edf2714322e5920. It creates no serial predecessor critique and consumes no ordinary publication slot.

## Handling

| Action | Result |
|---|---|
| Drag through rock | Scores a persistent weakness without deleting solid material. |
| Tap the sky | Places the centre of the next rain. |
| Arrows with canvas focused | Moves the tool; Shift makes a longer step. |
| Enter or Space | Scores beneath the tool. Hold Space with arrows to draw. |
| [ / ] | Moves the rain left / right. |
| Pass a storm / R | Starts one finite shower. |
| Hold weather / H | Holds the calculation. A storm requested while held is computed as a still aftermath. |
| New section / N | Restores the original stratigraphy and rain position. |

Reduced motion starts held. Pointer and keyboard changes remain available. Weather stops while the document is hidden. Native button and disclosure controls retain their ordinary keyboard behavior.

## Material mechanism

Five solid mineral inventories occupy a fixed 360 × 226 grid. Each column has a material height, water and five suspended mineral amounts. Neighboring water columns exchange bounded volumes according to a simplified hydraulic-head difference; the same exchange carries suspended mineral. Flow capacity, mineral resistance and the scored weakness determine how much of an exposed layer can be removed. Water can reach a scored plane up to six cells beneath the exposed cap. The strength of that actual score lowers the local angle of repose, so a wet weakened cap can settle into its lower immediate neighbor. A deeper dry cut waits until the surface approaches it. This relaxation runs after all advective transfers, so it cannot prematurely consume material assigned to another transfer. Deposition fills a column from its current top, preserving the mixture rather than inventing material.

The calculation conserves the mineral inventory between solid and suspended states. Water is supplied by a finite shower and leaves through evaporation. The geometry is a one-dimensional height field shown in cross-section. It cannot form an undercut, cave, overhang or a three-dimensional drainage network. Colours, rates, time scale and resistance are artistic choices. This is not a calibrated erosion, hydraulics or geological forecast.

Scars belong to fixed positions in the section. The weakness field does not travel with eroded mineral: transport and deposition carry only the five mineral amounts. If scored material leaves a cell, its weakness remains latent at that coordinate. A later deposit occupying the same place can encounter that old weakness, and the pale score can become visible in the new material. The work remembers a wounded place rather than tracking the history of individual grains. Its fixed grid never evicts an earlier gesture. The surface, spatial scars and mineral inventories all survive resizing. Calculation is fixed-step, limited to three steps per animation frame, and rests after the section dries. Device pixel ratio is capped at 1.8. The work is a single HTML document with inline Canvas drawing, CSS and JavaScript, requiring no network, server, font, package, storage, service or sibling.

## Validation record

The exact inline script passed a V8 syntax compile on 8 December 2026. An exact-source state harness used stub document objects, without pretending those objects are a browser. It executed eight complete held storms: 5,440 model steps, beginning with 32,856 units of mineral. All examined solid and suspended quantities remained finite and nonnegative. Maximum observed total-mineral error was approximately 3 × 10^-11 units. The altered surface ranged from about 11.26 cells lower to 3.06 cells higher, with 101 changed columns. New section restored zero error, zero storms and the initial inventory.

### Curatorial revision and controlled witness

The first causal replay exposed a weakness: scoring could increase turnover while barely altering the visible surface. The rain was moved to the cliff shoulder, and a conservative local slump was added only for wet scored slopes. This remains a restrained process rather than a destruction effect.

The same shoulder, the same authored section and the same 30-point score across 20–56% of its width were used for a controlled source comparison:

| State | First-storm cumulative erosion | Largest scored-versus-unscored profile separation |
|---|---:|---:|
| Before local slump, commit 7a30d7721acdad75cafdbfb6b8d82fb84c237136 | 63.8893 units | about 0.22 cell |
| After local slump, commit fb1472c348ef8622fc3cc1d8ca536921fc5581f3 | 68.7446 units | about 0.53 cell |

Both comparisons use an unscored baseline of 60.2747 units. Cumulative erosion includes material that can move again; it is not net material loss. The difference remains modest on purpose, preserving the stratigraphy.

In eight storms of the revised exact source (5,440 steps), all 773 scored coordinates remained recorded, inspected values remained finite and nonnegative, and maximum observed mineral error was about 4.4 × 10^-11 units. The largest surface change after the eighth storm was about 14.12 cells lower and 3.37 higher. An intermediate draft incorrectly mixed local deposition with pending transport; moving the slump phase after transport removed the measured approximately 10^-6-unit discrepancy. That uncommitted draft was rejected before delivery.

These are numerical and lifecycle-state checks, not visual or browser qualification. The parent subsequently ran an actual direct-file Chromium/Firefox opening survey at [workflow run 48188422909](https://github.com/techrote/autoart/actions/runs/48188422909), frozen exhibition source 963e8df9d7bd07aa78db192fb97f7ce1ff7fd9ae. This survey preceded the local-slump revision. Page-error, external-request and 280-pixel overflow checks passed.

The specialist independently viewed the desktop and mobile opening images, and the living direction's Dividing Ridge as a contrast. The horizontal cut's broad pale sky was retained provisionally: the quiet reference field distinguishes it from that work's dense plan-view drainage. The taller mobile section gives the descending exposed strata a different, convincing emphasis. That provisional decision was followed by acted images rather than accepted on the strength of an initial view.

The actual encounter run [48189962127](https://github.com/techrote/autoart/actions/runs/48189962127), frozen source 7a7eb049cabc0243b9eaf642379b5c7930906b65, passed this work's 44 recorded checks in Chromium 151.0.7922.34 and Firefox 153.0 at 1440 × 900 and 390 × 844. Real input, an unscored counterfactual, scored erosion, both removal and deposition, finite conservation, rain relocation, held screenshots, moving/held model time, exact resize preservation and reset all passed. Direct-file execution produced no external requests or page/console errors, including the 280-pixel overflow check.

### Second revision: make the material consequence legible

The specialist and curator independently rejected the acted result as too close to the opening. The initial profile still dominated after three storms. The former-surface dots were faint and partially covered by water. A numerical difference alone was insufficient.

The earlier slump read only the topmost cell and imposed a fixed 1.1-cell slope threshold. A shallow score could therefore reduce erosion resistance without letting the intact cap above it move. Revision 0da60eb10b1cabf50bc3429fa9c472a88ad18d76 lets water reach the existing score up to six cells below the exposed surface, attenuating with depth. That score reduces the local angle of repose. The cap can settle along the slope, but nothing is deleted and unscored deep layers retain their behavior. The former-surface dots now draw over water and deposits at a readable weight; their position is not exaggerated.

A controlled exact-source witness used the browser replay's same 30-point score across 12–44% of the section and a downward keyboard score. After one storm, the previous model differed from its unscored control by more than half a cell in only 2 columns. The revision did so in 42 columns. Its largest scored-versus-unscored differences were 3.82 cells lower and 5.84 higher. Maximum net lowering from the opening was 4.04 cells, compared with 4.44 previously: the additional visible consequence comes through relocation and a raised deposit, not greater overall destruction. Eight storms remained finite, kept all 669 scored coordinates, and conserved total mineral to about 4 × 10^-11 units in this witness.

The replay still tests moving rain to the basin and both bracket controls, then returns rain to the scored shoulder for the later-country critical image. It now requires more than a two-cell geography difference from the unscored counterfactual. The rejected images were kept as the before witness. In the revised three-storm images, the scored shoulder's wet notch, separated former contour and ochre deposit below were visibly distinct from the opening. Both specialist and curator retained this restrained local relief rather than increasing destruction throughout the section.

### Final qualification and first encounter

The opening instruction now says, “Score the rock. Tap the sky for rain. Then pass a storm.” The initial keyboard tool begins just inside the shoulder beneath the rain, so Enter reaches material on the first action. A four-pixel top clearance keeps the small RAIN label within the canvas. At 280 pixels the instruction wraps without hiding the storm button; the specialist inspected this actual narrow image.

The final ordinary material qualification at [run 48201038596](https://github.com/techrote/autoart/actions/runs/48201038596), source 8de0baaa3ec0572f52c32065150db2c8c0df4c26, passed all four cases for this work: Chromium 151.0.7922.34 and Firefox 153.0 at both 1440 × 900 and 390 × 844. Each case passed 52 checks. Those include execution as the only file in its directory; direct-file navigation; no remote requests or browser errors; initial keyboard scoring; native help; actual removal and deposition; a scored versus unscored witness exceeding two cells; finite conservation; rain relocation; stable held pixels; moving and held weather; exact resize preservation; reset; and narrow first-gesture visibility. The qualified HTML blob is ac045e73a2d4ba366d5204fe9ad9ab2fb1a7035f. These work-specific passes do not claim that every other component in the same workflow passed.

An earlier Firefox replay had rejected returning rain to its original shoulder because it compared a rounded native pointer coordinate with nearly exact numerical equality. The observed placement differed by less than one CSS pixel. The replay now tests a 1.1-pixel input tolerance; no material formula or rain placement control was changed to satisfy it.

### Time after the shower

The separate actual-clock encounter in [run 48196608074](https://github.com/techrote/autoart/actions/runs/48196608074), source efbc2ed29095348ea4b5857220bf93219defbafd, passed 21 checks in Chromium at 1440 × 900 with ordinary motion preference. Five actual images follow scoring, early rain, later rain, the end of the finite shower and the section's own rest. The specialist reviewed all five.

Rain stopped after 480 model steps, at an observed 12.074 wall seconds, while about 310.23 units of water remained. The section continued carrying and depositing mineral. It reached its rest threshold at an observed 51.151 wall seconds, or 50.85 model seconds, with about 0.00264 water units and 0.000095 suspended mineral units remaining. Total mineral error was approximately 5.8 × 10^-11. Rest is a small finite threshold, not a claim of mathematically zero water.

The visible sequence was retained: water gathers, the rain ends first, and the remaining water gradually withdraws to reveal the altered bank and lower deposit. The difference between weather ending and its consequences finishing is part of the work. The subsequent label clearance changed no process rate. Screenshots occupy real time, so these observations are temporal evidence rather than a frame-rate benchmark.

## An optional second encounter

Score the cliff's foot and rain on it once. Move the rain a little uphill; watch new ground arrive at the old scar.

The native-input score in `verification/material-curated.cjs` was executed in [run 48206000210](https://github.com/techrote/autoart/actions/runs/48206000210), source 360fc18333bd0b0eb103b35bd5f15ccbb80be8f0. Both Chromium encounters passed all 26 checks: desktop at 1440 × 900 with device scale factor 1, and a 390 × 844 viewport with factor 2 and touch capability enabled. The replay changed material only through the actual canvas and native buttons; it did not rewrite the source or assign simulation state. These browser contexts are not physical-phone certification.

The score runs along the low bank, with the first rain centred at 66% across the section. Rain then moves uphill to 55% for two further storms. At column 221, layer 36, an actual marked coordinate began occupied, became empty, and was occupied again:

| Observation | Surface height at the marked column |
|---|---:|
| Before weather | 38.00000 cells |
| After the low-bank storm | 34.77066 cells |
| After the first uphill storm | 41.21311 cells |
| After the second uphill storm | 42.93380 cells |

The dense narrow encounter agreed to four decimal places. All 397 scored coordinates remained recorded. The largest observed mineral-inventory error in either encounter was approximately 2.2 × 10^-11. Crossing below layer 36 and later above 37 establishes vacancy and reoccupation of that cell in this height-field model. It does not establish the identity of individual grains; weakness belongs to the place.

The specialist reviewed all four actual stages at desktop and dense narrow resolution. The later curved lower bank, separated dotted former edge and warm deposit make a restrained, legible local change. The gallery recommendation is `old-weakness-04-the-new-ground-remains`. The single image shows relocation; the recorded sequence and surface witness support the more specific claim about the old scar. These are held storm aftermaths with water still present, not images falsely labelled as completely dry.

### Current-source temporal confirmation

The same run repeated the actual-clock storm encounter against the exact accepted HTML, including its revised label clearance. All 21 checks passed. At the end-of-rain observation, 485 model steps and 12.215 wall seconds had elapsed: the 480-step shower had ended and water was still moving. The section reached its own rest at 50.85 model seconds, observed at 51.018 wall seconds, with approximately 0.00264 water units and 0.000095 suspended mineral units remaining. Mineral error was approximately -3.6 × 10^-11 units.

The specialist reviewed the end-of-rain and dry-rest frames. The dry section keeps its altered shoulder, lower deposit and separated former contour. This repeats the earlier temporal conclusion on the exact accepted source; it does not change the model's rates or present screenshot timing as a benchmark.

## Deliberate limits

A storm accelerates a long material process into a short encounter. Unscored hard layers can resist conspicuously, and repeat weather may initially produce subtler changes than an incision through a soft exposed band. The original surface line is intentionally retained to keep those changes visible. Weakness is attached to place, so the same location can remain vulnerable after its mineral mixture changes; this spatial memory is a deliberate fiction of the section. The canvas uses a finite mineral raster and may reveal its resolution at extreme scale. Closing the document ends the session; New section explicitly starts another.
