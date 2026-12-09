# The Unsaid

**After the Gesture — noncanonical exhibition, narrative direction.**  
**Dominant artistic priority:** the cost of making a public statement.  
**Relationship:** an independent work informed by AUTOART's concern with retained consequences. It occupies no numbered publication slot.

## The letter and the poster

A small private letter occupies one side of the work. A vermilion public sheet occupies the other. They share a finite stock of words.

The letter reads:

> We kept the door open  
> until the street came in.  
> You called it a home.  
> I called it a place  
> where someone could leave  
> and still be expected.

This text was written for the work. Its twenty-eight word objects include distinct copies of repeated words. Carrying a word into the public sheet removes that particular word from the letter, leaving a dark punched space and a faint impression of what was there. The public text keeps the viewer's chosen order. It does not restore the letter's grammar or supply a better sentence.

The result can be tender, officious, uncertain or accusatory using the same small vocabulary: “You could still be expected,” “We kept someone,” “the street called it a home.” Each choice also leaves another reading in the letter. The two texts cannot both remain whole. A public sentence of up to nine words can be set in type; setting it prevents further extraction during that session.

The typography changes register during the transfer. The private words are ordinary serif prose; the public words become large uppercase display type. Their movement is a brief carrying action rather than continuous kinetic decoration. A quiet source sentence can acquire the force of a poster without gaining any new language.

## Actual ancestry

The late anthology's notes and critiques, including 0029–0041 and the excavation line, informed the decision to make later gestures encounter an already altered structure. The critique of 0040 was particularly useful as a warning against a conspicuous title that explains an already announced reversal.

The original source of 0025, *The Word Will Not Stay*, was inspected. It lets letterpress blocks depart from an existing word. The Unsaid instead transfers whole word objects between two legible texts and retains their chosen order; its private remainder is as consequential as the receiving field. No HTML, drawing code, image or typography asset from 0025 was reused. This is not an edition of that work, and it does not alter the separate Carbon Copy draft or any historical critique.

## Encounter

- Click or tap an available word to carry it. A taken word cannot be taken twice.
- Tab reaches ordinary native word buttons. Enter or Space activates one; arrow keys move among remaining words when a word has focus. Repeated activation keydowns are guarded to prevent a held Enter from harvesting successive words.
- **Seal this reading**, or **S**, sets a sentence before the nine-word limit. The ninth word sets it automatically.
- **Hold movement**, or **H**, pauses travel. A new extraction while held is placed immediately. Resuming lets a suspended flight finish. Resizing, sealing or starting anew settles or removes temporary flights so chosen words cannot remain invisibly stranded.
- **Fresh letter**, or **N**, restores the complete letter and empties the poster.

A new reduced-motion session starts held. The viewer can explicitly allow travel. A live change into reduced motion holds and settles outstanding flights. Hidden documents suspend their one animation clock.

The changes persist only in the currently open document. Fresh letter or reloading starts a separate reading. Nothing is saved to browser storage, and there is no hidden retention or transmission of a chosen sentence.

## One possible second encounter

> Make a public claim that leaves room for departure. Notice what the private letter gives up to say it.

“We kept a place where someone could still leave” is one possible nine-word reading. Taking the “a” from “I called it a place” preserves “You called it a home.” The public statement then favours the possibility of departure while the private letter still names a home. The whole line “where someone could leave” becomes a row of dark impressions. Its absence gives the public sentence a visible cost.

This is an invitation to a second reading, not a target sentence or a condition for completing the work. The four-word intermediate, “We kept a place,” is also a possible stopping point.

## Form and resource bounds

The HTML is the entire artwork: native HTML text, inline CSS and JavaScript, system fonts, and no outside resources. It opens independently as a local file, without a server, build or package installation.

The letter contains exactly twenty-eight word buttons. At most nine public tokens and nine finite travelling spans can exist; completed travel spans are removed. The clock runs only while a word is travelling, and at most one frame is pending. Native prose remains accessible alongside a polite announcement of the public reading. The poster may grow vertically to accommodate a long chosen sequence instead of clipping it.

This is a constrained writing instrument, not a grammar engine. It does not guarantee a grammatical or artistically successful sentence. The nine-word measure is a compositional limit, not a claim about any physical printing press. Native font availability can alter line widths and letter shapes. The intentional blankness of the public sheet at entry is held against the already complete private letter.

## Validation record

The exact inline script parses in V8. An exact-source logic witness with small DOM and Canvas stubs exercises chosen-order preservation, duplicate rejection, the nine-word boundary, explicit sealing, reset, held and resumed finite travel, resize settlement, reduced-motion transitions, modified pointer guards, visibility and page lifecycle handlers. A further focus witness models the browser immediately blurring a disabled word button; the corrected source preserves focus on the next available word.

The parent curator's actual direct-file survey opened this work in Chromium and Firefox at desktop and mobile sizes, with an additional 280-pixel layout. No HTTP or HTTPS requests, page exceptions or console errors were reported. Both the specialist and curator inspected actual rendered images. The private-letter/public-poster relationship survived the first acted composition; the curator retained the work on the strength of “YOU COULD STILL BE EXPECTED” and the corresponding absences in the letter. The narrow opening revealed excessive distance between source and response, so short-portrait spacing and the poster's empty height were reduced. Long chosen words are allowed to grow the poster vertically.

The first full browser replay, [run 48189962127](https://github.com/techrote/autoart/actions/runs/48189962127), found one source defect and one separate witness error. In Chromium, disabling a just-taken word moved focus before the source checked it. The source now captures the focused state before disabling, then focuses the next available word; the replay keeps its actual Arrow/Space order assertion. In Firefox mobile, the supposed resize requested the already-current 390 × 844 viewport, so no resize event should have settled the paused flight. The witness now requires a genuine size change and waits for layout completion. This was not fixed by weakening the word-visibility assertion.

The [revised direct-file replay, run 48192529629](https://github.com/techrote/autoart/actions/runs/48192529629), at qualification commit `bfaddef477111e5abf3830c02bde363b98e3d561`, passed all four Chromium/Firefox desktop/mobile encounters, with **35 checks per encounter**. It verified the keyboard successor after extraction, actual Arrow/Space choice order, all nine long words and holes, voluntary and automatic sealing, native reset, pause/resume, a genuine resize of a suspended flight, reduced motion and no horizontal overflow. There were no page exceptions, console errors or HTTP/HTTPS requests. The qualified HTML blob is `3fa0d4c132f04f781acbe331b24adfb83c534836`.

The specialist independently inspected the corrected 280-pixel five-word and nine-long-word images. The first public words now appear within the short portrait viewport beneath the entire private letter; the longer composition continues vertically, and the seal remains below its words. No physical Windows, Safari or screen-reader encounter is claimed. Actual headless browser evidence remains distinct from the stub-based state witness.

The real-time review at qualification commit `efbc2ed29095348ea4b5857220bf93219defbafd` used normal-motion desktop Chromium and actual elapsed time. Before and arrival images bracketed three captures wholly inside the transfer. The specialist inspected all five: the source hole stays fixed while “YOU” travels across the paper, changes scale and arrives on the public sheet. Its cream letters remain legible through their red shadow. The finite flight settles without a duplicate or residual span. These images establish the sampled transition's causal composition; they are not a frame-rate or input-latency benchmark.

The [curated second encounter, run 48206000210](https://github.com/techrote/autoart/actions/runs/48206000210), at qualification commit `360fc18333bd0b0eb103b35bd5f15ccbb80be8f0`, used actual native word activations to compose the nine-word reading above. It passed **18 checks at each of two Chromium layouts**: 1440 × 900 at pixel density 1, and an emulated 390 × 844 touchscreen layout at pixel density 2. It verified exact object order, nine corresponding holes, automatic sealing and the intact “You called it a home” line. No page exceptions, console errors or remote requests were reported.

The specialist inspected the actual desktop intermediate and final, and the complete dense mobile final. The full statement and its private absences remain legible together on desktop; mobile separates the fields vertically without clipping the growing poster or its seal. The nine-word final is recommended as a gallery plate because the nearly emptied middle of the private letter makes the cost of the public claim particularly clear. This additional encounter uses emulation and native browser inputs, not a physical-device touch test. The HTML remained unchanged.

The parent curator owns the independent exhibition review and any resulting revisions. This companion note is not a canonical AUTOART critique.


## Final curatorial selection

The later [contrary-reading encounter, run 48221404167](https://github.com/techrote/autoart/actions/runs/48221404167), selected source indices [0,27,10] and explicitly sealed **WE EXPECTED YOU** at three words. This actual offline, isolated-file Chromium encounter passed eleven case checks, with no exceptions, console errors or HTTP(S) requests. The three public tokens, three private impressions, twenty-five unextracted words, explicit seal and absent flights matched the recorded state. The HTML source remained unchanged.

After independent image review, the parent, material specialist and narrative specialist preferred this early seal for the gallery. Its two-line address and red space read as deliberately complete; the three dispersed source holes preserve the visible exchange. This replaces the earlier gallery recommendation above. The nine-word plate remains a documented alternate, with its [capture](../../evidence/counter-readings/unsaid-a-place-to-leave-reference.jpg) and [provenance](../../evidence/counter-readings/unsaid-a-place-to-leave-reference.json) preserved. The final optional invitation is: **Read what remains before taking the next word. Seal the reading when it has said enough.**
