'use strict';

// Real-clock motion encounters. No Playwright clock installation, source patches,
// model replacement, time buttons, or synthetic events are used here.
// Intended runner: a fresh visible page, normal motion, desktop 1440 x 900.
const read=page=>page.evaluate(()=>window.__artwork.inspect());
const now=page=>page.evaluate(()=>performance.now());
const pixels=(page,id)=>page.locator(id).evaluate(canvas=>canvas.toDataURL());
const fingerprint=(page,id)=>page.locator(id).evaluate(canvas=>{const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;let h=2166136261;for(let i=0;i<a.length;i+=32){h=Math.imul(h^a[i],16777619);h=Math.imul(h^a[i+1],16777619);h=Math.imul(h^a[i+2],16777619)}return h>>>0});

async function ready(page,check){
  await page.waitForFunction(()=>window.__artwork);
  const visible=await page.evaluate(()=>({visible:document.visibilityState==='visible',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}));
  check(visible.visible&&!visible.reduced,'motion encounter uses a visible page and normal-motion preference',visible);
  const state=await read(page);
  check(state.finite&&!state.held,'the work is finite and released at the normal-motion opening',state);
  return state;
}
async function atTime(page,start,offset){
  const remaining=offset-((await now(page))-start);
  if(remaining>0)await page.waitForTimeout(remaining);
}
async function still(page,id,check,label){
  await page.waitForTimeout(80);
  const before=await pixels(page,id);
  await page.waitForTimeout(180);
  check(before===await pixels(page,id),label+': resting pixels remain unchanged in actual elapsed time');
  check(!(await read(page)).pendingFrame,label+': the artwork has no continuing animation-frame chain');
}
async function lightPoint(page,u,v){
  const canvas=page.locator('#canopy');await canvas.scrollIntoViewIfNeeded();
  const r=await canvas.boundingBox(),p=Math.max(18,Math.min(r.width,r.height)*.047);
  await page.mouse.click(r.x+p+u*(r.width-2*p),r.y+p+v*(r.height-2*p));
}

module.exports=[
 {
  file:'works/living/borrowed_rooms.html',
  async exercise({page,check,snapshot}){
    const initial=await ready(page,check);
    await page.waitForFunction(()=>!window.__artwork.inspect().changing&&!window.__artwork.inspect().pendingFrame,null,{timeout:3000});
    check(initial.rooms===20&&initial.changes===0,'untouched house opens as a completed twenty-room allocation',initial);
    await still(page,'#house',check,'untouched house');
    await snapshot('rooms-motion-before-claim');

    await page.locator('#grant').click();await page.locator('#house').focus();
    const before=await read(page),id=before.selected,old=before.shares.find(s=>s.id===id);
    await page.keyboard.press('Enter');
    const start=await now(page),claimed=await read(page);
    check(claimed.changes===1&&claimed.shares.find(s=>s.id===id).target>old.target+.025,'one native Enter makes a consequential claim',claimed);
    const samples=[];
    for(const [offset,label] of [[90,'early'],[260,'middle'],[540,'late']]){
      await atTime(page,start,offset);
      const state=await read(page),elapsedMs=(await now(page))-start,room=state.shares.find(s=>s.id===id);
      check(state.finite&&state.minimumArea>0&&Math.abs(state.area-1)<1e-8,'moving walls preserve every room and the shared floor',{elapsedMs,minimumArea:state.minimumArea,area:state.area,maxError:state.maxError});
      const captured=await snapshot('rooms-motion-'+label),capturedRoom=captured.shares.find(s=>s.id===id);
      samples.push({elapsedMs:(await now(page))-start,actual:capturedRoom.actual,error:captured.maxError,changing:captured.changing});
    }
    await page.waitForFunction(()=>!window.__artwork.inspect().changing&&!window.__artwork.inspect().pendingFrame,null,{timeout:6000});
    const settled=await read(page),room=settled.shares.find(s=>s.id===id);
    check(settled.maxError<.00015&&room.actual>old.actual+.025,'the released walls reach the promised larger allocation',settled);
    check(settled.shares.filter(s=>s.id!==id).every(s=>s.actual<before.shares.find(b=>b.id===s.id).actual),'every other room gives real area by the end of the visible transition');
    check(samples.some(s=>s.actual>old.actual+.001&&s.actual<room.actual-.001),'the real-time record captures an intermediate common-cost composition',{before:old.actual,samples,after:room.actual});
    check(samples.every((s,i)=>!i||s.actual>=samples[i-1].actual-1e-7),'the claimed room grows consistently through the sampled transition',samples);
    await snapshot('rooms-motion-claim-settled');
    await still(page,'#house',check,'house after a claim');
  }
 },
 {
  file:'works/living/the_unfinished_canopy.html',
  async exercise({page,check,snapshot}){
    const initial=await ready(page,check);
    check(initial.gestures===0&&initial.removedSegments===0,'the untouched canopy has received no intervention',initial);
    await snapshot('canopy-motion-untouched-opening');
    const openingTime=await now(page);
    await page.waitForFunction(()=>!window.__artwork.inspect().active&&!window.__artwork.inspect().pendingFrame,null,{timeout:9000});
    const rested=await read(page);
    check(rested.nodes===1870&&rested.connected&&rested.gestures===0,'the completed opening adds its remaining thirty nodes and comes to rest',{openingNodes:initial.nodes,settledNodes:rested.nodes,elapsedMs:(await now(page))-openingTime});
    await still(page,'#canopy',check,'untouched canopy');
    await snapshot('canopy-motion-untouched-settled');

    await page.locator('#light').click();await lightPoint(page,.85,.70);
    const start=await now(page),placed=await read(page);
    check(placed.gestures===1&&!placed.held&&Math.abs(placed.light.x-.85)<.01&&Math.abs(placed.light.y-.70)<.01,'the moved aperture persists while automatic growth remains released',placed);
    const samples=[];
    for(const [offset,label]of[[1200,'early-growth'],[4500,'developing-branch']]){
      await atTime(page,start,offset);
      const state=await read(page),elapsedMs=(await now(page))-start;
      check(state.nodes>rested.nodes&&state.nodes<=2400&&state.connected&&state.finite,'ordinary elapsed time creates connected growth under the new light',{elapsedMs,nodes:state.nodes,seasons:state.seasons});
      const captured=await snapshot('canopy-motion-'+label);
      samples.push({elapsedMs:(await now(page))-start,nodes:captured.nodes,hash:captured.geometryHash,active:captured.active});
    }
    await page.waitForFunction(()=>!window.__artwork.inspect().active&&!window.__artwork.inspect().pendingFrame,null,{timeout:22000});
    const settled=await read(page);
    check(settled.nodes>rested.nodes+100&&settled.nodes<=2400&&settled.connected&&settled.finite,'the new branch develops substantially and then settles',settled);
    check(settled.geometryHash!==rested.geometryHash&&samples[1].nodes>samples[0].nodes,'the real-time sequence records successive stages of a different future',{rested:rested.nodes,samples,settled:settled.nodes,elapsedMs:(await now(page))-start});
    check(settled.gestures===1&&settled.removedSegments===0,'the observed growth required only the one aperture action');
    await snapshot('canopy-motion-new-branch-settled');
    await still(page,'#canopy',check,'canopy under the new aperture');
  }
 },
 {
  file:'works/living/the_dividing_ridge.html',
  async exercise({page,check,snapshot}){
    const initial=await ready(page,check),start=await now(page),frames=[];
    for(const [offset,label]of[[0,'opening'],[320,'current-a'],[700,'current-b'],[1120,'current-c']]){
      await atTime(page,start,offset);
      const state=await read(page),frame=await fingerprint(page,'#land');
      check(state.acyclic&&state.finite&&state.discharge===10560&&state.routeHash===initial.routeHash&&JSON.stringify(state.catchments)===JSON.stringify(initial.catchments),'moving rain preserves the fixed geography and every unit of rainfall',{elapsedMs:(await now(page))-start,routeHash:state.routeHash,discharge:state.discharge,catchments:state.catchments});
      frames.push(frame);
      await snapshot('ridge-motion-'+label);
    }
    check(new Set(frames).size>=3,'actual elapsed time produces distinct current-pixel fingerprints');
    check((await read(page)).pendingFrame,'the deliberately continuing current remains scheduled while released');
    await page.locator('#hold').click();
    check((await read(page)).held,'the native hold control stops the current');
    await still(page,'#land',check,'held drainage map');
    check((await read(page)).routeHash===initial.routeHash&&(await read(page)).edits===0,'holding the current neither edits nor reroutes the terrain');
  }
 }
];
