'use strict';

// Actual browser inputs only. The runner supplies an already loaded file,
// Playwright page, assertion sink and source-bound screenshots.
const inspect = page => page.evaluate(() => window.__artwork.inspect());
async function canvasBox(page) {
  const box = await page.locator('#work').boundingBox();
  if (!box) throw new Error('Artwork canvas has no browser box.');
  return box;
}
function close(a, b, tolerance = 1e-7) { return Math.abs(a - b) <= tolerance; }
function vectors(a, b, tolerance = 1e-7) {
  return a.length === b.length && a.every((x, i) => close(x, b[i], tolerance));
}
async function stableCanvas(page, check, label) {
  const a = await page.locator('#work').screenshot();
  await page.waitForTimeout(170);
  const b = await page.locator('#work').screenshot();
  check(a.equals(b), label);
}
async function nativeHelp(page, check, label) {
  const summary = page.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  check(await page.locator('details').getAttribute('open') !== null, label + ': native help opens with Enter');
  await page.keyboard.press('Space');
  check(await page.locator('details').getAttribute('open') === null, label + ': native help closes with Space');
}
async function resizeThereAndBack(page, read, verify) {
  const previous = page.viewportSize();
  const before = await read();
  await page.setViewportSize(previous.width > 700 ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  await page.waitForTimeout(80);
  const after = await read();
  verify(before, after);
  await page.setViewportSize(previous);
  await page.waitForTimeout(80);
}
function plateConservation(s, check, label) {
  check(s.finite, label + ': finite nonnegative ink');
  check(s.remaining.every((v, i) => Math.abs(v + s.transferred[i] - s.initialMass[i]) < .01),
    label + ': source plus proofs conserves each pigment',
    { initial: s.initialMass, source: s.remaining, proofs: s.transferred });
  check(s.proofs <= 4 && s.pendingFrames <= 1, label + ': bounded proof and frame inventory');
}
function soilConservation(s, check, label) {
  check(s.finite, label + ': finite nonnegative mineral state');
  check(Math.abs(s.massError) < .0001, label + ': solid plus suspended mineral conserved',
    { initial: s.initialMass, solid: s.solidMass, suspended: s.suspendedMass, error: s.massError });
  check(s.pendingFrames <= 1, label + ': one animation frame at most');
}

module.exports = [
  {
    file: 'works/material/the_plate_remembers.html',
    async exercise({ page, check, snapshot }) {
      await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().plateBox.w > 1);
      const first = await inspect(page);
      check(first.proofs === 0 && first.finite, 'monotype starts with an inked source and no proofs');
      const openingBounds = await canvasBox(page);
      check(first.plateBox.w >= Math.min(180, openingBounds.width * .65), 'opening plate remains a usable material surface at this viewport',
        { canvas: openingBounds, plate: first.plateBox });
      check(first.proofBox.y >= first.plateBox.y + first.plateBox.h + 15 || first.proofBox.x >= first.plateBox.x + first.plateBox.w + 15,
        'source and receiving paper have distinct nonoverlapping display space');
      await nativeHelp(page, check, 'monotype');
      if (!first.paused) await page.locator('#hold').click();
      await snapshot('plate-opening');

      await page.locator('#work').focus();
      const beforeKey = await inspect(page);
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      const keyed = await inspect(page);
      check(keyed.pressureTotal > beforeKey.pressureTotal, 'keyboard hand applies real pressure');
      check(vectors(keyed.remaining, beforeKey.remaining), 'pressure itself invents and transfers no pigment');

      const bounds = await canvasBox(page), p = keyed.plateBox;
      const xy = (x, y) => ({ x: bounds.x + p.x + p.w * x, y: bounds.y + p.y + p.h * y });
      let a = xy(.18, .62), b = xy(.73, .35);
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(b.x, b.y, { steps: 24 });
      await page.mouse.up();
      const rubbed = await inspect(page);
      check(rubbed.pressureTotal > keyed.pressureTotal, 'pointer rubbing changes the pressure field');
      check(rubbed.proofs === 0, 'rubbing does not silently make a proof');

      await page.locator('#lift').focus();
      await page.keyboard.press('Space');
      await page.waitForFunction(() => window.__artwork.inspect().proofs === 1);
      let s = await inspect(page);
      check(s.peel === 1, 'held lift makes a complete still impression');
      check(s.remaining.some((v, i) => v < first.remaining[i]), 'the first proof depletes the source');
      plateConservation(s, check, 'first impression');
      await snapshot('plate-first-impression');

      // Exercise real timed lift, then stop and resume its visible reveal.
      await page.locator('#hold').focus();
      await page.keyboard.press('Space');
      check(!(await inspect(page)).paused, 'focused Hold button keeps native Space activation');
      await page.locator('#lift').click();
      await page.waitForFunction(() => window.__artwork.inspect().proofs === 2);
      await page.waitForTimeout(110);
      await page.locator('#hold').click();
      s = await inspect(page);
      check(s.paused, 'paper reveal can be held');
      const revealAtHold = s.peel;
      await page.waitForTimeout(180);
      check((await inspect(page)).peel === revealAtHold, 'held paper reveal does not advance');
      await stableCanvas(page, check, 'held monotype pixels stay identical');
      await page.locator('#hold').click();
      await page.waitForFunction(() => window.__artwork.inspect().peel === 1, null, { timeout: 5000 });
      await page.locator('#hold').click();

      await page.locator('#work').focus();
      await page.keyboard.press('1');
      check((await inspect(page)).viewProof === 0, 'keyboard can inspect an earlier retained proof');
      await page.keyboard.press('3');
      check((await inspect(page)).viewProof === 0, 'an unmade proof cannot be selected');
      await page.keyboard.press('L');
      await page.locator('#lift').focus();
      await page.keyboard.press('Enter');
      s = await inspect(page);
      check(s.proofs === 4, 'four deliberate lifts make exactly four proofs');
      check(await page.locator('#lift').isDisabled(), 'the fifth sheet is unavailable');
      await page.locator('#work').focus();
      await page.keyboard.press('L');
      check((await inspect(page)).proofs === 4, 'keyboard cannot bypass the edition limit');
      plateConservation(await inspect(page), check, 'complete edition');
      const completed = await inspect(page), thumb = completed.shelfBoxes[0], shelfBounds = await canvasBox(page);
      await page.mouse.click(shelfBounds.x + thumb.x + thumb.w / 2, shelfBounds.y + thumb.y + thumb.h / 2);
      check((await inspect(page)).viewProof === 0, 'pointer inspection retrieves the retained first proof');
      await page.locator('#work').focus();
      await page.keyboard.press('4');

      await resizeThereAndBack(page, () => inspect(page), (before, after) => {
        check(before.proofs === after.proofs && before.viewProof === after.viewProof, 'resize preserves the edition and viewed proof');
        check(vectors(before.remaining, after.remaining, 0) && vectors(before.transferred, after.transferred, 0), 'resize preserves exact material inventories');
      });
      await snapshot('plate-four-retained-proofs');

      await page.locator('#fresh').focus();
      await page.keyboard.press('Enter');
      s = await inspect(page);
      check(s.proofs === 0 && s.viewProof === -1, 'native New plate activation starts a new edition');
      check(vectors(s.remaining, first.remaining, 0), 'New plate restores the exact seeded source');
      check(s.pressureTotal === first.pressureTotal, 'New plate clears the old pressure');
      plateConservation(s, check, 'new edition');
      const originalViewport = page.viewportSize();
      await page.setViewportSize({ width: 280, height: 740 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(80);
      const narrow = await inspect(page);
      check(narrow.plateBox.y >= 28, 'small-screen source label has space above the metal frame');
      check(narrow.proofBox.y - narrow.plateBox.y - narrow.plateBox.h >= 34,
        'small-screen paper label does not overlap the source frame');
      check(narrow.shelfBoxes[0].y - narrow.proofBox.y - narrow.proofBox.h >= 25,
        'small-screen archive remains separate from the receiving paper');
      await snapshot('plate-narrow-opening');
      await page.setViewportSize(originalViewport);
      await page.waitForTimeout(80);
    }
  },
  {
    file: 'works/material/a_country_of_sediment.html',
    async exercise({ page, check, snapshot }) {
      await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().box.w > 1);
      let opening = await inspect(page);
      const originalSurface = opening.surface.slice();
      if (!opening.paused) await page.locator('#hold').click();
      check(opening.storms === 0 && opening.scored === 0, 'section starts before rain or scoring');
      soilConservation(opening, check, 'opening section');
      await nativeHelp(page, check, 'sediment');
      await snapshot('sediment-opening');

      // A first keyboard gesture begins in rock beneath the default rain.
      await page.locator('#work').focus();
      await page.keyboard.press('Enter');
      const firstScore = await inspect(page);
      check(firstScore.scored >= 15 && firstScore.hand.x === firstScore.rainX,
        'the first keyboard score reaches material beneath the rain without prior pointer input');
      await page.locator('#fresh').click();
      opening = await inspect(page);
      check(opening.scored === 0 && opening.ticks === 0, 'fresh section restores the unscored keyboard starting point');

      // Counterfactual: the same authored section receives an unscored storm first.
      await page.locator('#rain').focus();
      await page.keyboard.press('Space');
      await page.waitForFunction(() => window.__artwork.inspect().storms === 1 && window.__artwork.inspect().storm === 0);
      const unscored = await inspect(page);
      check(unscored.erodedMass > 0 && unscored.ticks >= 480, 'a held storm executes an actual material process');
      soilConservation(unscored, check, 'unscored storm');

      await page.locator('#fresh').focus();
      await page.keyboard.press('Enter');
      opening = await inspect(page);
      check(vectors(opening.surface, originalSurface, 0), 'new section restores the exact original surface before scoring');

      const bounds = await canvasBox(page), box = opening.box, cols = opening.grid[0], rows = opening.grid[1];
      const path = Array.from({ length: 30 }, (_, k) => {
        const x = .12 + k / 29 * .32;
        const column = Math.round(x * (cols - 1));
        const y = 1 - opening.surface[column] / rows + .008;
        return { x: bounds.x + box.x + x * box.w, y: bounds.y + box.y + y * box.h };
      });
      await page.mouse.move(path[0].x, path[0].y);
      await page.mouse.down();
      for (const p of path.slice(1)) await page.mouse.move(p.x, p.y);
      await page.mouse.up();
      const scored = await inspect(page);
      check(scored.scored > 100, 'the pointer leaves a substantial persistent material score');
      check(scored.ticks === 0, 'scoring does not silently advance weather');
      check(close(scored.solidMass, opening.solidMass, .0001), 'scoring weakens rock without deleting it');

      await page.locator('#work').focus();
      const handBefore = (await inspect(page)).hand;
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      check((await inspect(page)).hand.y > handBefore.y, 'keyboard tool moves in the visible downward direction');
      check((await inspect(page)).scoreCount > scored.scoreCount, 'keyboard scoring is authored input');

      await page.locator('#rain').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => window.__artwork.inspect().storms === 1 && window.__artwork.inspect().storm === 0);
      let s = await inspect(page);
      soilConservation(s, check, 'scored storm');
      check(s.erodedMass > unscored.erodedMass, 'a scored section produces a different erosion history',
        { unscored: unscored.erodedMass, scored: s.erodedMass });
      check(s.surface.some((h, i) => Math.abs(h - unscored.surface[i]) > 2), 'a wet scored cap changes geography by a visible material depth',
        { minDifference: Math.min(...s.surface.map((h, i) => h - unscored.surface[i])), maxDifference: Math.max(...s.surface.map((h, i) => h - unscored.surface[i])) });
      check(s.surface.some((h, i) => h < opening.surface[i] - .01), 'weather removes exposed material');
      check(s.surface.some((h, i) => h > opening.surface[i] + .01), 'the removed material creates a deposit elsewhere');
      await snapshot('sediment-scored-aftermath');

      // Move rain by actual sky input, then use both keyboard placements.
      const currentBox = await canvasBox(page), geom = s.box;
      await page.mouse.click(currentBox.x + geom.x + geom.w * .65, currentBox.y + geom.y + geom.h * .07);
      const movedRain = (await inspect(page)).rainX;
      check(Math.abs(movedRain - .65) < .01, 'sky input relocates rain');
      await page.locator('#work').focus();
      await page.keyboard.press('[');
      check((await inspect(page)).rainX < movedRain, 'left bracket moves rain left');
      await page.keyboard.press(']');
      check(close((await inspect(page)).rainX, movedRain), 'right bracket returns the rain placement');
      // The later critical image asks what continued weather does to the scored shoulder.
      await page.mouse.click(currentBox.x + geom.x + geom.w * opening.rainX, currentBox.y + geom.y + geom.h * .07);
      const returnedRain = (await inspect(page)).rainX;
      const returnPixelError = Math.abs(returnedRain - opening.rainX) * geom.w;
      check(returnPixelError <= 1.1, 'rain returns to the previously weakened shoulder within one CSS-pixel input precision',
        { requested: opening.rainX, actual: returnedRain, cssPixelError: returnPixelError });
      await page.locator('#work').focus();
      await page.keyboard.press('R');
      await page.keyboard.press('R');
      s = await inspect(page);
      check(s.storms === 3, 'subsequent held storms inherit and preserve the earlier section');
      soilConservation(s, check, 'later weather');

      await resizeThereAndBack(page, () => inspect(page), (before, after) => {
        check(vectors(before.surface, after.surface, 0), 'resize does not rebuild the altered landscape');
        check(before.waterMass === after.waterMass && before.solidMass === after.solidMass && before.scored === after.scored,
          'resize preserves water, minerals and old scores');
      });
      await snapshot('sediment-later-country');
      await stableCanvas(page, check, 'held section pixels stay identical');

      // Verify actual animated time is distinct from held stepping.
      await page.locator('#hold').focus();
      await page.keyboard.press('Space');
      check(!(await inspect(page)).paused, 'focused weather Hold button uses native Space');
      await page.locator('#work').focus();
      const oldTicks = (await inspect(page)).ticks;
      await page.keyboard.press('R');
      await page.waitForFunction(t => window.__artwork.inspect().ticks > t, oldTicks, { timeout: 6000 });
      await page.locator('#hold').click();
      const heldTicks = (await inspect(page)).ticks;
      await page.waitForTimeout(170);
      check((await inspect(page)).ticks === heldTicks, 'held live storm stops model time');

      await page.locator('#fresh').focus();
      await page.keyboard.press('Enter');
      s = await inspect(page);
      check(s.storms === 0 && s.scored === 0 && s.erodedMass === 0 && s.ticks === 0, 'New section clears the material history explicitly');
      check(vectors(s.surface, opening.surface, 0), 'New section restores exact original heights');
      soilConservation(s, check, 'new section');
      const previousViewport = page.viewportSize();
      await page.setViewportSize({ width: 280, height: 740 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(80);
      const stormButton = await page.locator('#rain').boundingBox();
      check(stormButton && stormButton.y >= 0 && stormButton.y + stormButton.height <= 740,
        'the opening storm button remains visible at 280 pixels with the first-gesture instruction', stormButton);
      check((await page.locator('#status').innerText()).includes('Tap the sky for rain'),
        'first-gesture guidance is visible without opening help');
      await snapshot('sediment-narrow-first-gesture');
      await page.setViewportSize(previousViewport);
      await page.waitForTimeout(80);
    }
  },
  {
    file: 'works/material/the_mending_line.html',
    async exercise({ page, check, snapshot }) {
      await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().transform.scale > 0);
      const initial = await inspect(page);
      if (!initial.paused) await page.locator('#hold').click();
      check(initial.cells === 52 && initial.bonds === 126 && initial.broken === 0, 'enamel starts as one intact finite bond network');
      check(initial.finite, 'initial mechanics are finite');
      await nativeHelp(page, check, 'enamel');
      const pins = initial.positions.filter(n => n.pinned);
      await snapshot('mending-intact-panel');

      await page.locator('#work').focus();
      await page.keyboard.press('Enter');
      let s = await inspect(page);
      check(s.pulls === 1 && s.broken > 0, 'keyboard pull produces real fracture');
      check(s.positions[s.selected].y > initial.positions[s.selected].y, 'fracture has visible material displacement');

      const bounds = await canvasBox(page), n = s.positions[s.selected], tr = s.transform;
      const x = bounds.x + tr.origin.x + n.x * tr.scale, y = bounds.y + tr.origin.y + n.y * tr.scale;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 25 * tr.scale, y + 65 * tr.scale, { steps: 12 });
      await page.mouse.up();
      s = await inspect(page);
      check(s.pulls > 1 && s.finite, 'pointer drag loads the actual selected enamel body');
      await page.locator('#work').focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      s = await inspect(page);
      check(s.broken >= 3, 'successive handling retains multiple opened joins');
      await snapshot('mending-opened-joins');

      await page.locator('#mend').focus();
      await page.keyboard.press('Space');
      const repaired = await inspect(page);
      check(repaired.repaired === 1 && repaired.mends === 1, 'native Mend activation creates one structural repair');
      check(repaired.repairs[0].span > .1, 'repair stores the current nonzero gap');
      const retainedSpan = repaired.repairs[0].span;
      const beforePull = repaired.pulls;
      await page.locator('#pull').focus();
      await page.keyboard.press('Space');
      s = await inspect(page);
      check(s.pulls === beforePull + 1, 'native Pull button activates once, without a global-key duplicate');
      await page.locator('#work').focus();
      await page.keyboard.press('Enter');
      s = await inspect(page);
      check(s.repaired === 1 && s.repairs[0].span === retainedSpan, 'later loads retain the repaired rest span');
      check(s.finite && s.pendingFrames <= 1, 'repaired mechanics remain finite with bounded scheduling');
      for (const pin of pins) {
        const actual = s.positions.find(p => p.id === pin.id);
        check(actual.x === pin.x && actual.y === pin.y, 'physical anchor ' + pin.id + ' remains fixed');
      }
      await snapshot('mending-repaired-and-pulled-again');

      const selection = s.selected;
      await page.keyboard.press('ArrowLeft');
      check((await inspect(page)).selected !== selection, 'keyboard selection reaches a neighboring material cell');
      await page.keyboard.press('Shift+ArrowDown');
      check((await inspect(page)).pulls > s.pulls, 'directional keyboard handling puts the neighbor under load');
      await stableCanvas(page, check, 'held enamel pixels stay identical');
      await resizeThereAndBack(page, () => inspect(page), (before, after) => {
        check(JSON.stringify(before.positions) === JSON.stringify(after.positions), 'resize preserves all fragment positions and angles');
        check(before.broken === after.broken && before.repaired === after.repaired, 'resize preserves fractures and copper');
      });

      await page.locator('#hold').focus();
      await page.keyboard.press('Space');
      check(!(await inspect(page)).paused, 'focused enamel Hold button keeps native Space');
      const tick = (await inspect(page)).ticks;
      await page.locator('#pull').click();
      await page.waitForFunction(t => window.__artwork.inspect().ticks > t, tick, { timeout: 6000 });
      await page.locator('#hold').click();
      const held = (await inspect(page)).ticks;
      await page.waitForTimeout(170);
      check((await inspect(page)).ticks === held, 'Hold suspends actual settling time');
      await page.locator('#fresh').focus();
      await page.keyboard.press('Enter');
      s = await inspect(page);
      check(s.broken === 0 && s.repaired === 0 && s.pulls === 0 && s.ticks === 0, 'New panel restores an intact object explicitly');
      check(JSON.stringify(s.positions) === JSON.stringify(initial.positions), 'New panel restores exact original geometry');
      check(s.finite, 'restored panel is finite');
    }
  }
];
