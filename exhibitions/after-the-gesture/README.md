# After the Gesture

**Nine independent HTML artworks. Three artistic directions. One exhibition about a changed future.**

A room borrows space. A print takes ink. A word leaves a letter. In each work, the visitor encounters an existing composition and changes what can happen next. The remainder is part of the work.

This is **INTERACTIVE-EXHIBITION-RENAISSANCE-001**, an independent, noncanonical exhibition alongside the AUTOART serial anthology. The source branch is [`exhibition/interactive-renaissance-001`](https://github.com/techrote/autoart/tree/exhibition/interactive-renaissance-001). The exhibition remains in critical refinement at this checkpoint.

## Enter the exhibition

Open [`exhibition.html`](exhibition.html) in a browser for the **portable exhibition**. That one HTML contains all nine works, their individual downloads and the catalogue's downloadable notes. Each work opens as its own complete document in a new tab.

Open [`index.html`](index.html) when using this complete source directory. Its ordinary links open the same independent artwork files below. A work can be copied into an otherwise empty folder and opened directly; the artwork has inline style, script and locally drawn assets.

Use **Save HTML** to keep an individual work for a new encounter. Changes last while that artwork remains open. Reloading or its fresh-start control begins again. The three living works also provide an image export of the current composition.

Every animated work can be held. Native controls and the instructions inside each work explain pointer, touch and keyboard actions. Reduced-motion preference starts the relevant works held; choices remain available as still changes. Parallax Commons is deliberately still between gestures.

## The works

| Direction | Work | An action and its consequence |
|---|---|---|
| Living systems | [Borrowed Rooms](works/living/borrowed_rooms.html) | Grant space to one room and the rest of the house shares the cost. Division introduces another claim to the same finite floor. |
| Living systems | [The Dividing Ridge](works/living/the_dividing_ridge.html) | Raise or cut the land and distant catchments change their routes. Old channels remain visible on the map. |
| Living systems | [The Unfinished Canopy](works/living/the_unfinished_canopy.html) | Move light or prune a connected limb. New growth meets old wood, missing branches and spent opportunities. |
| Material consequence | [The Plate Remembers](works/material/the_plate_remembers.html) | Rub a plate, then lift a reversed impression. Every proof consumes ink from the source that the next sheet will encounter. |
| Material consequence | [A Country of Sediment](works/material/a_country_of_sediment.html) | Score a weakness and place the rain. Weather can loosen the marked layer and build another ground from its material. |
| Material consequence | [The Mending Line](works/material/the_mending_line.html) | Pull an enamel panel until its joints open. Copper keeps the changed relationship and redirects later strain. |
| Readings and objects | [The Unsaid](works/narrative/the_unsaid.html) | Take words from a private letter to compose a public sentence. The selected order and the remaining holes become two readings. |
| Readings and objects | [Parallax Commons](works/narrative/parallax_commons.html) | Shift one band of an optical sheet while other unbound bands share the displacement. Keeping a view limits subsequent negotiation. |
| Readings and objects | [Rooms for Leaving](works/narrative/rooms_for_leaving.html) | Cross into another room and the one left behind becomes carried history. Intact rooms can become unreachable. |

Each artwork has a matching Markdown note beside it. Those notes describe its artistic priority, relation to the anthology, controls, mechanism, finite resource bounds, observed validation and limits. None is a serial predecessor critique.

## Curatorial decisions

The exhibition requires an action to do more than ornament the pointer. A local decision must have an authored consequence, the opening must be worth disturbing, and a settled remainder must still be worth looking at.

[CURATORIAL_REVIEW.md](CURATORIAL_REVIEW.md) is the parent curator's independent critical record for all nine works. It distinguishes source-model checks, actual browser encounters and image judgment. It also preserves rejected directions and adverse evidence.

The first material wash proposal was rejected as too close to the published Second Shore and became a finite-ink monotype. Later review rejected shallow mobile canvas layouts, transiently vanishing room territories, an insufficiently visible sediment response, and prose that confused a chosen stay with a forced dead end. These were revised before the corresponding works could be retained.

The catalogue's initial small illustrations are explicitly labeled gesture studies. They will be replaced by observed states once the final compositions are selected.

## Team and scope

The supervising **Astra parent** acts as curator, independent critic and integration engineer. Exactly three actual specialist agents developed three works each:

| Specialist | Direction |
|---|---|
| `/root/living` | Living mathematical environments and generative spatial structures |
| `/root/material` | Pigment, erosion, finite matter, fracture and repair |
| `/root/narrative` | Interactive narrative, kinetic type and optical objects |

This owner-requested exhibition is a separate project from the routine one-work publication cycle in the repository's root instructions. It takes no numbered slot and nominates no canonical predecessor.

## Anthology preservation

The frozen published source at intake on **8 December 2026** is commit `79f8ce21884125179d5106976edf2714322e5920`, tree `4a1419e6d9ce986d29784c997e31a8faead3e512`.

All **144 historical files** are preserved by their exact Git blobs: 48 artworks, 48 companion notes, 46 critique identities, the root README and AGENTS. The numbered frontier remains **0041 — Second Shore**. The separate Carbon Copy edition, draft PR #30, is untouched.

Source changes on the delivery branch stay under `exhibitions/after-the-gesture/`. Existing publication workers are unchanged. A separate `qa/interactive-exhibition-001` branch carries a bounded, read-only browser workflow with no schedule or publication action. That workflow is absent from the exhibition delivery branch.

## Browser evidence at this checkpoint

The files have been opened directly from disk in **Chromium 151** and **Firefox 153**, at desktop 1440 × 900 and mobile-sized 390 × 844 viewports, with additional 280-pixel layouts. These are browser viewports and emulated touch encounters, not physical-device certification.

The first survey passed its opening checks but visual review found and rejected collapsed canvas stages. The first full encounter run exposed further source and witness defects. The revised run [48192529629](https://github.com/techrote/autoart/actions/runs/48192529629), at `bfaddef477111e5abf3830c02bde363b98e3d561`, passed 38 of 40 cases. Its two remaining Firefox checks were a rain-position tolerance smaller than the actual subpixel click difference. The affected rain placement itself was correct.

The next qualification includes the corrected narrow print layout, literal one-file-directory execution, complete portable-file downloads, a comparative Ridge study, and a separate real-time review of temporal composition. No result is inferred before that encounter has run.

## Build the portable edition

The artworks themselves require only a browser. Rebuilding the catalogue package uses Python's standard library:

```sh
cd exhibitions/after-the-gesture
python3 tools/build_exhibition.py
```

The script produces `exhibition.html`, `source_manifest.json` and `after-the-gesture.zip`. It verifies the nine expected artwork sources, embeds their exact UTF-8 contents, escapes the containing JSON safely, and creates a deterministic archive. The manifest records source sizes, SHA-256 hashes and Git blob identities.

The optional `verification/` scripts require Playwright in the separate test environment. They are not runtime dependencies of the artworks or portable exhibition.
