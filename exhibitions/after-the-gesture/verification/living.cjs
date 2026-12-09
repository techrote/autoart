'use strict';

// Actual browser replays for the isolated exhibition. No artwork model is replaced.
// The final Rooms regression uses Playwright's clock to queue real keyboard input
// without intervening animation frames; all visual evidence is captured beforehand.

const read = page => page.evaluate(() => window.__artwork.inspect());
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function ready(page, check) {
  await page.waitForFunction(() => window.__artwork && typeof window.__artwork.inspect === 'function');
  await page.waitForTimeout(100);
  const s = await read(page);
  check(s.finite, 'initial model state is finite', s);
  await plateFillsStage(page,check,'initial composition');
  return s;
}

async function plateFillsStage(page,check,label) {
  const bounds=await page.locator('.stage > canvas').evaluate(canvas=>{
    const a=canvas.getBoundingClientRect(),b=canvas.parentElement.getBoundingClientRect();
    return {canvasWidth:a.width,canvasHeight:a.height,stageWidth:b.width,stageHeight:b.height,pixelX:canvas.width/a.width,pixelY:canvas.height/a.height};
  });
  check(bounds.canvasWidth>=bounds.stageWidth-3 && bounds.canvasHeight>=bounds.stageHeight-3,label+': artwork fills its responsive plate',bounds);
  check(Math.abs(bounds.pixelX-bounds.pixelY)<.02,label+': backing pixels preserve the plate aspect ratio',bounds);
}

async function hold(page) {
  if (!(await read(page)).held) await page.locator('#hold').click();
  await page.waitForTimeout(100);
}

async function stableCanvas(page, selector, check, label) {
  await hold(page);
  const before = await page.locator(selector).evaluate(c => c.toDataURL());
  await page.waitForTimeout(180);
  const after = await page.locator(selector).evaluate(c => c.toDataURL());
  check(before === after, label + ': held canvas is pixel-identical across time');
  check(!(await read(page)).pendingFrame, label + ': held animation chain sleeps');
}

async function reducedMotion(page, check) {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await hold(page);
  await page.locator('#hold').click();
  check(!(await read(page)).held, 'explicit release is available');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(70);
  check((await read(page)).held, 'live reduced-motion request holds the work');
  await page.emulateMedia({reducedMotion:'no-preference'});
  check((await read(page)).held, 'removing motion preference preserves the held choice');
}

async function point(page, selector, kind, u, v) {
  const art = page.locator(selector);
  await art.scrollIntoViewIfNeeded();
  const box = await art.boundingBox();
  if (!box) throw new Error('Artwork has no browser layout box');
  let p, bottom=0;
  if (kind==='rooms') p=Math.max(15,Math.min(box.width,box.height)*.042);
  else if (kind==='ridge') {
    p=Math.max(14,Math.min(box.width,box.height)*.038);
    bottom=Math.max(63,Math.min(90,box.height*.12))-p;
  } else p=Math.max(18,Math.min(box.width,box.height)*.047);
  return {x:box.x+p+u*(box.width-2*p), y:box.y+p+v*(box.height-2*p-bottom)};
}

async function clickPoint(page, selector, kind, u, v, options={}) {
  const p=await point(page,selector,kind,u,v);
  await page.mouse.click(p.x,p.y,options);
}

async function drag(page, selector, kind, a, b) {
  const p=await point(page,selector,kind,a[0],a[1]);
  const q=await point(page,selector,kind,b[0],b[1]);
  await page.mouse.move(p.x,p.y);
  await page.mouse.down();
  await page.mouse.move(q.x,q.y,{steps:18});
  await page.mouse.up();
  await page.waitForTimeout(100);
}

async function nativeButton(page, selector, key, check, predicate, label) {
  await page.locator(selector).focus();
  await page.keyboard.press(key);
  check(predicate(await read(page)),label);
}

async function resizePreserves(page, selector, projection, check, label) {
  await hold(page);
  const before=projection(await read(page)),original=page.viewportSize();
  await page.setViewportSize(original && original.width<600?{width:1180,height:820}:{width:390,height:844});
  await page.waitForTimeout(100);
  const after=projection(await read(page));
  check(JSON.stringify(before)===JSON.stringify(after),label+': canonical state survives resize',{before,after});
  const box=await page.locator(selector).boundingBox();
  check(!!box && box.width>200 && box.height>200,label+': responsive artwork retains usable extent',box);
  await plateFillsStage(page,check,label+' after resize');
  if(original)await page.setViewportSize(original);
  await page.waitForTimeout(100);
}

module.exports=[
  {
    file:'works/living/borrowed_rooms.html',
    async exercise({page,check,snapshot,download}) {
      let s=await ready(page,check);
      check(s.rooms===20 && s.changes===0,'Rooms opens as twenty authored rooms',s);
      check(Math.abs(s.area-1)<1e-9 && Math.abs(s.targetArea-1)<1e-9,'Rooms shares one finite floor',s);
      await hold(page);
      await snapshot('rooms-opening');
      await stableCanvas(page,'#house',check,'Rooms');
      await reducedMotion(page,check);

      const before=await read(page),selected=before.selected;
      await nativeButton(page,'#grant','Space',check,s=>s.mode==='grant'&&s.changes===before.changes,'native Space changes the Grant tool without granting a room');
      await page.locator('#house').focus();
      await page.keyboard.press('Enter');
      s=await read(page);
      check(s.changes===before.changes+1,'keyboard Enter grants exactly once',s);
      const old=before.shares.find(a=>a.id===selected),now=s.shares.find(a=>a.id===selected);
      check(now.target>old.target+.02,'selected room receives a real larger allotment',{old,now});
      check(s.shares.filter(a=>a.id!==selected).every(a=>a.target<before.shares.find(b=>a.id===b.id).target),'every other room contributes to the grant');
      check(s.maxError<.00015 && s.minimumArea>0,'held grant finds a nonempty equilibrium',s);
      await snapshot('rooms-after-common-cost');

      const changes=s.changes;
      await page.keyboard.press('Control+Enter');
      check((await read(page)).changes===changes,'browser-modified Enter does not change the house');
      await nativeButton(page,'#divide','Enter',check,s=>s.mode==='divide'&&s.changes===changes,'native button Enter selects Divide without acting on the canvas');
      await page.locator('#house').focus();
      await page.keyboard.press('Enter');
      s=await read(page);
      check(s.rooms===21 && s.divisions===1,'division adds an actual permanent room',s);
      check(Math.abs(s.targetArea-1)<1e-9 && Math.abs(s.area-1)<1e-9,'division does not add floor area',s);

      await resizePreserves(page,'#house',s=>({rooms:s.rooms,shares:s.shares,changes:s.changes}),check,'Rooms');
      const imageState=JSON.stringify((await read(page)).shares);
      await download(()=>page.locator('#save').click(),'borrowed-rooms');
      check(JSON.stringify((await read(page)).shares)===imageState,'saving the house does not advance its walls');

      await page.locator('#fresh').click();
      await page.waitForTimeout(80);
      s=await read(page);
      check(s.rooms===20&&s.changes===0&&s.divisions===0,'New house restores original topology',s);
      check(JSON.stringify(s.shares)===JSON.stringify(before.shares),'New house restores exact initial geometry/allotments');

      // Exercise the finite topology through actual targeted pointer actions.
      await page.locator('#divide').click();
      for(let i=0;i<16;i++){
        const state=await read(page),largest=state.shares.reduce((a,b)=>a.target>b.target?a:b);
        await clickPoint(page,'#house','rooms',largest.cx,largest.cy);
      }
      s=await read(page);
      check(s.rooms===36&&s.divisions===16,'sixteen real divisions reach the thirty-six-room bound',s);
      check(s.minimumArea>0&&s.finite&&Math.abs(s.area-1)<1e-8,'crowded house remains a finite partition',s);
      const capChanges=s.changes;
      await page.locator('#house').focus();
      await page.keyboard.press('Enter');
      check((await read(page)).rooms===36&&(await read(page)).changes===capChanges,'an additional division is declined at capacity');
      await snapshot('rooms-thirty-six');
      await page.locator('#fresh').click();

      // Native secondary mouse input must not become an artwork action.
      await clickPoint(page,'#house','rooms',.4,.4,{button:'right'});
      await page.keyboard.press('Escape');
      check((await read(page)).changes===0,'secondary pointer input does not divide');
      if(await page.evaluate(()=>navigator.maxTouchPoints>0)){
        await page.locator('#grant').click();
        const p=await point(page,'#house','rooms',.32,.4);
        await page.touchscreen.tap(p.x,p.y);
        check((await read(page)).changes===1,'actual touchscreen tap performs one grant');
        await page.locator('#fresh').click();
      }

      // Reproduce the independently discovered rapid nested-split failure.
      // Install before a fresh navigation so no native RAF remains outside the clock.
      const url=page.url();
      await page.clock.install({time:new Date('2039-12-31T23:59:00Z')});
      await page.goto(url,{waitUntil:'load'});
      await page.waitForFunction(()=>window.__artwork);
      if((await read(page)).held)await page.locator('#hold').click();
      await page.locator('#divide').click();
      await page.locator('#house').focus();
      await page.clock.pauseAt(new Date('2040-01-01T00:10:00Z'));
      for(let i=0;i<4;i++)await page.keyboard.press('Enter');
      const rapid=await read(page);
      check(rapid.rooms===24&&rapid.divisions===4,'four real Enter presses divide successive daughters without RAF',rapid);
      check(rapid.finite&&rapid.minimumArea>0&&Math.abs(rapid.area-1)<1e-8,'rapid divisions materialize unique, nonempty polygons immediately',rapid);
      check(new Set(rapid.shares.map(a=>a.cx.toFixed(10)+','+a.cy.toFixed(10))).size===rapid.rooms,'rapid daughters have distinct geometric centres');
      for(let i=0;i<12;i++){
        await page.clock.runFor(120);
        const moving=await read(page);
        check(moving.finite&&moving.minimumArea>0&&Math.abs(moving.area-1)<1e-8,'coupled wall motion preserves every room after rapid input',moving);
      }
      check((await read(page)).maxError<.00015,'rapid divisions converge after paced wall motion',await read(page));
      await page.clock.resume();
    }
  },
  {
    file:'works/living/the_dividing_ridge.html',
    async exercise({page,check,snapshot,download}) {
      let s=await ready(page,check);
      check(s.edits===0&&s.cells===10560,'Ridge opens as the complete original landscape',s);
      check(s.acyclic&&s.discharge===s.rain,'all original rain reaches the three outfalls',s);
      const initial=s;
      await hold(page);
      await snapshot('ridge-opening');
      await stableCanvas(page,'#land',check,'Ridge');
      await reducedMotion(page,check);

      await nativeButton(page,'#cut','Space',check,s=>s.mode==='cut'&&s.edits===0,'native Space selects Cut without making terrain');
      await drag(page,'#land','ridge',[.85,.98],[.61,.75]);
      s=await read(page);
      check(s.edits===1&&s.routeHash!==initial.routeHash,'real cut changes drainage connectivity',s);
      check(s.catchments[2]>initial.catchments[2]+1500&&s.catchments[1]<initial.catchments[1]-1500,'a low divide transfers a substantial upstream catchment',{before:initial.catchments,after:s.catchments});
      check(s.scarCount>0,'abandoned channels are retained',s);
      check(s.acyclic&&s.discharge===10560&&s.finite,'rerouted landscape preserves drainage invariants',s);
      await snapshot('ridge-catchment-captured');

      await page.locator('#raise').click();
      await drag(page,'#land','ridge',[.17,.26],[.73,.41]);
      const raised=await read(page);
      check(raised.edits===2&&raised.routeHash!==s.routeHash,'a raised ridge creates a second distinct route state',raised);
      check(raised.scarCount>=s.scarCount,'later edits do not erase archived channels');
      await page.locator('#land').focus();
      const handBefore=(await read(page)).hand;
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowUp');
      const handAfter=(await read(page)).hand;
      check(handAfter.x>handBefore.x&&handAfter.y<handBefore.y,'keyboard arrows move the hand in screen directions',{handBefore,handAfter});
      await page.keyboard.press('Enter');
      check((await read(page)).edits===3,'keyboard terrain edit acts once');
      await page.keyboard.press('Control+Enter');
      check((await read(page)).edits===3,'modified Enter leaves terrain unchanged');

      await resizePreserves(page,'#land',s=>({edits:s.edits,routeHash:s.routeHash,catchments:s.catchments,scarCount:s.scarCount}),check,'Ridge');
      const saved=await read(page);
      await download(()=>page.locator('#save').click(),'the-dividing-ridge');
      check((await read(page)).routeHash===saved.routeHash,'saving the map does not change the terrain');
      await snapshot('ridge-with-abandoned-channels');

      await page.locator('#fresh').click();
      s=await read(page);
      check(s.edits===0&&s.scarCount===0&&s.routeHash===initial.routeHash,'Original land restores exact routing and clears scars',s);
      check(JSON.stringify(s.catchments)===JSON.stringify(initial.catchments),'Original land restores catchment shares');
      const p=await point(page,'#land','ridge',.5,.5);
      await page.mouse.click(p.x,p.y,{button:'right'});
      await page.keyboard.press('Escape');
      check((await read(page)).edits===0,'secondary pointer input does not alter terrain');
      if(await page.evaluate(()=>navigator.maxTouchPoints>0)){
        await page.touchscreen.tap(p.x,p.y);
        check((await read(page)).edits===1,'actual touchscreen tap edits the selected terrain tool');
      }
      for(let i=0;i<8;i++){
        await page.locator(i%2?'#cut':'#raise').click();
        await clickPoint(page,'#land','ridge',.28+i*.055,.57);
      }
      s=await read(page);
      check(s.finite&&s.acyclic&&s.discharge===s.rain,'repeated mixed terrain actions preserve all flow',s);
      check(s.minHeight>=-.600001&&s.maxHeight<=2.250001&&s.scarCount<=s.cells*8,'terrain and channel memory remain bounded',s);
      await stableCanvas(page,'#land',check,'Ridge after many edits');
    }
  },
  {
    file:'works/living/the_unfinished_canopy.html',
    async exercise({page,check,snapshot,download}) {
      let s=await ready(page,check);
      const initial=s;
      check(s.nodes===1840&&s.leaves===224&&s.connected,'Canopy opens as the authored mature tree',s);
      await hold(page);
      await snapshot('canopy-opening');
      await stableCanvas(page,'#canopy',check,'Canopy');
      await reducedMotion(page,check);
      await page.locator('#fresh').click();

      await nativeButton(page,'#light','Space',check,s=>s.mode==='light'&&s.gestures===0,'native Space selects Light without moving the aperture');
      await clickPoint(page,'#canopy','canopy',.85,.70);
      const lit=await read(page);
      check(lit.gestures===1&&Math.abs(lit.light.x-.85)<.01&&Math.abs(lit.light.y-.70)<.01,'a real pointer action leaves a persistent aperture',lit);
      for(let i=0;i<3;i++)await page.locator('#season').click();
      s=await read(page);
      check(s.nodes>initial.nodes&&s.geometryHash!==initial.geometryHash,'future branches grow under the moved light',s);
      check(s.nodes<=2400&&s.connected&&s.finite,'new growth stays bounded and connected',s);

      await nativeButton(page,'#prune','Enter',check,s=>s.mode==='prune','native Enter selects Prune');
      const beforeCut=await read(page);
      await drag(page,'#canopy','canopy',[.31,.73],[.44,.65]);
      const cut=await read(page);
      check(cut.nodes<beforeCut.nodes*.5&&cut.removedSegments>500,'cut removes a connected downstream canopy, not a decorative mark',{before:beforeCut.nodes,after:cut.nodes,removed:cut.removedSegments});
      check(cut.connected&&cut.finite&&cut.unspentTargets===beforeCut.unspentTargets,'pruning retains spent opportunities and a connected living root',cut);
      await snapshot('canopy-connected-loss');
      for(let i=0;i<3;i++)await page.locator('#season').click();
      const regrown=await read(page);
      check(regrown.nodes>cut.nodes&&regrown.geometryHash!==beforeCut.geometryHash,'regrowth finds another geometry instead of restoring the old crown',regrown);
      check(regrown.removedSegments===cut.removedSegments,'time does not erase the pruning record');

      await resizePreserves(page,'#canopy',s=>({nodes:s.nodes,hash:s.geometryHash,cut:s.removedSegments,light:s.light}),check,'Canopy');
      const saved=await read(page);
      await download(()=>page.locator('#save').click(),'the-unfinished-canopy');
      check((await read(page)).geometryHash===saved.geometryHash,'saving does not add a growth step');

      await page.locator('#fresh').click();
      s=await read(page);
      check(s.nodes===1840&&s.geometryHash===initial.geometryHash&&s.removedSegments===0,'Begin again restores exact original growth and clears its record',s);

      // A second encounter leaves most of the crown intact, then changes its future.
      await page.locator('#prune').click();
      await drag(page,'#canopy','canopy',[.29,.45],[.42,.48]);
      const peripheral=await read(page);
      check(peripheral.removedSegments>200&&peripheral.removedSegments<700&&peripheral.nodes>initial.nodes*.6,'a peripheral cut removes a meaningful limb while preserving the crown',peripheral);
      check(peripheral.connected&&peripheral.unspentTargets===initial.unspentTargets,'the gentler cut retains a living root and spent opportunities');
      await snapshot('canopy-peripheral-cut');
      await page.locator('#light').click();
      await clickPoint(page,'#canopy','canopy',.14,.72);
      for(let i=0;i<3;i++)await page.locator('#season').click();
      const redirected=await read(page);
      check(redirected.nodes>peripheral.nodes+100&&redirected.connected&&redirected.finite,'relocated light grows a new lower branch after the peripheral loss',redirected);
      check(redirected.removedSegments===peripheral.removedSegments&&redirected.geometryHash!==initial.geometryHash,'new growth retains the cut and does not reconstruct the original crown');
      await snapshot('canopy-a-different-future');
      await page.locator('#fresh').click();
      await page.locator('#canopy').focus();
      await page.keyboard.press('1');
      const handBefore=(await read(page)).hand;
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowDown');
      const hand=(await read(page)).hand;
      check(hand.x>handBefore.x&&hand.y>handBefore.y,'keyboard hand follows visible screen directions');
      await page.keyboard.press('Enter');
      const keyboardLit=await read(page);
      check(keyboardLit.gestures===1,'keyboard Enter leaves the aperture once');
      await page.keyboard.press('Control+Enter');
      check((await read(page)).gestures===1,'modified Enter leaves the aperture unchanged');
      if(await page.evaluate(()=>navigator.maxTouchPoints>0)){
        const p=await point(page,'#canopy','canopy',.2,.7);
        await page.touchscreen.tap(p.x,p.y);
        check((await read(page)).gestures===2,'actual touchscreen tap places one aperture');
      }

      // Real light placement and ordinary time buttons exhaust the finite growth capacity.
      await page.locator('#fresh').click();
      await page.locator('#light').click();
      for(const [x,y] of [[.85,.70],[.15,.83],[.88,.13],[.09,.13]]){
        await clickPoint(page,'#canopy','canopy',x,y);
        for(let i=0;i<3;i++)await page.locator('#season').click();
        const q=await read(page);
        check(q.nodes<=2400&&q.connected&&q.finite,'growth remains finite during aperture sequence',q);
      }
      s=await read(page);
      check(s.nodes===2400,'ordinary interactions reach the stated growth capacity',s);
      await page.locator('#season').click();
      check((await read(page)).nodes===2400,'more time cannot exceed the branch capacity');
      await stableCanvas(page,'#canopy',check,'Canopy at capacity');
    }
  }
];
