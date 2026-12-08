# AUTOART 0041 — Second Shore

**Dominant artistic priority:** material consequence. A gesture should alter the material available to the next gesture, so that the picture can keep changing without disclosing a rehearsed final answer.

**Relationship:** oppositional to the sole complete numerical frontier, [0040 — There Is No Backstage](0040-there_is_no_backstage.html), encountered on authoritative `main` `d3f553240902f8de041f65dfd05656e3a55afec6` on 8 December 2026. The entire existing body of notes and critiques, including the excavation line and preserved sibling work, was reviewed. The separate Carbon Copy edition draft does not establish a serial slot or block the sequence. The predecessor receives its missing critique; this new work does not receive a same-run critique.

## The print

An indigo estuary cuts diagonally through warm paper. Copper and ochre lie along its margins, interrupted by pale islands, branching tidal creeks and traces of older channels. The initial sheet is a complete, still image. There is no concealed scene behind it.

Bring water across the printed shore. The gesture adds water, not colour: pigment already in the paper loosens, travels with the water, and settles at drying margins. A later stroke encounters that altered distribution. A broad blue passage can lose some of its authority, a pale bank can acquire a new edge, and a pool can carry several pigments together without replenishing their original positions. Some pigment stains the fibres, leaving a faint trace that later washes cannot entirely lift. Drying deposits the mobile colour; wetting again moves the fraction that remains releasable.

0040 begins with a substantial chromatic surface and gives opening a visible compositional consequence. That commitment to a complete initial image carries forward. Its explicit theatrical revelation, enormous explanatory title and small set of terminal states do not. Here the title is a small colophon around one changing surface. The viewer has no correct sequence to discover or collection to complete.

The geography is invented. Its branching and deposits are authored procedural marks, not a map of a real estuary. No outside image, font, artwork asset or scientific dataset is used. Reviewing the older works informed the choice to move away from repeated reveals and independently stamped effects; it does not imply that their code or imagery has been reused.

## Touch and time

- Drag with a pointer or touch to wet a passage through the print. A tap adds a small pool. Drag direction gives the newly supplied water a bounded local impulse.
- Focus the print with Tab. Arrow keys move the hand in the visible page directions, including when the sheet is turned on a portrait display. Shift makes a larger step. Space or Enter adds water; holding Space while moving with arrows draws a passage.
- **Hold / Let flow**, or **H**, pauses or resumes automatic flow. Completed gestures still make a short material step. Holding does not clear the sheet.
- **Dry the sheet**, or **D**, accelerates evaporation when running. When held, it immediately fixes the suspended pigment in place and removes the water.
- **Fresh sheet**, or **N**, returns to the exact authored initial print. It is an explicit reset, not a hidden replenishment during interaction.
- **Keep this print**, or **S**, downloads the visible print as a 1536 × 1024 PNG in the sheet's landscape orientation, without controls or hand markers. Saving does not advance the water or wait for a still response that has not yet appeared.

Shortcuts do not override editable fields, ordinary focused buttons, browser modifier shortcuts or Tab navigation. Pointer capture is released on cancellation, lost capture, focus loss and a meaningful view change. Only one primary pointer supplies water at a time.

Reduced-motion preference begins held. A completed deliberate gesture advances a small, bounded material interval and presents its new still state. There is no automatic flow unless the viewer explicitly chooses **Let flow**. A live change into reduced motion holds the image; changing the preference back does not silently undo a viewer's held state. Hidden documents stop advancing time.

## One sheet, two orientations

The material has one landscape coordinate system. The entire sheet turns clockwise on a tall viewport so that its islands, branches and margins remain present. The pointer transform and keyboard movement follow that visible orientation. Resizing does not regenerate the paper, resample the simulation or lose the altered pigment.

The exported PNG always uses the same landscape coordinates. The viewport, display pixel ratio, hand marker and focus outline therefore cannot change the underlying print being kept.

## Construction

One HTML file contains all HTML, CSS and JavaScript. It opens directly from disk. It requires no package, build, server, account, network, sibling asset, external font, analytics, storage, sound or permission prompt.

Three finite pigment fields each have fixed and mobile components. A bounded water field carries dissolved pigment across shared cell faces. Every face transfer has an equal and opposite contribution; outgoing limits prevent negative water, and receiver limits keep the sheet's water capacity bounded. Dissolution, settling and drying exchange pigment between the fixed and mobile fields instead of creating a new colour supply. The different settling rates let the three pigments answer the same water differently.

The protected stain is a subset of fixed pigment, never an extra painted layer. A small initial fraction is bound to the paper, and a fraction of later deposits becomes bound in its new position. That distinction lets the worked print retain both an old channel and a later shore without restoring the initial image. Paper porosity affects permeability, retention and binding; bounded shared-face transport prevents a numerical mesh from becoming the texture. This is an authored material model, not a calibrated fluid or watercolour simulator.

The renderer combines the three pigment concentrations over an ivory paper colour using absorptive colour mixing. A fixed fine paper grain belongs to the sheet. Water can change dilution and a restrained wet sheen, but neither effect substitutes for the persistent pigment transport underneath it.

The material grid is 480 × 320 and its working arrays have fixed sizes. The solver visits bounded active regions and the renderer converts changed tiles. One animation request chain advances bounded fixed time steps; the clock becomes idle when the sheet dries or is held. A held gesture's short calculation yields between small batches and presents only the completed still image. Display pixel ratio and canvas area are capped. Exports use a bounded one-at-a-time operation, capture a separate canvas before encoding, and retain at most one current download URL.

## Development qualification — 8 December 2026

This note accompanies a recoverable development checkpoint. Final visual and integration review is still in progress; the branch remains a draft until its exact publication files pass the final gate.

The integrated work has been opened directly through `file://` in Linux Chromium 158.0.8127.0 and Firefox 137. The initial image, altered wet/dry images and complete portrait sheet were inspected at 1440 × 900, 390 × 844, 320 × 568 and 844 × 390. The current Firefox pass also includes 280 × 480. No JavaScript page exceptions, required remote requests or document overflow were observed in those encounters.

The current Firefox pass covers actual PNG download and decode at 1536 × 1024, pointer and keyboard wetting, pixel-stable hold and reduced motion, exact export-pixel preservation through portrait resizing, retained pigment change after drying, exact restoration of the initial print, readable scrolling help, and preservation of the viewer's held state when reduced motion is switched off. The interaction layer separately passed 31 Chromium checks, including primary touch, cancellation, edge exit/re-entry, keyboard/native button dispatch, screen-relative arrows, motion preference, action-button semantics and cleanup.

The selected material engine passes numerical checks for finite/nonnegative values, water bounds and accounting, pigment conservation, deterministic reset, actual displacement, porosity-dependent flow, bounded dirty regions, and natural/accelerated/immediate drying. Separate perturbation and maximum-velocity tests check transport stability. An independent six-scenario, 90-checkpoint witness covers repeated washing, initially wet and empty paper, irregular grids and reset: water remains bitwise identical to the selected unstained transport reference, protected pigment never exceeds fixed pigment, and the largest relative pigment discrepancy is 2.71 × 10⁻⁸. The protected stain is part of the conserved inventory.

Focused browser witnesses check the boundaries between interaction and calculation. Resizing during a held response shows the last completed image and preserves the eventual canonical pixels. Saving preserves that displayed image, leaves queued work untouched, and remains consistent when drying, reset or resumed flow occurs during PNG encoding. A failed encoder restores the control for retry. These are measured development results from a shared Linux host; they do not establish physical Windows, Safari, iOS, Android or owner-hardware performance.

## Deliberate limits

The print has a fixed material resolution and a finite palette. Very long or repeated wetting can mix neighbouring colours into dense deposits; fresh paper is the deliberate way to begin again. The model supplies a plausible material fiction, not predictions about actual water, sediment, pigment chemistry or geography. Keyboard position announcements and ordinary buttons support operation, while the colour relationships remain a visual part of the work.
