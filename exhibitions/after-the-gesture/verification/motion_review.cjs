'use strict';
// A critical record of temporal composition, separate from the qualification
// replay. The browser clock stays live. Every snapshot is one artwork capture;
// before/after states expose the time occupied by capture itself.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const root=path.resolve('exhibitions/after-the-gesture');
const out=path.resolve(process.env.ART_MOTION_OUTPUT||'qa-output/motion');
fs.mkdirSync(out,{recursive:true});
const allPlans=['living','material','narrative'].flatMap(name=>require(path.join(root,'verification',name+'-motion.cjs')));
if(allPlans.length!==8||new Set(allPlans.map(p=>p.file)).size!==8)throw Error('Motion review requires one plan for each of the eight works with time-based transitions');
const selected=process.env.ART_MOTION_ONLY?new Set(process.env.ART_MOTION_ONLY.split(',').map(s=>s.trim())):null;
const plans=selected?allPlans.filter(plan=>selected.has(plan.file)):allPlans;
if(selected&&plans.length!==selected.size)throw Error('Unknown work in the requested motion review');
const normalPath=path.resolve(process.env.ART_OUTPUT||'qa-output','manifest.json');
const normal=fs.existsSync(normalPath)?JSON.parse(fs.readFileSync(normalPath,'utf8')):null;
const sources={};
for(const plan of plans){
 const data=fs.readFileSync(path.join(root,plan.file));
 const sha256=crypto.createHash('sha256').update(data).digest('hex');
 if(normal&&normal.sources[plan.file]?.sha256!==sha256)throw Error('Motion source differs from qualification source: '+plan.file);
 sources[plan.file]={bytes:data.length,sha256};
}
const manifest={
 commit:process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
 phase:'real-time critical motion review',started:new Date().toISOString(),sources,
 excluded:{'works/narrative/parallax_commons.html':'Deliberately still between direct gestures; qualified in the full encounter instead of a motion sequence.'},
 reviewScope:plans.map(plan=>plan.file),omittedMovingWorks:allPlans.filter(plan=>!plans.includes(plan)).map(plan=>plan.file),
 clock:'Actual browser time, without fake clock, source mutation or time dilation.',
 limits:'Screenshots occupy time. This record supports temporal composition review; it is not a frame-rate or latency benchmark.',
 viewport:{name:'desktop',width:1440,height:900},results:[]
};
const save=()=>fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const clean=value=>String(value).replace(/[^a-z0-9_-]+/gi,'-').slice(0,90);
save();
(async()=>{
 let browser,failures=0;
 try{
  browser=await chromium.launch({headless:true});
  for(const plan of plans){
   const dir=path.join(out,clean(path.basename(plan.file,'.html')));fs.mkdirSync(dir,{recursive:true});
   const row={file:plan.file,engine:'chromium',version:browser.version(),checks:[],snapshots:[],errors:[],remoteRequests:[],consoleErrors:[],status:'running'};
   manifest.results.push(row);save();
   const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'no-preference',offline:true});
   const page=await context.newPage();page.setDefaultTimeout(15000);
   page.on('pageerror',error=>row.errors.push(String(error)));
   page.on('console',message=>{if(message.type()==='error')row.consoleErrors.push(message.text());});
   context.on('request',request=>{if(/^https?:/i.test(request.url()))row.remoteRequests.push(request.url());});
   const check=(condition,label,details)=>{row.checks.push({label,pass:Boolean(condition),details});save();if(!condition)throw Error(label+' '+JSON.stringify(details||''));};
   const read=()=>page.evaluate(()=>({pageTime:performance.now(),state:window.__artwork?.inspect()||null}));
   const snapshot=async label=>{
    const before=await read();
    const imagePath=path.join(dir,clean(label)+'.jpg');
    const art=page.locator(plan.file.endsWith('the_unsaid.html')?'.spread':'canvas').first();
    await art.screenshot({path:imagePath,type:'jpeg',quality:92,animations:'allow'});
    const after=await read();
    row.snapshots.push({label,path:path.relative(out,imagePath),before,after,captureMilliseconds:after.pageTime-before.pageTime});save();
    return after.state;
   };
   try{
    await page.goto(pathToFileURL(path.join(root,plan.file)).href,{waitUntil:'load'});
    check(await page.evaluate(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches),'Real-time review starts with ordinary motion preference');
    row.assessment=await plan.exercise({page,check,snapshot,viewport:manifest.viewport,engine:'chromium'});
    check(row.errors.length===0,'No page exceptions during temporal encounter',row.errors);
    check(row.remoteRequests.length===0,'No remote requests during temporal encounter',row.remoteRequests);
    check(row.consoleErrors.length===0,'No console errors during temporal encounter',row.consoleErrors);
    row.status='passed';
   }catch(error){
    row.status='failed';row.failure=String(error);failures++;
    try{await snapshot('failure');}catch(captureError){row.captureFailure=String(captureError);}
   }finally{await context.close();save();}
   console.log(JSON.stringify({phase:manifest.phase,file:plan.file,status:row.status,snapshots:row.snapshots.length,checks:row.checks.length}));
  }
 }finally{if(browser)await browser.close();manifest.finished=new Date().toISOString();manifest.failures=failures;save();}
 process.exitCode=failures?1:0;
})().catch(error=>{manifest.fatal=String(error);save();console.error(error);process.exitCode=1;});
