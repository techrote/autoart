'use strict';

// A separate real-clock encounter. These routines never pause, seek, accelerate,
// replace, or call into the artwork's simulation. All gestures are browser input.
const inspect = page => page.evaluate(() => window.__artwork.inspect());
async function at(page, started, milliseconds) {
  const remaining = milliseconds - (Date.now() - started);
  if (remaining > 0) await page.waitForTimeout(remaining);
}
async function canvasBox(page) {
  const box = await page.locator('#work').boundingBox();
  if (!box) throw new Error('Artwork canvas has no visible browser box.');
  return box;
}
function equalPositions(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function maximumDisplacement(a, b) {
  return Math.max(...a.map((p, i) => Math.hypot(p.x - b[i].x, p.y - b[i].y)));
}
function minerals(s, check, label) {
  check(s.finite && s.pendingFrames <= 1, label + ': finite material and bounded frame scheduling');
  check(Math.abs(s.massError) < .0001, label + ': mineral remains in solid or suspended inventory',
    { error: s.massError, solid: s.solidMass, suspended: s.suspendedMass });
}
function pigment(s, check, label) {
  check(s.finite && s.pendingFrames <= 1, label + ': finite pigment and bounded frame scheduling');
  check(s.remaining.every((n, i) => Math.abs(n + s.transferred[i] - s.initialMass[i]) < .01),
    label + ': source and impression retain every pigment inventory');
}

module.exports = [
  {
    file: 'works/material/the_mending_line.html',
    async exercise({ page, check, snapshot }) {
      await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().transform.scale > 0);
      const initial = await inspect(page);
      check(!initial.paused, 'motion encounter starts with actual-clock enamel');
      check(initial.broken === 0 && initial.pulls === 0 && initial.ticks === 0,
        'the untouched object begins intact and at rest');
      await snapshot('mending-untouched');

      await page.waitForTimeout(4000);
      const waiting = await inspect(page);
      check(waiting.broken === 0 && waiting.ticks === 0 && equalPositions(waiting.positions, initial.positions),
        'four untouched real seconds neither fracture nor displace the enamel');
      check(!waiting.running && waiting.pendingFrames === 0, 'the untouched object has no idle animation loop');
      await snapshot('mending-still-untouched-after-four-seconds');

      const started = Date.now();
      await page.locator('#pull').click();
      await at(page, started, 350);
      const early = await inspect(page);
      check(!early.paused && early.pulls === 1 && early.ticks > 0 && early.finite,
        'one deliberate native pull wakes real model time');
      await snapshot('mending-pull-first-third-of-a-second');

      await at(page, started, 2500);
      const opened = await inspect(page);
      check(opened.broken > 0 && maximumDisplacement(opened.positions, initial.positions) > 1,
        'the live pull opens joins and leaves displaced material',
        { broken: opened.broken, ticks: opened.ticks, displacement: maximumDisplacement(opened.positions, initial.positions) });
      check(opened.finite && opened.pendingFrames <= 1, 'early settling remains finite with one frame chain');
      await snapshot('mending-opened-after-two-and-a-half-seconds');

      // The unhurried after-movement is part of this object. Wait for its own
      // sleep condition; do not manufacture a stopped picture with Hold.
      await page.waitForFunction(() => !window.__artwork.inspect().running, null, { timeout: 45000, polling: 200 });
      const settled = await inspect(page);
      check(!settled.paused && settled.finite && settled.pulls === 1 && settled.broken >= opened.broken,
        'the single pull reaches its own settled state without undoing fracture',
        { wallSeconds: (Date.now() - started) / 1000, modelSeconds: settled.ticks / 60, broken: settled.broken });
      for (const pin of initial.positions.filter(p => p.pinned)) {
        const p = settled.positions.find(q => q.id === pin.id);
        check(p.x === pin.x && p.y === pin.y && p.angle === pin.angle,
          'live settling preserves anchor ' + pin.id);
      }
      await snapshot('mending-the-object-settles-itself');
      await page.waitForTimeout(400);
      const rest = await inspect(page);
      check(rest.ticks === settled.ticks && equalPositions(rest.positions, settled.positions),
        'automatic rest keeps the altered geometry still');
    }
  },
  {
    file: 'works/material/the_plate_remembers.html',
    async exercise({ page, check, snapshot }) {
      await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().plateBox.w > 1);
      const initial = await inspect(page);
      check(!initial.paused && initial.proofs === 0, 'motion encounter starts with a fresh actual-clock plate');
      const bounds = await canvasBox(page), p = initial.plateBox;
      const point = (x, y) => ({ x: bounds.x + p.x + p.w * x, y: bounds.y + p.y + p.h * y });
      const a = point(.16, .69), b = point(.77, .31);
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(b.x, b.y, { steps: 28 });
      await page.mouse.up();
      const rubbed = await inspect(page);
      check(rubbed.pressureTotal > initial.pressureTotal && rubbed.proofs === 0,
        'a visible pressure passage prepares the actual source without copying it');
      await snapshot('plate-rubbed-before-lifting');

      const started = Date.now();
      await page.locator('#lift').click();
      await at(page, started, 100);
      const first = await inspect(page);
      check(first.proofs === 1 && first.peel > 0 && first.peel < 1 && !first.paused,
        'the paper begins a continuous real-time reveal', { reveal: first.peel });
      pigment(first, check, 'start of reveal');
      await snapshot('plate-reveal-early');

      await at(page, started, 410);
      const middle = await inspect(page);
      check(middle.peel >= first.peel && middle.peel <= 1, 'the reveal advances monotonically without seeking',
        { early: first.peel, middle: middle.peel });
      await snapshot('plate-reveal-middle');

      await at(page, started, 740);
      const later = await inspect(page);
      check(later.peel >= middle.peel, 'the moving sheet continues in the same temporal direction',
        { middle: middle.peel, later: later.peel });
      await snapshot('plate-reveal-later');

      await page.waitForFunction(() => window.__artwork.inspect().peel === 1, null, { timeout: 5000, polling: 50 });
      await page.waitForTimeout(70);
      const printed = await inspect(page);
      check(printed.proofs === 1 && !printed.paused && printed.pendingFrames === 0,
        'one lift finishes and its animation clock goes idle',
        { wallSeconds: (Date.now() - started) / 1000 });
      check(printed.remaining.some((v, i) => v < initial.remaining[i]), 'the revealed print has spent real source pigment');
      pigment(printed, check, 'completed live impression');
      await snapshot('plate-paper-clear-and-source-thinner');
    }
  },
  {
    file: 'works/material/a_country_of_sediment.html',
    async exercise({ page, check, snapshot }) {
      await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().box.w > 1);
      const initial = await inspect(page);
      check(!initial.paused && initial.storms === 0, 'motion encounter starts before unheld weather');
      const bounds = await canvasBox(page), box = initial.box, columns = initial.grid[0], rows = initial.grid[1];
      const path = Array.from({ length: 34 }, (_, k) => {
        const x = .28 + k / 33 * .30, column = Math.round(x * (columns - 1));
        const y = 1 - initial.surface[column] / rows + .008;
        return { x: bounds.x + box.x + x * box.w, y: bounds.y + box.y + y * box.h };
      });
      await page.mouse.move(path[0].x, path[0].y);
      await page.mouse.down();
      for (const p of path.slice(1)) await page.mouse.move(p.x, p.y);
      await page.mouse.up();
      const scored = await inspect(page);
      check(scored.scored > 100 && scored.ticks === 0, 'the shoulder is weakened before any weather advances');
      minerals(scored, check, 'scored section');
      await snapshot('sediment-scored-before-weather');

      const started = Date.now();
      await page.locator('#rain').click();
      await at(page, started, 1500);
      const early = await inspect(page);
      check(!early.paused && early.storm > 0 && early.storms === 1 && early.ticks > 0 && early.waterMass > 0,
        'one finite storm advances continuously under the actual clock');
      minerals(early, check, 'early rain');
      await snapshot('sediment-rain-first-second-and-a-half');

      await at(page, started, 6500);
      const middle = await inspect(page);
      check(middle.ticks > early.ticks && middle.erodedMass > early.erodedMass,
        'weather continues relocating exposed material between captures',
        { earlyTicks: early.ticks, laterTicks: middle.ticks, earlyErosion: early.erodedMass, laterErosion: middle.erodedMass });
      minerals(middle, check, 'middle rain');
      await snapshot('sediment-in-the-rain');

      await page.waitForFunction(() => window.__artwork.inspect().storm === 0, null, { timeout: 25000, polling: 150 });
      const stoppedRain = await inspect(page);
      check(stoppedRain.storms === 1 && stoppedRain.ticks >= 480 && !stoppedRain.paused,
        'the shower ends itself after its finite weather inventory',
        { wallSeconds: (Date.now() - started) / 1000, ticks: stoppedRain.ticks, waterRemaining: stoppedRain.waterMass });
      await snapshot('sediment-rain-ended-water-remains');

      // Follow the actual remaining water and settling mineral all the way to
      // the work's own rest condition. This observation never calls Hold.
      await page.waitForFunction(() => !window.__artwork.inspect().running, null, { timeout: 65000, polling: 250 });
      const dry = await inspect(page);
      minerals(dry, check, 'dry after-weather section');
      check(!dry.paused && dry.waterMass < .0051 && dry.suspendedMass < .00011,
        'water and carried mineral reach their own rest condition',
        { wallSeconds: (Date.now() - started) / 1000, modelSeconds: dry.ticks / 40, water: dry.waterMass, suspended: dry.suspendedMass });
      check(dry.scored === scored.scored && dry.storms === 1, 'the single storm retains every earlier material score');
      check(dry.surface.some((h, i) => h < initial.surface[i] - .2) && dry.surface.some((h, i) => h > initial.surface[i] + .2),
        'the dry country retains both a loss and a new deposit');
      await snapshot('sediment-the-dry-country-keeps-its-change');
      await page.waitForTimeout(400);
      const still = await inspect(page);
      check(still.ticks === dry.ticks && equalPositions(still.surface, dry.surface),
        'the section rests without an endless weather animation');
    }
  }
];
