# The Word Will Not Stay — Carbon Copy

**Noncanonical second edition of:** [AUTOART 0025 — The Word Will Not Stay](../../0025-the_word_will_not_stay.html)  
**Canonical source:** `main` commit `fa6aafed5cb3db3d9397f0ad1c7beb957b64cf3b`, original HTML Git blob `5fdbea52b411bc2894a402bcf1a56c962dcb3eef`  
**Edition:** `editions/0025-the_word_will_not_stay/edition-01.html` — not a numbered publication slot, sibling variant, replacement, or continuation of the serial frontier.

## The editorial intervention

The original's best object is the empty type socket: after a letter drops, the name of its absence remains upstairs. The original critic found three specific weaknesses: the receiving bed is disproportionately shallow and almost passive; five equal releases repeat the same event without changing the piece's structure; the explanatory title/subtitle compete with the machine for the same territory. The first edition already has excellent restraint and an unmistakable material metaphor; it does not need particles, sound, realistic dynamics, or extra controls.

**Carbon Copy** makes the receiving surface the second actor. Letters remain individually releasable metal slugs, and their vacated shapes stay fixed above. A lower cream proof gathers their *impressions in the order the viewer actually released them*. Releasing `5,1,4,2,3` changes `STILL` into `LSLTI`. Both are physical truths about the same five objects: the locked-up original order, and the order of their departures. A visible pressure rail, slowly acquired copper ink, open sockets, and sequential proof marks make the lower register more important as the upper register empties. The work is less a toy about falling letters than a printing demonstration in which composition is a consequence of the viewer's decision.

The scene now gives the title a dedicated strip above the mechanism; the main picture is still one large dark, engraved industrial plate. The pale proof is deliberately quiet before contact rather than an eye-catching new panel from the start. The second edition preserves the original word, palette family, once-only intervention, replayability, pause, local-file simplicity, and unscored experience. Nothing ever creates a correct answer.

## Encounter

Click/tap a **still-suspended slug** to release it. Tab reaches the press itself, with a visible focus outline and keyboard instructions in its accessible name, followed by the three buttons. The number keys **1–5** release that specific slug. **Left/Right** select, **Enter** releases the selection, **Space** holds/resumes time, and **R** restores both the forme and the proof. The visible **Release / Hold / Restore** buttons provide pointer and keyboard alternatives. Releasing an already released slug does nothing. The live announcement names selected and released letters, the forming proof, and reset/pause states. A reduced-motion setting starts the apparatus held and provides an explicit Resume button.

The proof develops after each impact, never at a distance or by a random mechanism. The distinct desktop and narrow layouts preserve the five letters, all suspended sockets, and the lower proof: one row at desktop, `ST / ILL` at narrow widths. The proof is a deliberate second reading rather than a label or a score. The five possible timestamps and the five-entry impression order are the complete mutable artwork history; there are no unbounded particle or DOM populations.

## Comparison, self-critique and evidence

The preceding work offers a stronger single frozen word and slightly more dramatic giant metal letters; the new work deliberately spends some of that monumental scale to give the receiving sheet a material and typographic identity. Unlike the predecessor, the lower region changes *meaning* with release order, and the upper region becomes quieter after each removal. The original critic's title-overlap concern is addressed by a header separate from the moving forme. It is not a general-purpose typesetting tool. Its letter contours vary with installed Georgia or fallback fonts, as in the original. On narrow screens, slugs converge into a dense overlapping pile as they land: that density is acceptable as a print-shop accumulation, but the precise shapes can become hard to isolate after all five releases. The tiny machine labels become less legible on small mobile viewports; the main actions and print remain readable.

I inspected the exact canonical original HTML and its written critique, but **did not successfully run the original in a fresh browser session**. Comparative claims about the original's appearance are therefore based on its source, note and the successor's clearly attributed earlier screenshot observations, not on a fresh side-by-side screenshot. I visually inspected actual locally rendered screenshots of this revised edition at 1440×900 and 390×844, in the opening, first-impact and completed five-impact states. A local Chromium browser allowed `set_content` of the *unmodified complete HTML* but denied direct `file://` navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`; the packaged local-file URL remains a real-world acceptance gate.

## Validation (2026-11-11)

- Exact inline script: `node --check` — **pass**.
- Actual Chromium rendering of full document content at **1440×900** and **390×844** — **pass**. Opening, first release and completion visually inspected; no page errors or external network requests in these runs.
- Number keys `5, 1, 4, 2, 3` — **pass**: exactly five recorded impressions, second reading `LSLTI`. Repeating `5` did not duplicate the impression.
- **Space** — **pass**: held canvas screenshots remained byte-identical over a subsequent delay on desktop and mobile.
- **R** and visible Restore button — **pass**: count, proof and suspended arrangement restored. Left/Right + Enter, pointer hit-testing, visible Release and Hold buttons (including focused-button Enter), and preservation of release order during a desktop-to-mobile resize also passed.
- `prefers-reduced-motion: reduce` — **pass**: opens held; Release can be selected while held; Resume returns animation to motion.
- Static examination: one inline HTML/CSS/JS file, fixed five entries, one capped animation clock, no remote URLs, dynamic dependencies, required server, build system, audio, storage or telemetry.
- Not established: direct `file://` navigation (managed browser denied), comparative original render during this run, independent physical Firefox/Windows visual acceptance, or owner aesthetic approval.

The edition is intentionally **Draft / DO NOT MERGE** until the owner confirms that separate noncanonical `editions/` material is an acceptable addition alongside the immutable serial anthology and the local-file browser gate is checked. The original top-level `.html`, `.md`, critiques and README/AGENTS are untouched.

## Follow-up correction and qualification — 8 December 2026

The exact preceding edition, HTML blob `ca06bf2159da661caf40a17c961cd674f3590e85` at PR head `b2349b1bca926aabde3a51078cedbca5c1d8f1ae`, was independently opened through a real `file://` URL in Linux Chromium **158.0.8127.0**. The canonical original, HTML blob `5fdbea52b411bc2894a402bcf1a56c962dcb3eef`, was also freshly opened and its initial and first-release states inspected. The earlier inability to execute these local-file/comparative paths no longer applies to this runtime.

This encounter found two small layout defects in the unmerged edition: the final proof caption collided with the permanent paper caption on narrow screens, and the proof header crowded its first sequence number. At 320 pixels wide, the inline footer readout also clipped the last letters of the second reading. The correction gives the completed proof a single caption, lifts the proof header clear of the number row, and places the mobile footer reading on its own line. The release order, machine geometry, paint, controls and finite state are unchanged.

The corrected exact HTML blob **`6a66e2581643c9cad918f023d2d2c0fe8e179014`** passed Node **24.22.3** inline-script parsing and **78 direct-file browser checks** across 1440×900 desktop, 390×844 portrait, 320×568 narrow, and 390×844 reduced-motion contexts. These covered opening state, chosen release sequence `5,1,4,2,3` → `LSLTI`, prevention of duplicate impressions, pixel-identical pause, R and visible Restore, arrow/Enter selection, native keyboard activation of all three buttons, pointer slug selection, proof preservation through resize, and a live change to reduced-motion preference. The footer reading fits at every tested size. Opening and completed screenshots were visually inspected at desktop and both narrow sizes; the two paper captions no longer collide. No JavaScript page exceptions or HTTP(S) requests occurred.

These are actual Linux Chromium results, including direct local-file navigation. Physical Windows/Firefox evaluation and the separate owner decision to adopt the noncanonical `editions/` convention remain unestablished. **Draft / DO NOT MERGE remains in force.** No historical numbered artwork, companion note, critique, README or AGENTS file is changed by this follow-up.

## Input and idle-work refinement — 8 December 2026

A subsequent source and browser encounter found that a secondary mouse click released a slug, a repeated global Space event toggled time, and the held apparatus still requested about 60 animation callbacks per second. The unmerged edition now accepts only an unmodified primary pointer for a release, ignores repeated global action keys while preserving arrow-key selection, and gives the press a focusable application region for keyboard operation. Ordinary focused buttons retain their native activation behavior.

The animation request chain now sleeps while held and after the final impact settles. Selection, release, reset and resize request the required redraw; resumed motion restarts one chain. Visibility loss and pagehide cancel the pending request and reset the elapsed-time baseline. These changes preserve the five slugs, release order, proof, palette, geometry and movement curves.

The exact revised HTML blob **`1aae9e3b52b622155905cae96eda6bba1ff3f811`** passes the same **78 direct-file checks in Chromium 158.0.8127.0 and 78 in Firefox 137**, each on Linux, including desktop, 390-pixel portrait, 320-pixel narrow and reduced-motion views. Opening and completed screenshots were inspected. The canonical original was also opened directly in Firefox for a fresh comparison. No page exceptions or HTTP(S) requests occurred.

A separate **20-check Chromium witness** covers the new guards, actual primary/secondary touch contacts, Tab and the accessibility tree, held and completed idle states, resumption, resize, and one outstanding animation request maximum. Its pagehide/pageshow checks exercise those handlers with dispatched events; they do not establish a real back-forward-cache restore. Nine controlled animation states have exactly the same raw canvas pixels as the preceding corrected edition, demonstrating that the scheduling change preserves the pictured work. Syntax checking also passes.

The direct-file path is now qualified in both tested Linux browser engines. Physical Windows, Safari/iOS and owner-device evaluation remain unestablished. The owner decision about adding noncanonical `editions/` material is still required: **Draft / DO NOT MERGE remains in force.**
