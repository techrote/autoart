'use strict';

// Three optional counter-readings, separate from the qualification encounters.
// Run with: node verification/counter_readings.cjs
// Only native UI actions change a work. Inspection and screenshots are read-only.
// The script writes evidence/counter-readings/, never an artwork or catalogue.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const {pathToFileURL} = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'evidence', 'counter-readings');
const VIEWPORT = {name:'desktop', width:1440, height:900};
const EXPECTED = {
  "works/living/borrowed_rooms.html": "ba2d918a9307a31357a249b4980e15a7256718a35fbdfe6d928627a9f1a50d8b",
  "works/living/the_dividing_ridge.html": "27b2dc8d63dd3b6ec3e8e9991895d467279e52bbd11e690c16ec3c4805c0401b",
  "works/living/the_unfinished_canopy.html": "e696c6ad9f0a281e740bb0b0583ed43f28df357519228cfd64c65b6a0cc33573",
  "works/material/the_plate_remembers.html": "715ce96e256aa8a977436e5100d5437310e29c2869bdb711bbc213b1c436392d",
  "works/material/a_country_of_sediment.html": "b19e0276dff524d76fa139a88b39b0575e0debc722e4a518b0096245d3adf189",
  "works/material/the_mending_line.html": "8594a8fbe509df83932c1e6729fa7dd2cb371aa19a2cae9c23be72a3230f5a02",
  "works/narrative/the_unsaid.html": "2e7ad3e77b832a4d46e6fcb17ba7f55549d9a1caccf515e15eb6ce66598ef92f",
  "works/narrative/parallax_commons.html": "de41f7d363dc5e05c6b3e7f05027b4fbb8ef6fa839dbdf68bc66296296bc6bc7",
  "works/narrative/rooms_for_leaving.html": "2282d322b38516bcf5465fe7deebd94a29ee80a75cc31507ac077ee2dd728fa1"
};
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const inspect = page => page.evaluate(() => window.__artwork.inspect());
const identity = data => ({
  bytes:data.length,
  sha256:crypto.createHash('sha256').update(data).digest('hex'),
  git_blob:crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex')
});
const manifest = {
  commit:process.env.GITHUB_SHA || null,
  phase:'curated counter-readings',
  purpose:'Three alternative narrative encounters; separate from the eighteen curated qualification cases.',
  started:new Date().toISOString(),
  conditions:{engine:'chromium', viewport:VIEWPORT, deviceScaleFactor:1,
    reducedMotion:'reduce', offline:true, transport:'file://'},
  limits:'Desktop Chromium only. Native button actions and direct browser JPEG captures; no artwork state writes, source changes, fake clock or image retouching. These encounters do not replace the full qualification.',
  sources:{}, checks:[], results:[], errors:[]
};

function check(target, condition, label, details) {
  const record = {label, pass:Boolean(condition)};
  if(details !== undefined) record.details = details;
  target.checks.push(record);
  if(!condition) throw new Error(label);
}

function sourceBinding() {
  const data = fs.readFileSync(path.join(ROOT,'source_manifest.json'));
  const declared = JSON.parse(data.toString('utf8'));
  manifest.sourceManifest = {file:'source_manifest.json', ...identity(data)};
  manifest.script = {file:'verification/counter_readings.cjs', ...identity(fs.readFileSync(__filename))};
  const files = declared.artworks.map(a=>a.file);
  check(manifest, files.length===9 && new Set(files).size===9 &&
    same(files.slice().sort(), Object.keys(EXPECTED).sort()),
    'source manifest names exactly the nine retained works');
  for(const record of declared.artworks) {
    const actual = identity(fs.readFileSync(path.join(ROOT,record.file)));
    manifest.sources[record.file] = actual;
    check(manifest, actual.sha256===EXPECTED[record.file] &&
      actual.sha256===record.sha256 && actual.bytes===record.bytes &&
      actual.git_blob===record.git_blob,
      'retained source matches its manifest: '+record.file, actual);
  }
}

async function act(page,row,selector,label) {
  const entry = {kind:'native-click', selector, label, before:await inspect(page)};
  row.actions.push(entry);
  await page.locator(selector).click();
  entry.after = await inspect(page);
  return entry.after;
}

async function snapshot(page,row,label,selector) {
  const stateBefore = await inspect(page);
  const fullName = label+'.jpg';
  const artName = label+'-art.jpg';
  const full = await page.screenshot({
    path:path.join(OUT,fullName), type:'jpeg', quality:92, fullPage:true, animations:'allow'
  });
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const art = await target.screenshot({
    path:path.join(OUT,artName), type:'jpeg', quality:92, animations:'allow'
  });
  row.snapshots.push({
    label, path:fullName, artPath:artName, state:await inspect(page),
    stateBeforeCapture:stateBefore,
    geometry:{selector, box, viewport:VIEWPORT, deviceScaleFactor:1},
    image:{type:'jpeg', quality:92, ...identity(full)},
    artImage:{type:'jpeg', quality:92, ...identity(art)}
  });
}

const plans = [
  {
    file:'works/narrative/the_unsaid.html',
    label:'unsaid-counter-we-expected-you',
    crop:'.spread',
    intention:'An early three-word declaration. Expectation may sound welcoming or accusatory; the encounter does not decide for the reader.',
    async exercise(page,row) {
      const order = [0,27,10];
      const initial = row.before;
      check(row, initial.wordCount===28 && initial.taken.length===0 &&
        !initial.sealed && initial.paused && initial.flights===0,
        'the complete private letter begins held and unsealed',initial);
      for(const index of order) {
        await act(page,row,'.word[data-index="'+index+'"]','Carry source word '+index);
      }
      let state = await inspect(page);
      check(row, same(state.taken,order) &&
        same(state.publicWords,['We','expected','You']),
        'the chosen objects form WE EXPECTED YOU in that order',state);
      check(row, !state.sealed && state.taken.length===3 &&
        await page.locator('#seal').isEnabled(),
        'three words still allow an explicit early seal');
      state = await act(page,row,'#seal','Seal the three-word reading early');
      const holes = await page.locator('.word.taken').evaluateAll(
        nodes=>nodes.map(n=>Number(n.dataset.index)));
      const tokens = await page.locator('.public-token').allTextContents();
      row.text = {publicWords:tokens, sourceHoles:holes};
      check(row, state.sealed && state.remaining===25 && state.flights===0 &&
        state.pendingFrame===false && same(state.taken,order),
        'early sealing retains twenty-five unextracted words and no flight',state);
      check(row, same(holes,[0,10,27]) &&
        tokens.join(' ').toUpperCase()==='WE EXPECTED YOU',
        'the visible tokens and three private impressions match the chosen reading',row.text);
      check(row, await page.locator('.public-token.in-transit').count()===0 &&
        await page.locator('.word:not(:disabled)').count()===0,
        'all three public words are visible and sealing closes further extraction');
    }
  },
  {
    file:'works/narrative/parallax_commons.html',
    label:'parallax-counter-kept-unresolved',
    crop:'#print',
    intention:'Accept the opening mixture without negotiation. Keeping all six views commits an unresolved arrangement; completion need not clarify the voices.',
    async exercise(page,row) {
      const q0 = [-.8,.64,-.46,.76,-.58,.44];
      check(row, same(row.before.values,q0) && row.before.edits===0 &&
        row.before.fixed.every(v=>!v) && !row.before.complete,
        'the six initial views are unshifted and unbound',row.before);
      for(let i=0;i<6;i++) {
        const before = await inspect(page);
        check(row,before.selected===i,'the next initial band is selected',{band:i+1,state:before});
        const state = await act(page,row,'#keep','Keep initial view of band '+(i+1));
        check(row,same(state.values,q0) && state.edits===0 && state.fixed[i] &&
          state.fixedAt[i]===q0[i] && state.fixed.filter(Boolean).length===i+1,
          'keeping band '+(i+1)+' leaves every initial registration unchanged',state);
      }
      const state = await inspect(page);
      row.registration = {initial:q0, final:state.values, shifts:state.edits};
      check(row,state.complete && state.fixed.every(Boolean) &&
        same(state.values,q0) && state.edits===0 && Math.abs(state.sum)<1e-12,
        'all six initial views are committed without a single shift',state);
      check(row,state.values.every(v=>v>-1&&v<1) &&
        state.autonomousMotion===false && state.pendingFrame===false,
        'the completed sheet remains mixed and has no autonomous motion',state);
      check(row,await page.locator('#register').isDisabled() &&
        await page.locator('#keep').isDisabled() &&
        await page.locator('#bands button.fixed').count()===6,
        'the native controls and kept marks acknowledge the completed unresolved sheet');
    }
  },
  {
    file:'works/narrative/rooms_for_leaving.html',
    label:'leaving-counter-stay-before-departure',
    crop:'#house',
    intention:'Stay before taking anything away. A voluntary ending can leave the whole house and all three original thresholds intact.',
    async exercise(page,row) {
      const initial = row.before;
      check(row,initial.current===7 && same(initial.path,[7]) &&
        initial.visited.length===0 && same(initial.available,[4,6,8]) &&
        initial.reachable.length===9 && !initial.ended && initial.paused,
        'the initial Hall offers three doors in a whole reachable house',initial);
      let state = await act(page,row,'#stay','Choose to stay in the initial Hall');
      const afterText = await page.locator('#after').textContent();
      const walk = await page.locator('#walk li').allTextContents();
      const walkEnd = await page.locator('#walkEnd').textContent();
      row.text = {after:afterText, walk, walkEnd};
      check(row,state.ended && state.ending==='stayed' &&
        state.current===7 && same(state.path,[7]) && state.visited.length===0 &&
        same(state.reachable.slice().sort((a,b)=>a-b),[0,1,2,3,4,5,6,7,8]),
        'staying ends the walk without departure, loss or disconnection',state);
      check(row,afterText.includes('You chose to stay. Three thresholds remain open. The house remains whole.') &&
        same(walk,['Hall — chose to stay']) &&
        walkEnd.includes('You chose to end the walk. Three thresholds remain open.'),
        'the actual text identifies voluntary staying while all three thresholds remain',row.text);
      check(row,state.transition===null && state.pendingFrame===false &&
        await page.locator('#doors button').count()===0 &&
        await page.locator('#stay').isDisabled(),
        'the ending closes interaction without claiming that the house lost its doors');
      if(await page.locator('details').getAttribute('open')===null) {
        await act(page,row,'summary','Open the native walk-in-words disclosure');
      }
      check(row,await page.locator('details').getAttribute('open')!==null,
        'the full-page evidence includes the ordinary text account');
    }
  }
];

async function main() {
  fs.mkdirSync(OUT,{recursive:true});
  let browser, temporary;
  try {
    sourceBinding();
    const {chromium} = require('playwright');
    browser = await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
    manifest.browser = {engine:'chromium',version:browser.version()};
    temporary = fs.mkdtempSync(path.join(os.tmpdir(),'autoart-counter-'));
    for(const plan of plans) {
      const row = {
        file:plan.file, engine:'chromium', version:browser.version(),
        viewport:{...VIEWPORT}, sha256:manifest.sources[plan.file].sha256,
        intention:plan.intention, status:'running', checks:[], actions:[],
        errors:[], consoleErrors:[], remoteRequests:[], snapshots:[]
      };
      manifest.results.push(row);
      let context,page;
      try {
        const isolated = path.join(temporary,path.basename(plan.file,'.html'));
        fs.mkdirSync(isolated);
        const copied = path.join(isolated,path.basename(plan.file));
        fs.copyFileSync(path.join(ROOT,plan.file),copied);
        check(row,fs.readdirSync(isolated).length===1 &&
          identity(fs.readFileSync(copied)).sha256===row.sha256,
          'the loaded artwork is the sole file in its directory and matches source_manifest');
        context = await browser.newContext({
          viewport:{width:VIEWPORT.width,height:VIEWPORT.height},
          deviceScaleFactor:1,reducedMotion:'reduce',offline:true,serviceWorkers:'block'
        });
        context.on('request',request=>{
          if(/^https?:/i.test(request.url()))row.remoteRequests.push({
            url:request.url(),method:request.method(),resourceType:request.resourceType()
          });
        });
        await context.route(/^https?:\/\//i,route=>route.abort('blockedbyclient'));
        page = await context.newPage();
        page.setDefaultTimeout(10000);
        page.on('pageerror',error=>row.errors.push(String(error.stack||error)));
        page.on('console',message=>{
          if(message.type()==='error')row.consoleErrors.push(message.text());
        });
        await page.goto(pathToFileURL(copied).href,{waitUntil:'load',timeout:15000});
        await page.waitForFunction(()=>Boolean(window.__artwork));
        await page.evaluate(()=>document.fonts.ready.then(()=>true));
        row.before = await inspect(page);
        await plan.exercise(page,row);
        row.after = await inspect(page);
        await snapshot(page,row,plan.label,plan.crop);
        await page.waitForTimeout(100);
        row.afterCapture = await inspect(page);
        check(row,row.errors.length===0,'no page exception',row.errors);
        check(row,row.consoleErrors.length===0,'no console error',row.consoleErrors);
        check(row,row.remoteRequests.length===0,'no HTTP or HTTPS request attempted',row.remoteRequests);
        check(row,identity(fs.readFileSync(path.join(ROOT,plan.file))).sha256===row.sha256,
          'the source is unchanged after the encounter');
        row.status='passed';
      } catch(error) {
        row.status='failed';
        row.errors.push(String(error.stack||error));
      } finally {
        if(context) await context.close().catch(error=>row.errors.push(String(error)));
        if(row.errors.length) row.status='failed';
      }
    }
    for(const [file,sha256] of Object.entries(EXPECTED)) {
      check(manifest,identity(fs.readFileSync(path.join(ROOT,file))).sha256===sha256,
        'retained source remains unchanged: '+file);
    }
  } catch(error) {
    manifest.errors.push(String(error.stack||error));
  } finally {
    if(browser) await browser.close().catch(error=>manifest.errors.push(String(error)));
    if(temporary) fs.rmSync(temporary,{recursive:true,force:true});
    manifest.finished = new Date().toISOString();
    manifest.failures = manifest.results.filter(row=>row.status!=='passed').length + manifest.errors.length;
    if(manifest.results.length!==3 && !manifest.errors.length) {
      manifest.errors.push('The counter-reading run did not record all three encounters.');
      manifest.failures++;
    }
    const file = path.join(OUT,'manifest.json');
    fs.writeFileSync(file,JSON.stringify(manifest,null,2)+'\n','utf8');
    process.stdout.write(JSON.stringify({
      manifest:file,encounters:manifest.results.length,failures:manifest.failures
    })+'\n');
    if(manifest.failures) process.exitCode=1;
  }
}

if(require.main===module) main().catch(error=>{
  process.stderr.write(String(error.stack||error)+'\n');
  process.exitCode=1;
});
