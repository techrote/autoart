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

The wall relaxation uses actual cell boundary lengths and distances between sites to scale area-error updates. This matters after division: closely spaced new sites have a much larger area response to a change in weight. The earlier unscaled update was replaced during the exhibition's independent review.

Each division computes current geometry synchronously, even when no animation frame has elapsed since the previous action. Both new sites are placed within the original cell's inradius, the former power value at the split centre is retained, and both new polygons are computed before the action returns. Degenerate or very small rooms decline division with an explanation.

There are at most thirty-six rooms. The diagram, allotments and identities survive viewport changes. The visible proportions stretch with the available surface; the topological history does not reset. There is one animation-frame chain, which sleeps when the walls settle, while held or when the document is hidden. No history list, network connection or storage is required.

## Interaction

- Select **Grant space**, then click a room to give it a larger share.
- Select **Divide**, then click a sufficiently large room to split its share.
- Focus the house with Tab. Arrow keys select a spatial neighbour; Enter performs the chosen action. Keys 1 and 2 select Grant and Divide.
- **Hold**, or Space while the house has focus, stops automatic wall movement.
- While held, a deliberate action produces a new still equilibrium. Reduced motion begins in this mode.
- **New house** restores the original twenty rooms.
- **Keep image** saves a 1500 × 1150 PNG without selection outlines or controls.

Only unmodified primary pointer actions are accepted. Native buttons retain their ordinary keyboard behavior. No action is bound globally to browser shortcuts.

## Validation record

The exact inline JavaScript compiled in the code-mode V8 runtime. The pure model extracted from the same HTML executed there.

Executed model witnesses include the original twenty-room configuration, repeated grants to the 28.5% limit, sixteen divisions to the thirty-six-room limit, four consecutive divisions of the newly selected daughter **without any intervening relaxation**, and a 150-operation grant/division storm without animation frames. After relaxation, all rooms remained nonempty and finite; total geometric area and desired area remained one within floating-point precision; the largest target-area error was below 0.00005.

An independent parent review found the rapid-input defect in the first checkpoint. Its failure is retained in the curatorial engineering record; the causal repair above was then retested against that exact sequence and additional crowded cases.

At this note checkpoint, direct browser rendering, screenshots, pointer/native-key dispatch, PNG decoding and display performance remain to be qualified. The model and syntax witnesses do not establish those paths. This section will be updated only after the actual exhibition browser review.

## Limits

The territories implement a finite allocation fiction, not a model of housing policy. Minimum shares and the thirty-six-room capacity are explicit limits of the work. Area equality is numerical to a small tolerance. The darkest and palest roof planes may be read as convex or concave relief; neither interpretation is prescribed. Session history disappears when the file is closed or reloaded.
