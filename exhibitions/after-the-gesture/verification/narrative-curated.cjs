'use strict';

// Curated second encounters. These are particular readings, not solutions.
// All changes use the works' native controls; their source stays untouched.
const inspect=page=>page.evaluate(()=>window.__artwork.inspect());
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const near=(a,b,tolerance=1e-8)=>Math.abs(a-b)<=tolerance;

async function heldStart(page){
 await page.locator('#fresh').click();
 if(!(await inspect(page)).paused)await page.locator('#hold').click();
}
async function chooseBand(page,index){
 await page.locator('#bands button').nth(index).click();
}
// A range is an actual native input. Arrow presses negotiate its value without
// writing to the DOM value or calling the artwork's internal model.
async function registerAt(page,target,check){
 const input=page.locator('#register');
 await input.focus();
 for(let attempt=0;attempt<120;attempt++){
  const state=await inspect(page),value=state.values[state.selected];
  if(near(value,target))return;
  const knob=Number(await input.inputValue());
  if(near(knob,target)){
   // The displayed native value can be step-rounded while the redistributed
   // model value is slightly different. One small excursion and return makes
   // the requested registration a real native input event.
   const away=target>.96?'ArrowLeft':'ArrowRight';
   await page.keyboard.press(away);
   await page.keyboard.press(away==='ArrowLeft'?'ArrowRight':'ArrowLeft');
  }else await page.keyboard.press(knob<target?'ArrowRight':'ArrowLeft');
 }
 check(false,'the native slider reaches the curated registration',{target,state:await inspect(page)});
}

module.exports=[
 {
  file:'works/narrative/the_unsaid.html',
  async exercise({page,check,snapshot}){
   // A collective promise of a place from which departure remains possible.
   // Taking the second "a" leaves "You called it a home" untouched while
   // removing "a place" from the other speaker's private definition.
   const order=[0,1,18,19,20,21,22,25,23];
   const reading=['We','kept','a','place','where','someone','could','still','leave'];
   const invitation='Try making a promise that leaves room for departure. Notice what the private letter must give up to say it in public.';
   await heldStart(page);
   check((await inspect(page)).taken.length===0,'the second reading begins with a complete letter');
   await snapshot('unsaid-curated-00-private-letter');
   for(const index of order.slice(0,4))await page.locator('.word[data-index="'+index+'"]').click();
   let state=await inspect(page);
   check(same(state.publicWords,['We','kept','a','place'])&&!state.sealed,
    'the opening claim is authored before its qualification',state);
   check(await page.locator('.line').nth(2).textContent()==='You called it a home.'&&
    await page.locator('.line').nth(2).locator('.word.taken').count()===0,
    'the other speaker still calls it a home');
   await snapshot('unsaid-curated-01-we-kept-a-place');
   for(const index of order.slice(4))await page.locator('.word[data-index="'+index+'"]').click();
   state=await inspect(page);
   check(same(state.taken,order)&&same(state.publicWords,reading),
    'the nine-word promise preserves the exact chosen objects and order',state);
   check(state.sealed&&state.remaining===19&&state.flights===0,
    'the ninth word sets this reading with nineteen words remaining',state);
   const holes=await page.locator('.word.taken').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.index)));
   check(same(holes,[0,1,18,19,20,21,22,23,25]),
    'the private remainder records all nine particular extractions',holes);
   check(await page.locator('.line').nth(4).locator('.word.taken').count()===4,
    'the private line where someone could leave has become four absences');
   check(await page.locator('.word:not(:disabled)').count()===0,
    'this complete public promise closes further extraction');
   await snapshot('unsaid-curated-02-a-place-to-leave');
   return {
    kind:'curated second encounter',title:'The Unsaid',invitation,
    intention:'A promise of hospitality that preserves the possibility of leaving, paid for by the private letter.',
    reading:reading.join(' '),sourceWordOrder:order,state
   };
  }
 },
 {
  file:'works/narrative/parallax_commons.html',
  async exercise({page,check,snapshot}){
   // The top carries "I kept"; the lower bands answer "through me".
   // The room/road and you/first bands are held at equal registration, so the
   // chosen reading remains disputed after the sheet is completely kept.
   const target=[-.8,-.4,0,.4,.8,0],order=[0,4,1,3,2,5];
   const invitation='Let “I kept” and “through me” share one sheet. Leave the room, the road and the final address in dispute, even after every band is kept.';
   await page.locator('#fresh').click();
   let state=await inspect(page);
   check(state.fixed.every(v=>!v)&&!state.complete,'the second optical reading starts unbound',state);
   await snapshot('parallax-curated-00-unbound-voices');
   const opening=state.values.slice(),commitments=[];
   for(const index of order){
    await chooseBand(page,index);
    const before=await inspect(page);
    await registerAt(page,target[index],check);
    state=await inspect(page);
    check(near(state.values[index],target[index]),
     'band '+(index+1)+' reaches its intended partial view',state);
    check(Math.abs(state.sum)<1e-10&&commitments.every(c=>state.values[c.index]===c.value),
     'negotiation preserves the common allowance and earlier commitments',state);
    if(index===4){
     check(state.values[0]===opening[0]&&[1,2,3,5].some(i=>Math.abs(state.values[i]-before.values[i])>.1),
      'making ME legible changes the unbound bands while the kept I stays exact',{before,after:state});
    }
    await page.locator('#keep').click();
    state=await inspect(page);
    commitments.push({index,value:state.values[index]});
    check(state.fixed[index]&&state.fixedAt[index]===state.values[index],
     'the chosen view remains as a commitment in band '+(index+1),state);
    if(commitments.length===2)await snapshot('parallax-curated-01-i-and-me-kept');
   }
   state=await inspect(page);
   check(state.complete&&state.fixed.every(Boolean)&&state.values.every((v,i)=>near(v,target[i])),
    'the final sheet retains the intended six-way registration',state);
   check(state.values.every(v=>Math.abs(v)<.99)&&near(state.values[2],0)&&near(state.values[5],0),
    'the room-road and final-address bands remain mixed without extreme registrations',state);
   check(state.autonomousMotion===false&&!state.pendingFrame,
    'the negotiated optical reading remains still',state);
   await snapshot('parallax-curated-02-i-kept-through-me');
   return {
    kind:'curated second encounter',title:'Parallax Commons',invitation,
    intention:'Shelter claimed in the upper bands is answered by passage through a person in the lower bands; the disputed nouns and addressee remain mixed.',
    registrations:state.values,keptOrder:order.map(i=>i+1),state
   };
  }
 },
 {
  file:'works/narrative/rooms_for_leaving.html',
  async exercise({page,check,snapshot}){
   // Hall -> Music room -> Window room -> Roof garden, then a voluntary Stay.
   // Entering the garden cuts off the untouched Vestibule. The Archive remains
   // reachable: this sacrifices welcome rather than the long route's dates.
   const invitation='Go toward daylight through music and distance. Stay in the roof garden with a door still open, and notice which untouched room can no longer receive you.';
   await heldStart(page);
   let state=await inspect(page);
   check(state.current===7&&same(state.path,[7]),'the second walk begins in the Hall',state);
   await snapshot('rooms-curated-00-before-the-walk');
   await page.getByRole('button',{name:'Cross to Music room',exact:true}).click();
   await page.getByRole('button',{name:'Cross to Window room',exact:true}).click();
   state=await inspect(page);
   check(same(state.path,[7,4,5])&&same(state.available,[2,8]),
    'at the Window room both the garden and the Vestibule are still offered',state);
   check(state.reachable.includes(6)&&state.reachable.includes(8),
    'the Archive and Vestibule remain possible before the next crossing',state);
   await snapshot('rooms-curated-01-distance-before-welcome');
   await page.getByRole('button',{name:'Cross to Roof garden',exact:true}).click();
   state=await inspect(page);
   check(state.current===2&&same(state.available,[1])&&!state.ended,
    'the garden offers a remaining Stair threshold',state);
   check(!state.visited.includes(8)&&!state.reachable.includes(8)&&state.reachable.includes(6),
    'the untouched Vestibule is sacrificed while the Archive remains reachable',state);
   await page.locator('#stay').focus();
   await page.keyboard.press('Enter');
   state=await inspect(page);
   const account=await page.locator('#walk li').allTextContents();
   check(state.ended&&state.ending==='stayed'&&same(state.path,[7,4,5,2]),
    'the short route ends by choosing to stay, not by exhausting its doors',state);
   check(same(account,['Hall — carried elsewhere','Music room — carried silence','Window room — carried distance','Roof garden — chose to stay']),
    'the complete text account preserves this distinct ordered memory',account);
   check((await page.locator('#walkEnd').textContent()).includes('Vestibule remains untouched and unreachable from here.'),
    'the untouched room is named without pretending it was carried');
   if(await page.locator('details').getAttribute('open')===null){
    await page.locator('summary').focus();await page.keyboard.press('Enter');
   }
   await snapshot('rooms-curated-02-weather-without-welcome');
   return {
    kind:'curated second encounter',title:'Rooms for Leaving',invitation,
    intention:'Choose the open weather while retaining another path, after welcome has quietly become unreachable.',
    route:['Hall','Music room','Window room','Roof garden'],
    sacrificedUntouchedRoom:'Vestibule',stillReachableRoom:'Archive',state
   };
  }
 }
];

