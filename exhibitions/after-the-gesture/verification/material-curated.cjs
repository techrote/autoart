'use strict';

// Optional second encounters. These are visitor scores made through native
// controls, not additional features or a substitute for the qualification suite.
// The runner opens each unchanged file in held time at its chosen CSS viewport.
const read = page => page.evaluate(() => window.__artwork.inspect());

async function held(page) {
  await page.waitForFunction(() => window.__artwork && window.__artwork.inspect().pendingFrames === 0);
  if (!(await read(page)).paused) await page.locator('#hold').click();
  await page.waitForTimeout(80);
}
async function bounds(page) {
  const b = await page.locator('#work').boundingBox();
  if (!b) throw new Error('The artwork has no visible canvas.');
  return b;
}
async function trace(page, field, points) {
  // Read fresh CSS geometry after each status change: the narrow layout may reflow.
  await page.waitForTimeout(70);
  const s = await read(page), b = await bounds(page), r = s[field];
  const at = p => ({ x: b.x + r.x + p.x * r.w, y: b.y + r.y + p.y * r.h });
  const first = at(points[0]);
  await page.mouse.move(first.x, first.y);
  await page.mouse.down();
  for (const p of points.slice(1)) {
    const q = at(p);
    await page.mouse.move(q.x, q.y);
  }
  await page.mouse.up();
}
async function placeRain(page, check, x) {
  await page.waitForTimeout(70);
  const s = await read(page), b = await bounds(page), r = s.box;
  await page.mouse.click(b.x + r.x + x * r.w, b.y + r.y + .04 * r.h);
  const actual = (await read(page)).rainX;
  check(Math.abs(actual - x) * r.w <= 1.1, 'the visitor places this rain through the sky',
    { requested: x, actual, cssPixelError: Math.abs(actual - x) * r.w });
}
function plateMass(s, check, label) {
  check(s.finite && s.pendingFrames <= 1, label + ': finite ink and bounded scheduling');
  check(s.initialMass.every((v, i) => Math.abs(v - s.remaining[i] - s.transferred[i]) < .01),
    label + ': each pigment remains in the plate or its retained proofs',
    { initial: s.initialMass, remaining: s.remaining, transferred: s.transferred });
}
function mineral(s, check, label) {
  check(s.finite && s.pendingFrames <= 1, label + ': finite mineral and bounded scheduling');
  check(Math.abs(s.massError) < .0001, label + ': solid and suspended mineral conserve the section',
    { solid: s.solidMass, suspended: s.suspendedMass, error: s.massError });
}
function cubic(a, b, c, d, steps = 32) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t;
    return { x: u*u*u*a[0] + 3*u*u*t*b[0] + 3*u*t*t*c[0] + t*t*t*d[0],
      y: u*u*u*a[1] + 3*u*u*t*b[1] + 3*u*t*t*c[1] + t*t*t*d[1] };
  });
}

module.exports = [
  {
    file: 'works/material/the_plate_remembers.html',
    invitation: 'Give the ochre body to the first sheet, the ribbon to the second, and the rising dark form to the third. Let the fourth take what is left; then look back at the first.',
    async exercise({ page, check, snapshot }) {
      await held(page);
      const opening = await read(page);
      check(opening.proofs === 0, 'the selective edition begins with one freshly inked plate');
      const edition = [];
      async function print(region, label) {
        const before = await read(page);
        await page.locator('#lift').click();
        const after = await read(page);
        const mass = after.transferred.map((v, i) => v - before.transferred[i]);
        const total = mass.reduce((a, b) => a + b, 0);
        edition.push({ region, mass, share: mass.map(v => v / total), total });
        check(after.proofs === edition.length && after.peel === 1,
          region + ': one native lift retains one complete held impression');
        plateMass(after, check, region);
        await snapshot(label);
      }

      // A spiral works the upper ochre body while mostly leaving the rising form alone.
      const globe = Array.from({ length: 117 }, (_, i) => {
        const t = i / 116, angle = .3 + t * Math.PI * 6.4, radius = 1 - .9 * t;
        return { x: .285 + .165 * radius * Math.cos(angle),
          y: .34 + .23 * radius * Math.sin(angle) };
      });
      await trace(page, 'plateBox', globe);
      await print('ochre body', 'edition-01-the-ochre-body');

      // Three adjacent, alternating rubs follow the red passage across the plate.
      for (const [pass, offset] of [-.035, .035, 0].entries()) {
        const ribbon = Array.from({ length: 37 }, (_, i) => {
          const t = pass % 2 ? 1 - i / 36 : i / 36;
          return { x: .10 + .79 * t,
            y: .72 - .32 * (3*t*t - 2*t*t*t) + .02 * Math.sin(2*Math.PI*t) + offset };
        });
        await trace(page, 'plateBox', ribbon);
      }
      await print('red ribbon', 'edition-02-the-ribbon');

      // Follow the bent stem, then four leaves; these are separate pressure passages.
      const stem = cubic([.294,.841],[.5,.825],[.576,.622],[.574,.454])
        .concat(cubic([.574,.454],[.570,.286],[.637,.177],[.773,.139]).slice(1));
      await trace(page, 'plateBox', stem);
      await trace(page, 'plateBox', stem.slice().reverse().map(p => ({ x: p.x - .015, y: p.y })));
      for (const i of [1, 3, 5, 7]) {
        const t = i / 8, x = (635 - 58 * Math.sin(t * 3)) / 1000,
          y = (172 + i * 43) / 733.333;
        await trace(page, 'plateBox',
          cubic([x,y],[x+.037,y-.030],[x+.117,y-.053],
            [x+(145+24*Math.sin(i))/1000,y-25/733.333], 16));
      }
      await print('dark rising form', 'edition-03-the-rising-form');

      // No further rubbing: the final sheet receives the default light contact.
      await print('residue, without new rubbing', 'edition-04-what-is-left');
      const finalPlate = await read(page);
      check(finalPlate.proofs === 4 && await page.locator('#lift').isDisabled(),
        'the four-sheet edition uses the finite inventory');
      const differences = [];
      for (let a = 0; a < edition.length; a++) for (let b = a + 1; b < edition.length; b++) {
        differences.push({ sheets: [a + 1, b + 1],
          pigmentShareL1: edition[a].share.reduce((sum, v, c) => sum + Math.abs(v - edition[b].share[c]), 0) });
      }
      const greatestDifference = Math.max(...differences.map(d => d.pigmentShareL1));
      check(greatestDifference > .12, 'selective pressure produces measurably different pigment balances',
        { edition, differences, greatestDifference,
          qualification: 'Pigment mass fractions describe transfer, not a claim about perceived dominant colour.' });
      await page.locator('#work').focus();
      await page.keyboard.press('1');
      const revisit = await read(page);
      check(revisit.viewProof === 0 &&
        JSON.stringify(revisit.remaining) === JSON.stringify(finalPlate.remaining),
        'returning to the first proof leaves the depleted source as the fourth sheet left it');
      await snapshot('edition-look-back-at-the-first');
    }
  },
  {
    file: 'works/material/the_mending_line.html',
    invitation: 'Open one small seam. Mend it before asking its neighbour to move.',
    async exercise({ page, check, snapshot }) {
      await held(page);
      const opening = await read(page), pins = opening.positions.filter(p => p.pinned);
      check(opening.broken === 0 && opening.repaired === 0, 'the early repair begins with an intact object');

      await page.locator('#pull').click();
      const opened = await read(page);
      check(opened.pulls === 1 && opened.broken > 0 && opened.broken < opening.bonds / 4,
        'one restrained native pull opens a local set of joins',
        { selected: opened.selected, broken: opened.broken, ticks: opened.ticks });
      await snapshot('early-repair-01-one-small-opening');

      await page.locator('#mend').click();
      const repaired = await read(page), seam = repaired.repairs[0];
      check(repaired.mends === 1 && repaired.repaired === 1 && seam.span > 0,
        'early copper records the already opened distance', seam);
      await snapshot('early-repair-02-copper-before-the-next-load');

      await page.locator('#work').focus();
      await page.keyboard.press('ArrowRight');
      const neighbor = await read(page);
      check(neighbor.selected !== repaired.selected && !neighbor.positions[neighbor.selected].pinned,
        'the visitor chooses the neighbouring fragment through the keyboard',
        { from: repaired.selected, to: neighbor.selected });
      await page.keyboard.press('Shift+ArrowDown');
      const after = await read(page);
      check(after.pulls === 2 && after.repaired === 1 && after.repairs[0].span === seam.span,
        'the neighbouring load keeps the earlier copper distance',
        { firstOpening: opened.broken, afterRepair: repaired.broken, afterNeighborLoad: after.broken,
          repair: after.repairs[0], selected: after.selected });
      check(after.broken > repaired.broken, 'the later load opens other original joins');
      check(after.finite && after.pendingFrames <= 1, 'the altered object remains finite with one frame scheduler');
      for (const pin of pins) {
        const p = after.positions.find(n => n.id === pin.id);
        check(p.x === pin.x && p.y === pin.y, 'the original pin ' + pin.id + ' remains fixed');
      }
      await snapshot('early-repair-03-the-neighbour-moves');
    }
  },
  {
    file: 'works/material/a_country_of_sediment.html',
    invitation: 'Score the low bank and let one storm take it away. Move the rain uphill, then watch new ground arrive at the old weakness.',
    async exercise({ page, check, snapshot }) {
      await held(page);
      const opening = await read(page), [columns, layers] = opening.grid;
      const column = Math.round((221 / 359) * (columns - 1));
      const layer = Math.floor(opening.surface[column]) - 2;
      check(opening.storms === 0 && opening.scored === 0, 'the weather itinerary starts with an unmarked section');
      await placeRain(page, check, .66);
      const bank = Array.from({ length: 42 }, (_, k) => {
        const x = .58 + k / 41 * .20, c = Math.round(x * (columns - 1));
        return { x, y: 1 - opening.surface[c] / layers + .008 };
      });
      await trace(page, 'box', bank);
      // Touch the witness cell as part of the visible score. No hidden state changes.
      await trace(page, 'box', [{ x: column / (columns - 1), y: 1 - layer / (layers - 1) }]);
      const scored = await read(page), count = scored.scored;
      check(count > 0 && scored.surface[column] >= layer + 1,
        'the old spatial score initially lies inside the bank',
        { column, layer, initialHeight: opening.surface[column], scoredCoordinates: count });
      await snapshot('old-weakness-01-the-low-bank-is-scored');

      await page.locator('#rain').click();
      const emptied = await read(page);
      mineral(emptied, check, 'low-bank rain');
      check(emptied.storms === 1 && emptied.surface[column] < layer,
        'the first storm removes mineral from the marked coordinate',
        { column, layer, surface: emptied.surface[column] });
      check(emptied.scored === count, 'the empty coordinate retains its spatial score');
      await snapshot('old-weakness-02-the-marked-place-is-empty');

      await placeRain(page, check, .55);
      await page.locator('#rain').click();
      const returned = await read(page);
      mineral(returned, check, 'uphill rain');
      check(returned.storms === 2 && returned.surface[column] >= layer + 1,
        'mineral delivered from uphill reoccupies the old marked coordinate',
        { column, layer, surface: returned.surface[column], before: emptied.surface[column] });
      check(returned.scored === count, 'the inherited weakness belongs to the place, not to transported grains');
      await snapshot('old-weakness-03-new-ground-at-the-old-score');

      await page.locator('#rain').click();
      const later = await read(page);
      mineral(later, check, 'later uphill rain');
      check(later.storms === 3 && later.scored === count,
        'later weather preserves the old spatial memory',
        { column, layer, heights: [opening.surface[column], emptied.surface[column],
            returned.surface[column], later.surface[column]],
          scoredCoordinates: count,
          qualification: 'The height crossing proves vacancy and reoccupation of this cell; the model does not track individual grains.' });
      await snapshot('old-weakness-04-the-new-ground-remains');
    }
  }
];

