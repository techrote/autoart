# Borrowed Rooms

**Exhibition:** After the Gesture · Interactive Exhibition Renaissance 001  
**Status:** noncanonical exhibition work; no AUTOART publication slot  
**Dominant priority:** a visible common limit.

## The house

Twenty unequal rooms share a single floor. Each is a convex territory, filled with small inward terraces and a dark opening. The surface can suggest roof plans, courtyards, shallow relief or a community seen from above. Prussian blue corridors separate sea-glass, citron, slate and pale green territories.

Granting a room more space changes an actual area allotment. Every other room gives up part of its available share; the walls move until the new allocation is approximately met. A local claim therefore has a distributed cost. A division adds a genuine new cell and a wall that remains. It does not add floor area.

The initial house is complete. It is not necessary to draw anything to begin looking. Its small openings and successive inset contours make the extent and deformation of each territory visible.

## Relationship to AUTOART

This is an independent exhibition work, outside the numbered sequence. The early anthology's notes and critique identities, including both reviews of 0001 and the 0002a sibling, were read and left unchanged.

The relevant pressure from that reading was the repeated concern that local hover effects, interchangeable click echoes and guaranteed restoration make agency shallow. The finite common floor is the response here. The work does not inherit the earlier three-plane geometry or temporarily reversed weave. It also declines to treat disagreement as a small warm dot in a large field. No source or external image is reused.

## Mechanism

The cells are clipped power-diagram polygons in a fixed unit square. Desired areas sum to one. A grant transfers at most 0.026 of the whole floor to one room; each other room contributes in proportion to the share available above its 0.004 floor. One room can hold at most 0.285.

The wall relaxation solves the coupled area Jacobian of the actual power diagram. A shared boundary contributes its length divided by twice the site separation to a small graph Laplacian: area crossing that wall belongs to one neighbour or the other. Fixing one weight removes the arbitrary common offset. Damped Newton steps pace the visible wall motion, and a bounded backtracking check requires every room to remain nonempty and the total squared allocation error to decrease. This replaces the earlier independent per-room updates, which could temporarily crush a neighbour during rapid input.

Each division computes current geometry synchronously, even when no animation frame has elapsed since the previous action. Symmetric perturbations of the original power site receive corrected weights so their shared dividing line passes through the original cell centroid. The two corrected power functions remain symmetric perturbations of the original power function; the site is not relocated to the centroid. A bounded geometric guard checks the two new cells and every existing neighbour before accepting the mutation. Degenerate or very small rooms decline division with an explanation.

There are at most thirty-six rooms. The diagram, allotments and identities survive viewport changes. The visible proportions stretch with the available surface; the topological history does not reset. There is one animation-frame chain, which sleeps when the walls settle, while held or when the document is hidden. No history list, network connection or storage is required.

## Interaction

- Select **Grant space**, then click a room to give it a larger share.
- Select **Divide**, then click a sufficiently large room to split its share.
- Focus the house with Tab. Arrow keys select a spatial neighbour; Enter performs the chosen action. Keys 1 and 2 select Grant and Divide.
- **Hold walls**, or Space while the house has focus, stops automatic wall movement. **Let walls move** resumes it.
- While held, a deliberate action produces a new still equilibrium. Reduced motion begins in this mode.
- **New house** restores the original twenty rooms.
- **Keep image** saves a 1500 × 1150 PNG without selection outlines or controls.

On the canvas, only a primary pointer gesture acts. Holding Control, Command or Alt suppresses that gesture. Native buttons retain their ordinary keyboard behavior. No action is bound globally to browser shortcuts.

## Validation record

The exact inline JavaScript compiled in the code-mode V8 runtime. The pure model extracted from the HTML executed in V8 and Node.

The first independent source review exposed coincident daughter sites after repeated division without a frame. A later **actual Chromium and Firefox mobile replay** exposed a distinct failure in the first repair: the daughters were distinct, but repeated centroid relocation erased existing neighbouring rooms before relaxation. The failing four-Enter replay was retained, not weakened. Stressing intermediate solver steps then revealed that uncoupled weight updates could also erase a neighbour briefly.

The current causal repair was checked at every mutation and intermediate solver step. Four consecutive divisions of the newly selected daughter, with no relaxation between inputs, produced twenty-four nonempty rooms with minimum immediate area 0.011387. The target error then fell below 0.00005 after thirty-four paced solver steps. Sixteen immediate divisions of the largest remaining allotment reached thirty-six nonempty rooms; the capacity declined further division.

A separate deterministic stress record ran twenty-four seeded sequences of 150 mixed grants/divisions with intermittent relaxation, followed by settlement: 3,600 attempted actions, 2,517 accepted changes, zero nonfinite or empty-cell observations. The smallest area observed at any checked intermediate state was 0.0016285; all final maximum allocation errors were below 0.00005. Total geometric and desired area remained one within floating-point precision. These are source-model witnesses, not browser performance measurements.

Actual opening and acted screenshots established the common-cost composition and revealed a mobile canvas sizing defect. The canvas now fills its stage explicitly and redraws when that stage changes size. The corrected mobile composition was inspected at full size: the complete floor occupies the plate and the native controls wrap below it.

The updated HTML, blob `06862a18189c119120ea6a32984a75a16af2281a`, passed all four Chromium/Firefox × desktop/mobile encounters in [browser run 48192529629](https://github.com/techrote/autoart/actions/runs/48192529629). That replay included the exact four-Enter sequence without intervening animation frames, actual grants/divisions to capacity, focused native-button Space/Enter, modified-key rejection, reduced-motion changes, held pixel stability, responsive canvas extent, preservation of canonical geometry on resize, exact reset and valid PNG downloads. All four cases reported no page exceptions, console errors, network requests or horizontal overflow at 280 pixels. The stronger paced intermediate-frame replay subsequently passed all four engine/layout cases in [browser run 48201038596](https://github.com/techrote/autoart/actions/runs/48201038596). After the four rapid divisions, twelve separately advanced frame intervals each retained positive room areas, and the final wall state met the allocation tolerance. This controlled-clock replay establishes intermediate invariants; it is not a real-time motion measurement.

A separate normal-motion Chromium desktop encounter used the actual page clock. Five inspected frames followed one grant from the resting floor through the common redistribution to settlement. The selected room grew from approximately 0.09933 through 0.11580, 0.12184 and 0.12479 to 0.12528 of the floor; surrounding walls moved coherently and the frame chain slept after settlement. The later two-centre encounter passed in Chromium at desktop 1440 × 900 and at an emulated 390 × 844 viewport with device scale factor 2 in [browser run 48206000210](https://github.com/techrote/autoart/actions/runs/48206000210). Both variants used the existing native controls and browser-dispatched pointer events, with wall motion held.

Six chosen grants first produced two large claims, the largest occupying 0.19143847 of the floor. Dividing that claim, granting its original room once more and dividing a distant edge room produced **22 rooms, nine accepted changes and two lasting new walls**. In both layouts the final smallest area was **0.01592558**, the largest **0.12171346**, and their ratio approximately **7.64**. Total area remained one; every cell was finite and nonempty; maximum allocation error was **0.00004696**. The held frame chain was asleep.

All three full-size stages were independently inspected in both layouts. The final **rooms-curated-an-unequal-house** state is the recommended gallery plate: the large diagonal division balances the two lavender territories, and the small new room at the lower edge makes the scale difference tangible. Fine terraces and every wall remain legible in the narrow composition. The encounter produced no page exceptions, console errors or network requests, and the artwork was encountered alone in its directory.

Following this review, the animation button's wording was clarified to **Let walls move / Hold walls**. The former held-state word “Release” could be mistaken for surrendering floor area. This final copy refinement changes only the initial button text and its two state labels; the model, rendering, pressed state and event handling are unchanged.

**Optional visitor invitation:** Grant a room space, then divide it. Follow the walls that move elsewhere.

## Limits

The territories implement a finite allocation fiction, not a model of housing policy. Minimum shares and the thirty-six-room capacity are explicit limits of the work. Area equality is numerical to a small tolerance. The darkest and palest roof planes may be read as convex or concave relief; neither interpretation is prescribed. Session history disappears when the file is closed or reloaded.


### Final retained labels

The final source changes the hold controls to **Hold walls / Let walls move** so that stopping motion cannot be confused with giving area back. The exact retained source was replayed in [run 48209009348](https://github.com/techrote/autoart/actions/runs/48209009348): four Chromium/Firefox desktop and mobile functional cases passed 225 checks; one actual-clock motion encounter passed 19 checks; and two curated desktop/mobile encounters passed 16 checks each. The selected gallery plate comes from this final source. These are browser witnesses, separate from the extracted-model stress investigations described above.
