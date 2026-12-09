'use strict';

// Browser replay for the three narrative works. This module only uses real
// Playwright pointer/keyboard controls plus read-only DOM/artwork inspection.
const inspect=page=>page.evaluate(()=>window.__artwork.inspect());
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bitmap=page=>page.locator('canvas').evaluate(c=>c.toDataURL());
const noOverflow=async(page,check,label)=>{
 const measure=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
 check(measure.scroll<=measure.width+1,label,measure);
};
const setHeld=async(page,wanted)=>{
 const s=await inspect(page);
 if(s.paused!==wanted)await page.locator('#hold').click();
};
const quiet=async(page,check,label)=>{
 const before=await inspect(page);
 await page.waitForTimeout(140);
 const after=await inspect(page);
 check(after.pendingFrame===false,label+' has no queued frame',after);
 if('frames' in before)check(before.frames===after.frames,label+' does not advance',after);
};
// setViewportSize can resolve before the page's resize event and canvas redraw.
// Observe actual layout completion before taking a still-image baseline.
const layoutReady=async page=>{
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.waitForFunction(()=>{
  const canvas=document.querySelector('canvas');
  if(!canvas)return true;
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,canvas.id==='house'?1.6:1.75);
  const width=Math.max(1,Math.round(rect.width*dpr));
  const height=canvas.id==='house'?Math.max(1,Math.round(rect.height*dpr)):width;
  return canvas.width===width&&canvas.height===height;
 },{},{timeout:5000});
};
const resizePreserves=async(page,check,projection,width=280,height=568)=>{
 const before=projection(await inspect(page)),current=page.viewportSize(),target={width,height};
 // A second mobile witness must resize, even when the requested portrait size
 // happens to match the original viewport.
 if(current.width===width&&current.height===height)target.width=width===320?390:320;
 check(target.width!==current.width||target.height!==current.height,'resize witness changes the actual viewport',{current,target});
 await page.setViewportSize(target);
 await layoutReady(page);
 const after=projection(await inspect(page));
 check(equal(before,after),'resize preserves authored state',{before,after});
 await noOverflow(page,check,'narrow layout has no horizontal page overflow');
};

module.exports=[
{
 file:'works/narrative/the_unsaid.html',
 async exercise({page,check,snapshot}){
  const viewport=page.viewportSize();
  await page.locator('#fresh').click();
  check((await inspect(page)).wordCount===28,'the private letter has 28 word objects');
  check(await page.locator('.word').count()===28,'all 28 source words are native controls');
  await noOverflow(page,check,'initial letter has no horizontal page overflow');
  await snapshot('the-unsaid-opening');
  await setHeld(page,true);
  const longOrder=[27,21,5,11,7,22,20,19,23];
  for(const index of longOrder)await page.locator('.word[data-index="'+index+'"]').click();
  let s=await inspect(page);
  check(equal(s.taken,longOrder),'chosen public word order survives exactly',s);
  check(s.sealed&&s.taken.length===9,'ninth word seals the reading',s);
  check(await page.locator('.word.taken').count()===9,'every chosen word leaves a source hole');
  check(await page.locator('.word:not(:disabled)').count()===0,'sealed letter rejects further extraction');
  check(await page.locator('.public-token.in-transit').count()===0,'held words are immediately visible');
  const publicWords=await page.locator('.public-token').allTextContents();
  check(equal(publicWords,['expected','someone','until','called','street','could','where','place','leave']),'long-word composition retains its authored tokens',publicWords);
  await snapshot('the-unsaid-nine-long-words');
  await resizePreserves(page,check,s=>({taken:s.taken,sealed:s.sealed}));
  const extents=await page.evaluate(()=>{
   const poster=document.querySelector('.poster').getBoundingClientRect(),source=document.querySelector('.manuscript').getBoundingClientRect();
   const tokens=[...document.querySelectorAll('.public-token')].map(x=>{const r=x.getBoundingClientRect();return {text:x.textContent,left:r.left,right:r.right,top:r.top,bottom:r.bottom}});
   const words=[...document.querySelectorAll('.word')].map(x=>x.getBoundingClientRect().right);
   return {poster:{left:poster.left,right:poster.right,top:poster.top,bottom:poster.bottom},sourceRight:source.right,rightmostWord:Math.max(...words),tokens};
  });
  check(extents.tokens.every(r=>r.left>=extents.poster.left-2&&r.right<=extents.poster.right+2&&r.top>=extents.poster.top&&r.bottom<=extents.poster.bottom),'all long public words fit their sheet',extents);
  check(extents.rightmostWord<=extents.sourceRight+1,'private manuscript fits at narrow width',extents);
  await snapshot('the-unsaid-narrow-long-reading');
  await page.setViewportSize(viewport);
  await layoutReady(page);
  await page.locator('#fresh').focus();
  await page.keyboard.press('Space');
  check((await inspect(page)).taken.length===0,'focused Fresh keeps native Space activation');
  await page.locator('.word[data-index="10"]').focus();
  await page.keyboard.press('Enter');
  check(equal((await inspect(page)).taken,[10]),'focused source word keeps native Enter activation');
  await page.keyboard.press('ArrowRight');
  const next=await page.evaluate(()=>Number(document.activeElement.dataset.index));
  check(Number.isInteger(next)&&next!==10,'taking a focused word retains focus among the remaining source words',{next});
  await page.keyboard.press('Space');
  check(equal((await inspect(page)).taken,[10,next]),'arrow selection and native Space preserve choice order');
  await page.locator('#seal').focus();
  await page.keyboard.press('Enter');
  check((await inspect(page)).sealed,'focused Seal performs one native activation');
  await page.locator('#fresh').click();
  await setHeld(page,false);
  await page.locator('.word[data-index="7"]').click();
  await page.waitForTimeout(90);
  await page.locator('#hold').click();
  const frozen=await inspect(page);
  await page.waitForTimeout(160);
  const still=await inspect(page);
  check(still.paused&&still.frames===frozen.frames&&!still.pendingFrame,'Hold freezes an in-flight word',still);
  await page.locator('#hold').click();
  await page.waitForFunction(()=>window.__artwork.inspect().flights===0,{},{timeout:6000});
  check(await page.locator('.public-token.in-transit').count()===0,'Resume reveals the chosen public word');
  await quiet(page,check,'settled typography');
  await page.locator('#fresh').click();
  await setHeld(page,false);
  await page.locator('.word[data-index="21"]').click();
  await page.waitForTimeout(80);
  await setHeld(page,true);
  await resizePreserves(page,check,s=>({taken:s.taken,sealed:s.sealed}),390,844);
  check((await inspect(page)).flights===0&&await page.locator('.public-token.in-transit').count()===0,'resize settles a suspended flight without losing its word');
  await page.setViewportSize(viewport);
  await layoutReady(page);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(60);
  check((await inspect(page)).paused,'live reduced-motion preference holds travel');
  await page.locator('#fresh').click();
  for(const index of [10,22,25,26,27])await page.locator('.word[data-index="'+index+'"]').click();
  await page.locator('#seal').click();
  check(equal((await inspect(page)).publicWords,['You','could','still','be','expected']),'a distinct five-word reading can be authored');
  await snapshot('the-unsaid-another-reading');
 }
},
{
 file:'works/narrative/parallax_commons.html',
 async exercise({page,check,snapshot}){
  const viewport=page.viewportSize();
  await page.locator('#fresh').click();
  await noOverflow(page,check,'initial optical layout has no horizontal overflow');
  await snapshot('parallax-commons-opening');
  let opening=await inspect(page),beforeBitmap=await bitmap(page);
  const range=page.locator('#register');
  await range.focus();
  await page.keyboard.press('End');
  let s=await inspect(page);
  check(s.values[0]>.9,'native range End shifts selected band',s);
  check(s.values.some((v,i)=>i>0&&Math.abs(v-opening.values[i])>.01),'other unbound bands pay for the shift',s);
  check(Math.abs(s.sum)<1e-10&&s.values.every(v=>v>=-1-1e-10&&v<=1+1e-10),'range redistribution conserves its allowance',s);
  check((await bitmap(page))!==beforeBitmap,'changing registration changes actual canvas pixels');
  await page.keyboard.press('Home');
  await page.locator('#print').scrollIntoViewIfNeeded();
  const box=await page.locator('#print').boundingBox();
  const x=box.x+box.width*.4,y=box.y+box.height*(77+61)/900;
  const prior=(await inspect(page)).values[0];
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+box.width*.15,y,{steps:8});
  await page.mouse.up();
  s=await inspect(page);
  check(s.values[0]>prior+.05,'real pointer drag changes the selected optical band',s);
  check(Math.abs(s.sum)<1e-10,'pointer registration remains conserved',s);
  await page.locator('#keep').focus();
  await page.keyboard.press('Space');
  s=await inspect(page);
  check(s.fixed[0]&&s.fixed.filter(Boolean).length===1,'focused Keep retains native Space activation',s);
  const fixed=s.values[0];
  await range.focus();
  await page.keyboard.press('End');
  s=await inspect(page);
  check(s.values[0]===fixed&&s.fixedAt[0]===fixed,'later gestures cannot change a kept view',s);
  await page.locator('#keep').click();
  await snapshot('parallax-commons-two-kept-views');
  await resizePreserves(page,check,s=>({values:s.values,fixed:s.fixed,selected:s.selected}));
  await snapshot('parallax-commons-narrow-kept-views');
  await page.setViewportSize(viewport);
  await layoutReady(page);
  for(let i=0;i<4;i++){
   s=await inspect(page);
   if(s.complete)break;
   await range.focus();
   await page.keyboard.press(i%2?'End':'Home');
   await page.locator('#keep').click();
   const next=await inspect(page);
   check(Math.abs(next.sum)<1e-10&&next.fixed.every((yes,j)=>!yes||next.values[j]===next.fixedAt[j]),'each kept band remains exact after subsequent decisions',next);
  }
  s=await inspect(page);
  check(s.complete&&s.fixed.every(Boolean),'six deliberate keeps close the reading',s);
  check(await range.isDisabled()&&await page.locator('#keep').isDisabled(),'completed sheet disables further mutation');
  const image=await bitmap(page),draws=s.draws;
  await page.waitForTimeout(180);
  check((await bitmap(page))===image&&(await inspect(page)).draws===draws,'completed optical print remains pixel-identical and clock-free');
  await snapshot('parallax-commons-kept-sheet');
  await page.locator('#fresh').focus();
  await page.keyboard.press('Enter');
  s=await inspect(page);
  check(!s.complete&&s.fixed.every(v=>!v)&&equal(s.values,[-.8,.64,-.46,.76,-.58,.44]),'focused Unbind native Enter restores exact registration',s);
  await page.locator('#bands button').nth(2).focus();
  await page.keyboard.press('Enter');
  check((await inspect(page)).selected===2&&(await inspect(page)).fixed.filter(Boolean).length===0,'native band selection does not accidentally keep it');
  await page.keyboard.press('ArrowRight');
  s=await inspect(page);
  check(s.values[2]>-.46,'arrow shift works from a focused band button',s);
  await page.locator('#print').focus();
  await page.keyboard.press('4');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('k');
  check((await inspect(page)).fixed[3],'number, arrow and Keep shortcuts act on the requested band');
 }
},
{
 file:'works/narrative/rooms_for_leaving.html',
 async exercise({page,check,snapshot}){
  const viewport=page.viewportSize();
  await page.locator('#fresh').click();
  let s=await inspect(page);
  check(s.current===7&&equal(s.available,[4,6,8]),'the hall offers three distinct thresholds',s);
  await noOverflow(page,check,'initial house layout has no horizontal overflow');
  await snapshot('rooms-for-leaving-opening');
  await setHeld(page,true);
  const initialBitmap=await bitmap(page);
  await page.locator('#house').scrollIntoViewIfNeeded();
  const box=await page.locator('#house').boundingBox(),mobile=viewport.width<=800;
  const W=mobile?720:1100,H=mobile?750:780,cx=mobile?360:550,cy=mobile?164:142,uy=mobile?59:83;
  const scale=Math.min(box.width/W,box.height/H),ox=(box.width-W*scale)/2,oy=(box.height-H*scale)/2;
  const doorX=box.x+ox+cx*scale,doorY=box.y+oy+(cy+2*uy)*scale;
  await page.mouse.move(doorX,doorY);await page.mouse.down();await page.mouse.move(doorX+box.width*.12,doorY+box.height*.08,{steps:5});await page.mouse.up();
  check((await inspect(page)).current===7&&(await inspect(page)).path.length===1,'a drag across the house does not accidentally consume a room');
  await page.mouse.click(doorX,doorY);
  s=await inspect(page);
  check(s.current===4&&equal(s.path,[7,4]),'clicking the visible neighbouring room crosses its threshold',s);
  check((await bitmap(page))!==initialBitmap,'crossing changes actual architectural pixels');
  await setHeld(page,false);
  await page.getByRole('button',{name:'Cross to Stair',exact:true}).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(80);
  await setHeld(page,true);
  const held=await inspect(page);
  await page.waitForTimeout(150);
  s=await inspect(page);
  check(s.paused&&s.frames===held.frames&&!s.pendingFrame,'Hold freezes a crossing',s);
  await page.getByRole('button',{name:'Cross to Attic',exact:true}).click();
  s=await inspect(page);
  check(equal(s.path,[7,4,1,0])&&s.transition===null,'a deliberate held crossing settles the prior transition and advances',s);
  check(equal(s.available,[3]),'the voluntary endpoint still offers a Kitchen threshold',s);
  await page.locator('#stay').focus();
  await page.keyboard.press('Space');
  s=await inspect(page);
  check(s.ended&&s.ending==='stayed','native Stay ends a voluntary route while an unchosen threshold remains',s);
  check((await page.locator('#after').textContent()).includes('You chose to stay. One threshold remains open.'),'the visible ending identifies a deliberate stay');
  check(equal(await page.locator('#walk li').allTextContents(),['Hall — carried elsewhere','Music room — carried silence','Stair — carried weight','Attic — chose to stay']),'the ordered text walk preserves carried order and voluntary ending');
  check((await page.locator('#walkEnd').textContent()).includes('One threshold remains open.'),'the text account retains the unchosen open threshold');
  await page.locator('summary').focus();await page.keyboard.press('Enter');
  check(await page.locator('details').getAttribute('open')!==null,'the complete text walk opens with native keyboard activation');
  await snapshot('rooms-for-leaving-a-chosen-stay');
  await page.locator('#fresh').focus();
  await page.keyboard.press('Enter');
  s=await inspect(page);
  check(s.current===7&&s.visited.length===0&&!s.ended,'focused Enter again retains native activation',s);
  const route=[4,3,0,1,2,5,8],names={4:'Music room',3:'Kitchen',0:'Attic',1:'Stair',2:'Roof garden',5:'Window room',8:'Vestibule'};
  for(const dest of route){
   await page.getByRole('button',{name:'Cross to '+names[dest],exact:true}).click();
   s=await inspect(page);
   check(s.current===dest,'crossed the chosen next threshold '+names[dest],s);
   check(new Set(s.path).size===s.path.length&&s.path.length===s.visited.length+1,'crossing keeps route and removed rooms consistent',s);
   if(dest===0)check(!s.reachable.includes(6)&&!s.visited.includes(6),'leaving Kitchen makes the untouched Archive inaccessible',s);
  }
  s=await inspect(page);
  check(s.ended&&s.current===8&&s.available.length===0&&s.ending==='no-doors','the alternative route reaches a genuine dead end',s);
  check(await page.locator('#doors button').count()===0,'dead-end room offers no false threshold');
  check((await page.locator('#after').textContent()).includes('No open threshold remains. Archive remains untouched and unreachable from here.'),'the visible dead end accurately names the untouched Archive');
  check(await page.locator('#walk li').last().textContent()==='Vestibule — no open threshold remains','the text walk distinguishes a forced endpoint from choosing to stay');
  check((await page.locator('#walk li').allTextContents()).every(line=>!line.startsWith('Archive')),'the unvisited Archive is never presented as a carried or entered room');
  check((await page.locator('#walkEnd').textContent()).includes('The route ended with no open threshold.'),'the text account states the forced reason for ending');
  await snapshot('rooms-for-leaving-the-remaining-room');
  await resizePreserves(page,check,s=>({current:s.current,path:s.path,visited:s.visited,ended:s.ended}));
  await snapshot('rooms-for-leaving-narrow-ending');
  await page.setViewportSize(viewport);
  await layoutReady(page);
  const stable=await bitmap(page);
  await quiet(page,check,'completed house');
  check((await bitmap(page))===stable,'completed house stays pixel-identical');
  await page.locator('#fresh').click();
  await page.locator('#house').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  s=await inspect(page);
  check(s.current===6,'focused canvas arrow and Enter choose Archive rather than default Music room',s);
  await page.keyboard.press('s');
  check((await inspect(page)).ended,'Stay shortcut ends the keyboard-authored walk');
  await page.keyboard.press('n');
  check((await inspect(page)).current===7,'New-walk shortcut restores the hall');
 }
}
];
