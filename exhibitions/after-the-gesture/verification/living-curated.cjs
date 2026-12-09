'use strict';

// Deliberate second encounters, made only with existing visitor controls.
// These are repeatable playthroughs, not runtime presets or saved model injection.
const read=page=>page.evaluate(()=>window.__artwork.inspect());
async function begin(page){
 await page.waitForFunction(()=>window.__artwork);
 if(!(await read(page)).held)await page.locator('#hold').click();
 await page.locator('#fresh').click();await page.waitForTimeout(90);
}
async function point(page,id,kind,x,y){
 const canvas=page.locator(id);await canvas.scrollIntoViewIfNeeded();const r=await canvas.boundingBox();
 if(kind==='ridge'){
  const p=Math.max(14,Math.min(r.width,r.height)*.038),bottom=Math.max(63,Math.min(90,r.height*.12));
  return{x:r.x+p+x*(r.width-2*p),y:r.y+p+y*(r.height-p-bottom)};
 }
 const p=kind==='rooms'?Math.max(15,Math.min(r.width,r.height)*.042):Math.max(18,Math.min(r.width,r.height)*.047);
 return{x:r.x+p+x*(r.width-2*p),y:r.y+p+y*(r.height-2*p)};
}
async function roomAct(page,tool,id){
 await page.locator('#'+tool).click();
 const state=await read(page),room=state.shares.find(s=>s.id===id);
 if(!room)throw new Error('The chosen room no longer exists');
 const p=await point(page,'#house','rooms',room.cx,room.cy);await page.mouse.click(p.x,p.y);await page.waitForTimeout(70);
}
async function canopyCut(page,a,b){
 const p=await point(page,'#canopy','canopy',a[0],a[1]),q=await point(page,'#canopy','canopy',b[0],b[1]);
 await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(q.x,q.y,{steps:20});await page.mouse.up();await page.waitForTimeout(90);
}

async function ridgeStroke(page,tool,a,b){
 await page.locator('#'+tool).click();
 const p=await point(page,'#land','ridge',a[0],a[1]),q=await point(page,'#land','ridge',b[0],b[1]);
 await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(q.x,q.y,{steps:24});await page.mouse.up();await page.waitForTimeout(90);
}

module.exports=[
 {
  file:'works/living/borrowed_rooms.html',
  invitation:'Grant a room space, then divide it. Follow the walls that move elsewhere.',
  // First concentrate the floor in two unequal centres. Then leave new walls
  // inside the larger claim and at its distant edge, keeping every room inhabitable.
  async exercise({page,check,snapshot}){
   await begin(page);
   for(let i=0;i<4;i++)await roomAct(page,'grant',6);
   for(let i=0;i<2;i++)await roomAct(page,'grant',13);
   const concentrated=await read(page);
   check(concentrated.changes===6&&concentrated.rooms===20&&concentrated.minimumArea>.02,'two chosen centres grow within a still-inhabitable common floor',concentrated);
   check(concentrated.shares.find(s=>s.id===6).actual>.18&&concentrated.shares.find(s=>s.id===13).actual>.10,'the two centres visibly carry unequal claims');
   await snapshot('rooms-curated-two-centres');

   await roomAct(page,'divide',6);
   await roomAct(page,'grant',6);
   const divided=await read(page);
   check(divided.rooms===21&&divided.divisions===1&&divided.shares.find(s=>s.id===20).actual>.08,'the large claim now contains a real internal division',divided);
   await snapshot('rooms-curated-an-internal-street');

   await roomAct(page,'divide',18);
   const final=await read(page),areas=final.shares.map(s=>s.actual);
   check(final.rooms===22&&final.divisions===2&&final.changes===9,'the final plan retains both new walls',final);
   check(final.finite&&final.minimumArea>.01&&final.maxError<.00015&&Math.abs(final.area-1)<1e-8,'the unequal plan remains finite complete and inhabitable',final);
   check(Math.max(...areas)/Math.min(...areas)>6,'the finished plan contains visibly different scales of room');
   await snapshot('rooms-curated-an-unequal-house');
  }
 },
 {
  file:'works/living/the_unfinished_canopy.html',
  invitation:'Prune an outer limb. Move the light away from its ghost and give the tree a little time.',
  // Cut a smaller upper limb, then place the new opportunity near the lower-left
  // base. The old gap remains part of the image while a second centre develops.
  async exercise({page,check,snapshot}){
   await begin(page);const initial=await read(page);
   await page.locator('#prune').click();
   await canopyCut(page,[.55,.37],[.68,.42]);
   const cut=await read(page);
   check(cut.removedSegments>100&&cut.removedSegments<700&&cut.nodes>initial.nodes*.6,'one peripheral loss preserves most of the authored crown',cut);
   check(cut.connected&&cut.finite&&cut.unspentTargets===initial.unspentTargets,'the gap keeps its spent opportunities and a living connected root');
   await snapshot('canopy-curated-a-place-left-empty');

   await page.locator('#light').click();
   const p=await point(page,'#canopy','canopy',.12,.82);await page.mouse.click(p.x,p.y);await page.waitForTimeout(90);
   const early=await read(page);
   check(early.gestures===2&&early.nodes>cut.nodes&&Math.abs(early.light.x-.12)<.01&&Math.abs(early.light.y-.82)<.01,'a lower aperture starts a different direction with one ordinary action',early);
   await snapshot('canopy-curated-attention-below');

   for(let i=0;i<3;i++)await page.locator('#season').click();
   await page.waitForTimeout(90);const later=await read(page);
   check(later.nodes>cut.nodes+200&&later.nodes<=2400&&later.connected&&later.finite,'time gives the lower branch a substantial connected presence',later);
   check(later.removedSegments===cut.removedSegments&&later.geometryHash!==initial.geometryHash,'new growth leaves the earlier gap and its record intact');
   await snapshot('canopy-curated-a-second-centre');
  }
 },
 {
  file:'works/living/the_dividing_ridge.html',
  invitation:'Cut near an outfall, then raise a ridge across the new river. Follow its abandoned channels.',
  // First capture the central river eastward. Raise a cross-ridge below it to
  // restore much of the southern catchment, then open the western divide.
  // The final unequal geography carries the abandoned routes of both earlier claims.
  async exercise({page,check,snapshot}){
   await begin(page);const initial=await read(page);
   await ridgeStroke(page,'cut',[.85,.98],[.61,.75]);
   const captured=await read(page);
   check(captured.edits===1&&captured.catchments[2]>initial.catchments[2]+2000&&captured.catchments[1]<initial.catchments[1]-2000,'a cut captures the central river for the east outfall',captured);
   check(captured.finite&&captured.acyclic&&captured.discharge===captured.rain&&captured.scarCount>100,'the new catchment conserves the rain and leaves a substantial earlier trace');
   await snapshot('ridge-curated-an-eastward-capture');

   await ridgeStroke(page,'raise',[.37,.61],[.76,.73]);
   const barrier=await read(page);
   check(barrier.edits===2&&barrier.catchments[1]>captured.catchments[1]+1500&&barrier.catchments[2]<captured.catchments[2]-1500,'a lower cross-ridge returns much of the captured basin southward',barrier);
   check(barrier.finite&&barrier.acyclic&&barrier.discharge===initial.rain&&barrier.scarCount>captured.scarCount&&barrier.routeHash!==captured.routeHash,'the barrier makes another geography without erasing the first intervention');
   await snapshot('ridge-curated-a-barrier-and-a-trace');

   await ridgeStroke(page,'cut',[.20,.93],[.35,.75]);
   const final=await read(page);
   check(final.edits===3&&final.catchments[0]>barrier.catchments[0]+2500&&final.catchments[1]<barrier.catchments[1]-2500,'a western opening captures the territory that the barrier had recovered',final);
   check(final.finite&&final.acyclic&&final.discharge===10560&&final.held&&final.scarCount>barrier.scarCount,'all three histories remain within one finite held drainage map',final);
   check(final.catchments[2]>initial.catchments[2]+250&&final.routeHash!==initial.routeHash,'the eastern claim still differs from the original geography');
   await snapshot('ridge-curated-three-histories');
  }
 }
];
