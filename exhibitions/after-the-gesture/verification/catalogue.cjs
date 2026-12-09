'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');

function encounter(portable){
 return async function({page,check,snapshot,download,viewport}){
  const cards=page.locator('article.work');
  check(await cards.count()===9,'The catalogue presents exactly nine works');
  if(portable){
   check(await page.locator('html').getAttribute('data-portable')==='ready','The complete portable collection is ready without a server');
   const embedded=await page.evaluate(()=>JSON.parse(document.getElementById('portable-works').textContent));
   check(Object.keys(embedded.works).length===9,'Exactly nine independent HTML sources are embedded');
   for(const [file,source]of Object.entries(embedded.works)){
    check(sha(Buffer.from(source,'utf8'))===sha(fs.readFileSync(path.join(root,file))),'Embedded artwork preserves the exact source bytes',{file});
   }
  }
  const requests=[],errors=[];
  const request=r=>{if(/^https?:/i.test(r.url()))requests.push(r.url());};
  page.context().on('request',request);
  for(let i=0;i<9;i++){
   const card=cards.nth(i),enter=card.locator('a.open'),save=card.locator('a.save');
   const file=portable?await enter.getAttribute('data-file'):await enter.getAttribute('href');
   await card.scrollIntoViewIfNeeded();
   const picture=card.locator('.plate img');
   check(await picture.count()===1,'Each catalogue plate contains its captured image',{file});
   await picture.evaluate(image=>image.decode());
   check(await picture.evaluate(image=>image.naturalWidth>0&&image.naturalHeight>0),'Captured image decodes offline',{file});
   const score=card.locator('details.score'),summary=score.locator('summary');
   await summary.focus();await summary.press('Enter');
   check(await score.getAttribute('open')!==null,'The second encounter opens with a native keyboard action',{file});
   check(await score.locator('.invitation').isVisible(),'The optional invitation is readable',{file});
   await summary.press('Enter');
   const bytes=fs.readFileSync(path.join(root,file));
   const title=bytes.toString('utf8').match(/<title>(.*?)<\/title>/s)[1];
   const opening=page.context().waitForEvent('page');
   if(i===0){await enter.focus();await enter.press('Enter');}
   else if(viewport.name==='mobile'){await enter.tap();}
   else await enter.click();
   const child=await opening;
   child.on('pageerror',error=>errors.push(String(error)));
   await child.waitForLoadState('load');
   await child.waitForFunction(()=>Boolean(window.__artwork?.inspect));
   check(await child.title()===title,'A deliberate catalogue link opens the intended complete work',{file});
   const state=await child.evaluate(()=>window.__artwork.inspect());
   check(state&&typeof state==='object','The independent artwork initializes from its own document',{file});
   check(portable?child.url().startsWith('blob:'):child.url().startsWith('file:'),'The work opens locally',{file,urlScheme:child.url().split(':')[0]});
   await child.close();
   if(portable){
    const saved=await download(()=>save.click(),'saved-'+path.basename(file,'.html'));
    check(saved.suggestedFilename===path.basename(file),'Individual download retains its ordinary HTML filename',{file,suggested:saved.suggestedFilename});
    check(sha(saved.bytes)===sha(bytes),'Individual download is byte-identical to the independent artwork',{file});
   }
  }
  const routes=page.locator('details.route');
  check(await routes.count()===3,'Three optional routes connect the artistic directions');
  for(let i=0;i<3;i++){
   const route=routes.nth(i),summary=route.locator('summary');
   await summary.focus();await summary.press('Enter');
   check(await route.locator('p').isVisible(),'A cross-direction route opens from the keyboard',{route:i});
   const links=route.locator('a');check(await links.count()===2,'Each route pairs two complete works',{route:i});
   for(let j=0;j<2;j++){
    const link=links.nth(j),file=portable?await link.getAttribute('data-file'):await link.getAttribute('href');
    const destination=await link.getAttribute('href');
    const known=await page.locator('article.work a.open').evaluateAll(anchors=>anchors.map(a=>a.getAttribute('href')));
    check(known.includes(destination),'A route uses the same qualified local work URL',{route:i,file});
   }
   await summary.press('Enter');
  }
  page.context().off('request',request);
  check(requests.length===0,'Catalogue-opened artworks make no remote requests',requests);
  check(errors.length===0,'Catalogue-opened artworks report no page exceptions',errors);
  if(portable){
   const about=page.locator('summary').filter({hasText:'About this exhibition'});
   await about.click();
   const notes=page.locator('.archive-links a');
   check(await notes.count()===3,'The portable edition contains the notes, review and encounter guide');
   for(let i=0;i<await notes.count();i++){
    const link=notes.nth(i),file=await link.getAttribute('data-file');
    const saved=await download(()=>link.click(),'saved-notes-'+i);
    check(saved.suggestedFilename===file,'Portable notes keep a recognizable filename',{file,suggested:saved.suggestedFilename});
    check(sha(saved.bytes)===sha(fs.readFileSync(path.join(root,file))),'Portable notes download preserves its source text',{file});
   }
  }
  if(viewport.name==='desktop'){
   await page.setViewportSize({width:680,height:900});
   await page.waitForTimeout(100);
   const middle=await page.evaluate(()=>({
    width:innerWidth,scroll:document.documentElement.scrollWidth,
    titles:[...document.querySelectorAll('article.work h3')].map(title=>{
     const range=document.createRange();range.selectNodeContents(title);
     const text=range.getBoundingClientRect(),card=title.closest('article.work').getBoundingClientRect();
     return {title:title.textContent,left:text.left,right:text.right,cardLeft:card.left,cardRight:card.right};
    })
   }));
   check(middle.scroll<=middle.width+1,'The intermediate two-column card layout stays within the page',middle);
   check(middle.titles.every(t=>t.left>=t.cardLeft-1&&t.right<=t.cardRight+1),'Intermediate titles remain within their own cards',middle.titles);
   await snapshot('catalogue-intermediate-680');
  }
  await page.setViewportSize({width:280,height:740});
  await page.waitForTimeout(100);
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The complete catalogue fits a 280-pixel viewport');
  await snapshot('catalogue-narrow');
  await page.setViewportSize({width:viewport.width,height:viewport.height});
  await page.waitForTimeout(100);
  await snapshot('catalogue-after-visiting');
 };
}

module.exports=[
 {file:'index.html',exercise:encounter(false)},
 {file:'exhibition.html',exercise:encounter(true)}
];
