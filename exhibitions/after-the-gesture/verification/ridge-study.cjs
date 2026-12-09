'use strict';
// Isolated comparison study only; this file is not part of the nine-work delivery.
// Parent supplies a loaded actual browser page and the ordinary QA helpers.
const read=page=>page.evaluate(()=>window.__artwork.inspect());
async function drag(page,a,b){
  const canvas=page.locator('#land');await canvas.scrollIntoViewIfNeeded();const r=await canvas.boundingBox();
  const p=Math.max(14,Math.min(r.width,r.height)*.038),bottom=Math.max(63,Math.min(90,r.height*.12));
  const point=([x,y])=>({x:r.x+p+x*(r.width-2*p),y:r.y+p+y*(r.height-p-bottom)});
  const u=point(a),v=point(b);await page.mouse.move(u.x,u.y);await page.mouse.down();await page.mouse.move(v.x,v.y,{steps:24});await page.mouse.up();await page.waitForTimeout(100);
}
async function invariant(page,check,label){
  const s=await read(page);check(s.finite&&s.acyclic&&s.discharge===s.rain&&s.rain===10560,label+': every rainfall unit has one strictly draining route',s);
  check(s.minHeight>=-.600001&&s.maxHeight<=2.250001&&s.scarCount<=s.cells*8,label+': relief and channel archive remain bounded',s);return s;
}
module.exports=[{
 file:'verification/studies/the_dividing_ridge_study.html',
 async exercise({page,check,snapshot}){
  await page.waitForFunction(()=>window.__artwork);
  if(!(await read(page)).held)await page.locator('#hold').click();
  await page.waitForTimeout(100);
  const initial=await invariant(page,check,'study opening');
  const bounds=await page.locator('#land').evaluate(c=>({canvas:c.getBoundingClientRect().height,stage:c.parentElement.getBoundingClientRect().height}));
  check(bounds.canvas>=bounds.stage-3,'study fills its responsive plate',bounds);
  await snapshot('ridge-study-opening');

  await page.locator('#cut').click();
  await drag(page,[.85,.98],[.61,.75]);
  const cut=await invariant(page,check,'eastward capture');
  check(cut.edits===1&&cut.routeHash!==initial.routeHash&&cut.changed>200,'one actual cut changes the connected river tree',cut);
  check(cut.catchments[2]>initial.catchments[2]+1500&&cut.catchments[1]<initial.catchments[1]-1500,'the cut transfers an upstream territory from south to east',{before:initial.catchments,after:cut.catchments});
  check(cut.scarCount>0,'displaced channels leave a visible archive');
  await snapshot('ridge-study-catchment-captured');

  await page.locator('#raise').click();
  await drag(page,[.17,.26],[.73,.41]);
  const raised=await invariant(page,check,'raised cross-ridge');
  check(raised.edits===2&&raised.routeHash!==cut.routeHash&&raised.scarCount>=cut.scarCount,'the second intervention changes relief and routes while preserving earlier traces',raised);
  await snapshot('ridge-study-two-interventions');

  const before=await page.locator('#land').evaluate(c=>c.toDataURL());
  await page.waitForTimeout(180);
  const after=await page.locator('#land').evaluate(c=>c.toDataURL());
  check(before===after&&!(await read(page)).pendingFrame,'held study has stable pixels and no continuing animation chain');
  await page.locator('#hold').click();await page.waitForTimeout(120);await page.locator('#hold').click();await page.waitForTimeout(80);
  check((await read(page)).routeHash===raised.routeHash,'running the visible current does not change the terrain or drainage');
 }
}];
