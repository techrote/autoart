# After the Gesture

**AUTOART — INTERACTIVE-EXHIBITION-RENAISSANCE-001**

Nine independent browser artworks in three conversations: living structures, material consequences, and language and passage. Each begins with a legible situation. Your gesture alters what another gesture can do.

A room gains space at the rest of the house’s expense. A printing plate gives away pigment it cannot give twice. A word enters a public claim and leaves a private sentence incomplete. The exhibition asks you to stay long enough to meet the consequences.

![Nine observed states from the finished artworks](evidence/exhibition-overview.jpg)

These are captured states reached through interaction with the retained sources. Every work opens afresh. The pictured arrangements are particular encounters, not presets or targets.

## Open the exhibition

Download [after-the-gesture.zip](after-the-gesture.zip), extract it, and open **index.html** in a browser. Keep its neighbouring folders together.

For a portable edition, use **[exhibition.html](exhibition.html)**. This single HTML contains the catalogue, all nine exact artwork sources, and the exhibition notes, curatorial review and second-encounter guide. Download the file and open it locally; GitHub’s source view does not execute HTML. Keep the portable catalogue open while visiting its artwork tabs. Its **Save HTML** links give you separate files that you can reopen independently.

Each artwork also runs independently when copied out of the exhibition into an otherwise empty folder. It needs no internet connection, account, server, installation, external font or neighbouring asset. A browser is its only runtime.

**Saving an HTML keeps the work for a new encounter. It does not save the current interaction state.** Choices last while the artwork remains open. Reloading or using its explicit fresh-start control begins again. The three living works also offer PNG exports of their current views. The portable edition embeds the three root documents; the complete ZIP includes the paired artwork notes and preserves the documents’ relative links.

## The works

### Living structures

| Work | Action and consequence |
|---|---|
| [Borrowed Rooms](works/living/borrowed_rooms.html) | Grant one cell more of a shared floor. Every grant moves other walls; dividing a room adds another claimant to the same finite area. |
| [The Dividing Ridge](works/living/the_dividing_ridge.html) | Cut and raise terrain. Changed heights redirect the catchments; abandoned channels remain visible as a separate archive. |
| [The Unfinished Canopy](works/living/the_unfinished_canopy.html) | Move the light or remove an outer limb. Old wood stays fixed, pruned descendants leave a faint ghost, and subsequent growth works with the opportunities that remain. |

### Material consequences

| Work | Action and consequence |
|---|---|
| [The Plate Remembers](works/material/the_plate_remembers.html) | Rub a finite three-pigment plate and lift a proof. Transfer removes pigment from the source. Four impressions form an edition whose later sheets encounter a progressively depleted source. |
| [A Country of Sediment](works/material/a_country_of_sediment.html) | Score a layered bank and bring a finite spell of rain. Water transports and settles material. The old contour and scar give the altered ground a remembered place. |
| [The Mending Line](works/material/the_mending_line.html) | Load, tear and mend a suspended sheet. Copper repairs retain displaced rest lengths and cannot break again in this model; the next load encounters a different structure. |

### Language and passage

| Work | Action and consequence |
|---|---|
| [The Unsaid](works/narrative/the_unsaid.html) | Select up to nine words from a private letter to form a public poster. Each selection becomes unavailable at its source. Seal early or use the full allowance. |
| [Parallax Commons](works/narrative/parallax_commons.html) | Adjust six bands between competing voices. Keeping a band fixes its registration; subsequent movement is redistributed among the bands still free. |
| [Rooms for Leaving](works/narrative/rooms_for_leaving.html) | Cross rooms that fold into carried history when left. Routes disappear, including routes to rooms never entered. Stay while a door remains open, or reach a forced ending. |

## Enter again

The catalogue offers one optional **Another way in** for each work, plus three short **Routes** that connect the directions. These invitations explore a consequence; they are not instructions for reproducing a screenshot.

[ENCOUNTERS.md](ENCOUNTERS.md) collects those invitations, the actual keyboard controls, and three routes that connect works across the exhibition. You can compare the common floor in Borrowed Rooms with the common registration in Parallax Commons, the finite plate with the private letter, or a pruned canopy with an itinerary that cannot retrace its doors.

There is no required order, winning state or obligation to exhaust a work. An early seal and a voluntary stay are complete decisions.

## Criticism and authorship

Exactly three specialist agents developed three works each, with independent artistic responsibility for the living, material and narrative directions. The supervising parent acted as curator, critic and integration engineer. Cross-reviews and the parent’s separate image and interaction reviews informed revision.

The [curatorial review](CURATORIAL_REVIEW.md) records a verdict and a reservation for every retained work. It explains why the early wash became a depleted monotype, why the Ridge’s troughs and regular combs were softened, why Sediment needed a legible altered bank, and why Mending needed damage that remained visible after fragments reclosed. It also distinguishes improvements to the artworks from corrections to the test witnesses.

The complete ZIP includes a companion Markdown note beside each HTML. Those paired notes describe its formal proposal, mechanisms, controls, model limits, source investigations, browser evidence and revisions. They are new exhibition notes; none replaces or impersonates an existing serial critique.

## Verification and its limits

The [verification record](VALIDATION.md) matches evidence to exact retained source hashes. It includes:

- 36 functional artwork encounters: nine works, two browser engines, desktop and mobile-sized layouts, with additional narrow layouts.
- Eight actual-clock motion encounters covering every moving work. Parallax Commons is intentionally still between gestures.
- Eighteen curated second encounters, including emulated dense mobile screens.
- Three additional narrative readings: an early seal, initial views kept without shifting, and a stay before departure.
- Eight final catalogue encounters covering the ordinary and single-file portable editions in both engines and layouts.
- Exact preservation of all 144 files in the frozen anthology baseline.

The [source manifest](source_manifest.json), [qualification record](evidence/qualification.json), [gallery selection record](evidence/selection.json) and compressed original manifests make the claims inspectable. Selected JPEGs retain their original captured bytes. Other historical screenshots remain in time-limited Actions artifacts.

These are browser replays and critical reviews, not physical-device certification or a frame-rate benchmark. Canvas geometry and image recognition still require judgment. The models have deliberate limits: an old river is a visual archive, a sediment scar belongs to a grid place, and a copper mend cannot break again within this particular model.

## Anthology boundary

This exhibition lives only under **exhibitions/after-the-gesture/** on **exhibition/interactive-renaissance-001**. Its frozen baseline is **79f8ce21884125179d5106976edf2714322e5920**.

All 48 historical artwork files, 48 companion notes, 46 critique identities, and the root README and AGENTS remain byte-for-byte unchanged. The numbered serial frontier, the existing draft publication and the publication programme are not consumed or rewritten. No exhibition workflow is included in the delivery tree.

Qualification runs on a separate QA branch. Packaging stages generated files on a fresh build branch for the parent’s inspection before integration into this isolated exhibition. No merge to main, release or Pages deployment is part of this edition.

## Rebuild

The delivered files are ready to open. Rebuilding is optional.

With Python 3 and the committed selection record and JPEGs, run:

```sh
python3 tools/build_gallery.py
python3 tools/build_gallery.py --check
python3 tools/build_exhibition.py
```

Run these from this exhibition directory. The scripts also resolve their own directory if invoked by full path. They verify the nine source and image identities, rebuild the observed-state catalogue and its portable edition, and produce a deterministic ZIP. Temporary QA output and installed test dependencies are excluded from the archive.

The optional overview renderer and browser replay scripts require Playwright 1.62.1 in a separate development environment. They are never required by an artwork. Artifact collection is a build-time provenance step, not a runtime request made by the catalogue.
