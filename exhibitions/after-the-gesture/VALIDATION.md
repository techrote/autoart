# After the Gesture — verification record

This record resolves evidence against the **exact retained HTML sources**. It does not treat a successful opening, an older source, or an unrelated successful job as qualification for the delivered work.

## Retained-source coverage

- **36 functional artwork cases:** all nine independent files in Chromium and Firefox, at desktop 1440 × 900 and mobile-sized 390 × 844 viewports.
- **8 actual-clock motion encounters:** every moving work; Parallax Commons is intentionally still between gestures.
- **18 curated second encounters:** every work at desktop 1× and an emulated 390 × 844 layout at device scale factor 2.
- **3 contrary narrative readings:** an early three-word seal, six initial views kept without shifting, and a stay before departure.
- **8 generated-catalogue cases:** ordinary and portable editions in both engines and both standard layouts.
- **144 historical file identities:** every baseline Git blob remains exact.

The functional encounters include additional 280-pixel layouts, relevant native controls, changed states, hold, resize preservation, reset and exports where supplied. The catalogue also checks its intermediate 680-pixel card layout and all three cross-direction routes. Each artwork is copied into an otherwise empty directory. The portable catalogue is also qualified as a literal single file; its opened works and individual downloads preserve their exact source bytes.

| Retained work | Engine/layout cases | Functional checks | SHA-256 prefix |
|---|---:|---:|---|
| [Borrowed Rooms](works/living/borrowed_rooms.html) | 4 / 4 | 225 | ba2d918a9307a313… |
| [The Dividing Ridge](works/living/the_dividing_ridge.html) | 4 / 4 | 169 | 27b2dc8d63dd3b6e… |
| [The Unfinished Canopy](works/living/the_unfinished_canopy.html) | 4 / 4 | 197 | e696c6ad9f0a281e… |
| [The Plate Remembers](works/material/the_plate_remembers.html) | 4 / 4 | 180 | 715ce96e256aa8a9… |
| [A Country Of Sediment](works/material/a_country_of_sediment.html) | 4 / 4 | 208 | b19e0276dff524d7… |
| [The Mending Line](works/material/the_mending_line.html) | 4 / 4 | 128 | 8594a8fbe509df83… |
| [The Unsaid](works/narrative/the_unsaid.html) | 4 / 4 | 144 | 2e7ad3e77b832a4d… |
| [Parallax Commons](works/narrative/parallax_commons.html) | 4 / 4 | 120 | de41f7d363dc5e05… |
| [Rooms For Leaving](works/narrative/rooms_for_leaving.html) | 4 / 4 | 204 | 2282d322b38516bc… |

The complete hashes, individual check labels, browser versions, viewports, source records and original run references are in [qualification.json](evidence/qualification.json). The source map and catalogue identities are also in [source_manifest.json](source_manifest.json).

The aggregate matched counts are **1575 functional checks, 134 motion checks, 380 curated checks and 932 catalogue checks**. Counts describe this verification record; visual quality was judged separately in the [curatorial review](CURATORIAL_REVIEW.md).

## Evidence that changed the work

| Encounter | Finding and response |
|---|---|
| [Opening survey](https://github.com/techrote/autoart/actions/runs/48188422909) | Forty opening cases passed their limited checks. Independent image review nevertheless rejected collapsed mobile canvases. |
| [First full encounters](https://github.com/techrote/autoart/actions/runs/48189962127) | Twenty-seven cases passed and thirteen failed. Source defects included disappearing room territories and focus handling; other failures identified inadequate witnesses. |
| [Revised encounters](https://github.com/techrote/autoart/actions/runs/48192529629) | Thirty-eight of forty cases passed. Two Firefox rain-position checks used a tolerance smaller than ordinary CSS-pixel rounding; the later witness measures that rounding explicitly. |
| [First portable and temporal encounter](https://github.com/techrote/autoart/actions/runs/48196608074) | The catalogue run stopped on download handling; the separate eight-work actual-clock motion review completed. |
| [Revised material and isolated-file encounter](https://github.com/techrote/autoart/actions/runs/48201038596) | All thirty-six artwork cases, four ordinary gallery cases and four Ridge study cases passed. Four portable verification cases stopped at a missing physical review file in the QA checkout, after their artwork opens/downloads. Synchronizing the complete delivery tree fixed that packaging defect. |
| [Adopted Ridge and second encounters](https://github.com/techrote/autoart/actions/runs/48206000210) | All twelve selected normal cases, eighteen second encounters and two current-source motion encounters passed. |
| [Final Rooms wording](https://github.com/techrote/autoart/actions/runs/48209009348) | Four functional cases, two curated encounters and one actual-clock motion encounter passed for the exact final two-line label revision. |

The later [contrary readings](https://github.com/techrote/autoart/actions/runs/48221404167) passed forty-two additional case checks against the unchanged narrative sources. Their direct images and full manifest are retained under evidence/counter-readings/. Independent visual review promoted the early three-word Unsaid seal to the gallery; the earlier nine-word plate and its provenance remain alongside the contrary readings.

The selected gallery images are exact JPEG bytes from recorded encounters. [selection.json](evidence/selection.json) binds every one to its archive digest, source hash, case, snapshot and image identity. The gallery builder refuses a preview from a different artwork source.

## Preserved records and reproduction

Original encounter manifests, including adverse and incomplete records, are kept losslessly under [evidence/manifests](evidence/manifests). Their raw and compressed identities are listed in qualification.json. Selected gallery plates and the overview are retained in the exhibition. Other historical screenshots and PNG exports remain in their original Actions artifacts, whose retention period is finite.

The generated catalogue is checked after construction and before its build commit. Its actual HTML hashes identify the tested bytes. Adding this record and the compressed evidence does not change those HTML files. The final package rebuild verifies that identity.

The optional browser replay scripts are under verification/. They require Playwright 1.62.1 with Chromium and Firefox in a separate test environment. They are not runtime dependencies of any artwork. The source-only, offline works need only a browser.

The paired notes distinguish extracted source-model investigations from actual browser replays. Motion evidence consists of sampled frames with state and timing observations; it is neither continuous video nor a frame-rate benchmark. The narrow layouts use browser emulation and dispatched inputs. No claim of physical-device or universal-browser certification is made.

## Anthology boundary

The frozen baseline is commit **79f8ce21884125179d5106976edf2714322e5920**. Its 144 exact files comprise 48 artworks, 48 companion notes, 46 critique identities, the root README and AGENTS. The delivery adds only exhibitions/after-the-gesture/. No ordinary publication slot or historical filename is consumed.

Browser qualification runs on the separate QA branch. Packaging stages its generated result on a fresh isolated build branch for the parent to review and integrate. Neither operation schedules or performs a serial publication, and no exhibition workflow is included in the delivery tree.
