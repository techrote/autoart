'use strict';

// Real-clock temporal review. No source mutation, fake time, animation-speed
// change, or direct artwork state write is used. Sample timing is evidence,
// not a promise that a busy capture host will catch every transition phase.
const inspect=page=>page.evaluate(()=>window.__artwork.inspect());
const now=page=>page.evaluate(()=>performance.now());
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

async function until(page,start,targetMs){
 const remaining=targetMs-(await now(page)-start);
 if(remaining>0)await page.waitForTimeout(remaining);
}
async function allowMotion(page,check){
 check(!(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)),
  'temporal witness starts with no reduced-motion preference');
 await page.locator('#fresh').click();
 if((await inspect(page)).paused)await page.locator('#hold').click();
 check(!(await inspect(page)).paused,'motion is permitted by an actual native control');
}
async function record(page,check,snapshot,label,start,read,valid){
 const before=await read(page,start);
 await snapshot(label);
 const after=await read(page,start);
 check(valid(before)&&valid(after),label+' preserves the committed meaning',{before,after});
 return {label,before,after};
}
function assessment(check,title,samples,inMotion,changed,questions){
 const active=samples.filter(s=>inMotion(s.before)&&inMotion(s.after));
 const boundaries=samples.filter(s=>inMotion(s.before)!==inMotion(s.after));
 const positions=active.map(s=>changed(s.before)).filter(Boolean);
 const distinct=new Set(positions.map(x=>JSON.stringify(x))).size;
 const result={
  title,
  sampleCount:samples.length,
  activeSampleCount:active.length,
  boundarySampleCount:boundaries.length,
  distinctRecordedPositions:distinct,
  sampling:active.length>=2&&distinct>=2?'sufficient':'inconclusive',
  visualJudgment:'Pending inspection of these actual temporal frames.',
  questions,
  note:'Only captures bracketed by two moving states count as guaranteed active samples. A capture crossing arrival is recorded separately. Inconclusive timing is not an artwork failure. The artwork clock was neither stopped nor slowed.',
  frames:samples.map(s=>({
   label:s.label,fromMs:s.before.elapsedMs,toMs:s.after.elapsedMs,
   before:s.before.state,after:s.after.state
  }))
 };
 // This records the assessment, including an explicit inconclusive outcome.
 // It does not turn timing sufficiency into an assertion of artistic quality.
 check(true,title+' temporal sampling: '+result.sampling,result);
 return result;
}

async function typography(page,start){
 return page.evaluate(start=>{
  const box=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
  return {
   elapsedMs:performance.now()-start,state:window.__artwork.inspect(),
   holes:[...document.querySelectorAll('.word.taken')].map(n=>Number(n.dataset.index)),
   publicWords:[...document.querySelectorAll('.public-token')].map(n=>n.textContent),
   targets:[...document.querySelectorAll('.public-token')].map(n=>({
    text:n.textContent,hidden:n.classList.contains('in-transit'),box:box(n)
   })),
   flights:[...document.querySelectorAll('.flight')].map(n=>({
    text:n.textContent,box:box(n),opacity:getComputedStyle(n).opacity,
    transform:getComputedStyle(n).transform
   }))
  };
 },start);
}
async function house(page,start){
 return page.evaluate(start=>({
  elapsedMs:performance.now()-start,state:window.__artwork.inspect(),
  room:document.querySelector('#roomName').textContent,
  prose:document.querySelector('#story').textContent,
  after:document.querySelector('#after').textContent,
  itinerary:[...document.querySelectorAll('#walk li')].map(n=>n.textContent),
  doors:[...document.querySelectorAll('#doors button')].map(n=>({
   name:n.getAttribute('aria-label'),disabled:n.disabled
  }))
 }),start);
}

module.exports=[
 {
  file:'works/narrative/the_unsaid.html',
  async exercise({page,check,snapshot}){
   await allowMotion(page,check);
   const before=await inspect(page);
   check(before.taken.length===0&&before.flights===0,'the temporal reading begins with the whole letter',before);
   await snapshot('unsaid-motion-00-before');
   await page.locator('.word[data-index="10"]').focus();
   await page.keyboard.press('Enter');
   const start=await now(page),samples=[];
   const valid=s=>same(s.state.taken,[10])&&same(s.holes,[10])&&same(s.publicWords,['You']);
   let current=await typography(page,start);
   check(valid(current),'native Enter commits one chosen word before its travel finishes',current);
   for(const [label,ms] of [
    ['unsaid-motion-01-departure',55],
    ['unsaid-motion-02-crossing',250],
    ['unsaid-motion-03-approach',475]
   ]){
    await until(page,start,ms);
    samples.push(await record(page,check,snapshot,label,start,typography,valid));
   }
   await until(page,start,900);
   await page.waitForFunction(()=>window.__artwork.inspect().flights===0,{},{timeout:6000});
   samples.push(await record(page,check,snapshot,'unsaid-motion-04-arrival',start,typography,valid));
   current=await typography(page,start);
   check(current.state.flights===0&&current.targets.length===1&&!current.targets[0].hidden,
    'the travelling word becomes one visible public word without a duplicate or loss',current);
   const frames=current.state.frames;
   await page.waitForTimeout(180);
   const still=await inspect(page);
   check(still.frames===frames&&!still.pendingFrame,'the typography rests after arrival without being paused',still);
   return assessment(check,'The Unsaid',samples,
    s=>s.state.flights>0,
    s=>s.flights[0]?.box,
    [
     'Can the eye connect the dark source hole, moving word and receiving position?',
     'Does the moving word remain readable while crossing the pale paper?',
     'Does the arrival feel like a change of typographic register rather than a detached decorative sprite?',
     'Is the settled word visibly the same chosen object, with no residual moving duplicate?'
    ]);
  }
 },
 {
  file:'works/narrative/rooms_for_leaving.html',
  async exercise({page,check,snapshot}){
   await allowMotion(page,check);
   let state=await inspect(page);
   check(state.current===7&&same(state.path,[7])&&state.transition===null,
    'the temporal walk starts in the intact Hall',state);
   await snapshot('rooms-motion-00-before');
   await page.locator('#house').focus();
   await page.keyboard.press('Enter');
   const start=await now(page),samples=[];
   const valid=s=>s.state.current===4&&same(s.state.path,[7,4])&&same(s.state.visited,[7])&&
    same(s.itinerary,['Hall — carried elsewhere','Music room — here now']);
   let current=await house(page,start);
   check(valid(current),'native crossing commits the departed Hall and Music room in one itinerary',current);
   for(const [label,ms] of [
    ['rooms-motion-01-departure',70],
    ['rooms-motion-02-fold',350],
    ['rooms-motion-03-approach',690]
   ]){
    await until(page,start,ms);
    samples.push(await record(page,check,snapshot,label,start,house,valid));
   }
   await until(page,start,1180);
   await page.waitForFunction(()=>window.__artwork.inspect().transition===null,{},{timeout:6000});
   samples.push(await record(page,check,snapshot,'rooms-motion-04-arrival',start,house,valid));
   current=await house(page,start);
   check(current.state.transition===null&&same(current.state.available,[1,3,5])&&
    current.doors.length===3&&current.doors.every(d=>!d.disabled),
    'arrival reveals the actual next thresholds while the Hall remains unavailable',current);
   const frames=current.state.frames;
   await page.waitForTimeout(180);
   state=await inspect(page);
   check(state.frames===frames&&!state.pendingFrame,'the house rests after crossing without being held',state);
   return assessment(check,'Rooms for Leaving',samples,
    s=>s.state.transition!==null,
    s=>s.state.transition?{progress:s.state.transition.progress}:null,
    [
     'Can the eye follow the visitor from Hall to Music room?',
     'Does the vacated floor read as folding away rather than merely blinking out?',
     'Is the relationship between the folding Hall, its dark trace and the new carried envelope legible?',
     'Do the narrative and offered doors feel synchronized with the finite crossing?'
    ]);
  }
 }
];
