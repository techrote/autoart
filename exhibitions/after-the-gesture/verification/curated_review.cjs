'use strict';

// Particular second encounters for visual and curatorial judgment. These are
// visitor scores, not prescribed solutions or a replacement qualification suite.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const root=path.resolve('exhibitions/after-the-gesture');
const out=path.resolve(process.env.ART_CURATED_OUTPUT||'qa-output/curated');
const clean=s=>String(s).replace(/[^a-z0-9_-]+/gi,'-').slice(0,100);
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const sources={},plans=[];
for(const direction of ['living','material','narrative']){
 const own=require(path.join(root,'verification',direction+'-curated.cjs'));
 assert.equal(own.length,3,'Each direction contributes three second encounters');
 plans.push(...own);
}
assert.equal(new Set(plans.map(p=>p.file)).size,9,'Nine distinct artwork encounters');
const requested=(process.env.ART_CURATED_ONLY||'').split(',').map(s=>s.trim()).filter(Boolean);
for(const file of requested)assert(plans.some(p=>p.file===file),'Unknown requested second encounter: '+file);
const selectedPlans=requested.length?plans.filter(p=>requested.includes(p.file)):plans;
const isolationRoot=fs.mkdtempSync(path.join(os.tmpdir(),'after-the-gesture-curated-'));
const isolated=new Map();
for(const plan of plans){
 const bytes=fs.readFileSync(path.join(root,plan.file));
 sources[plan.file]={bytes:bytes.length,sha256:hash(bytes)};
 const dir=path.join(isolationRoot,path.basename(plan.file,'.html'));
 fs.mkdirSync(dir,{recursive:true});
 const target=path.join(dir,path.basename(plan.file));
 fs.writeFileSync(target,bytes);isolated.set(plan.file,target);
}
fs.mkdirSync(out,{recursive:true});
const manifest={
 commit:process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
 phase:'curated second encounters',started:new Date().toISOString(),sources,
 testedFiles:selectedPlans.map(p=>p.file),scope:requested.length?'explicit subset':'all nine artworks',
 purpose:'Assess particular chosen forms and consequences after the functional and real-time encounters.',
 limits:'Desktop Chromium and an emulated narrow touchscreen layout at two physical pixels per CSS pixel. Pointer replays use browser mouse events; this is not a physical-device touch test. Time is held through each work’s native control or reduced-motion preference. No internal model state is written.',
 results:[]
};
const save=()=>fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const viewports=[
 {name:'desktop',width:1440,height:900,deviceScaleFactor:1,hasTouch:false},
 {name:'mobile-2x',width:390,height:844,deviceScaleFactor:2,hasTouch:true}
];
save();

(async()=>{
 let browser,failures=0;
 try{
  browser=await chromium.launch({headless:true});
  for(const viewport of viewports)for(const plan of selectedPlans){
   const dir=path.join(out,viewport.name,clean(path.basename(plan.file,'.html')));
   fs.mkdirSync(dir,{recursive:true});
   const row={file:plan.file,sha256:sources[plan.file].sha256,engine:'chromium',version:browser.version(),viewport,
    checks:[],snapshots:[],errors:[],consoleErrors:[],remoteRequests:[],status:'running'};
   manifest.results.push(row);save();
   let context,page;
   try{
    context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},
     deviceScaleFactor:viewport.deviceScaleFactor,hasTouch:viewport.hasTouch,
     reducedMotion:'reduce',offline:true,acceptDownloads:true});
    page=await context.newPage();page.setDefaultTimeout(15000);
    page.on('pageerror',e=>row.errors.push(String(e)));
    page.on('console',m=>{if(m.type()==='error')row.consoleErrors.push(m.text());});
    page.on('request',r=>{if(/^https?:/i.test(r.url()))row.remoteRequests.push(r.url());});
    const check=(condition,label,details)=>{
     row.checks.push({label,pass:Boolean(condition),details});
     if(!condition)throw Error(label+' '+JSON.stringify(details||''));
    };
    const snapshot=async label=>{
     const state=await page.evaluate(()=>window.__artwork.inspect());
     const file=path.join(dir,clean(label)+'.jpg');
     await page.screenshot({path:file,fullPage:true,type:'jpeg',quality:93});
     const art=page.locator(plan.file.endsWith('the_unsaid.html')?'.spread':'canvas').first();
     const artFile=path.join(dir,clean(label)+'-art.jpg');
     check(await art.count()===1,'the encounter exposes its artwork surface');
     await art.screenshot({path:artFile,type:'jpeg',quality:93});
     const geometry=await page.evaluate(()=>({
      width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scrollWidth:document.documentElement.scrollWidth,
      canvases:[...document.querySelectorAll('canvas')].map(c=>{const r=c.getBoundingClientRect();
       return {id:c.id,x:r.x,y:r.y,cssWidth:r.width,cssHeight:r.height,backingWidth:c.width,backingHeight:c.height};})
     }));
     row.snapshots.push({label,path:path.relative(out,file),artPath:path.relative(out,artFile),state,geometry});
     save();return state;
    };
    const file=isolated.get(plan.file);
    await page.goto(pathToFileURL(file).href,{waitUntil:'load'});
    await page.waitForTimeout(150);
    check(fs.readdirSync(path.dirname(file)).length===1,'the encountered artwork is the only file in its directory');
    const result=await plan.exercise({page,check,snapshot,viewport,engine:'chromium'});
    row.curation={invitation:plan.invitation,...(result||{})};
    check(row.snapshots.length>=3,'the score records at least three stages');
    check(row.snapshots.every(s=>s.geometry.scrollWidth<=s.geometry.width+1),'all chosen stages fit the viewport horizontally');
    check(row.errors.length===0,'no page exceptions',row.errors);
    check(row.consoleErrors.length===0,'no console errors',row.consoleErrors);
    check(row.remoteRequests.length===0,'no HTTP or HTTPS requests',row.remoteRequests);
    check(hash(fs.readFileSync(file))===row.sha256,'the encounter leaves the authored source bytes intact');
    row.status='passed';
   }catch(error){
    row.status='failed';row.failure=String(error);failures++;
    if(page&&!page.isClosed())try{
     const file=path.join(dir,'failure.jpg');
     await page.screenshot({path:file,fullPage:true,type:'jpeg',quality:93});
     row.failureImage=path.relative(out,file);
     row.failureState=await page.evaluate(()=>window.__artwork?.inspect());
    }catch(captureError){row.captureFailure=String(captureError);}
    console.error(plan.file+' '+viewport.name+': '+error);
   }finally{save();if(context)await context.close();}
   console.log(JSON.stringify({file:plan.file,viewport:viewport.name,status:row.status,checks:row.checks.length,snapshots:row.snapshots.length}));
  }
 }catch(error){manifest.fatal=String(error);failures++;}
 finally{
  if(browser)await browser.close();
  fs.rmSync(isolationRoot,{recursive:true,force:true});
  manifest.finished=new Date().toISOString();manifest.failures=failures;save();
 }
 process.exitCode=failures?1:0;
})().catch(error=>{console.error(error);manifest.fatal=String(error);save();process.exitCode=1;});
