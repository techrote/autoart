'use strict';
const {chromium,firefox}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const os=require('node:os');
const root=path.resolve('exhibitions/after-the-gesture'),out=path.resolve(process.env.ART_OUTPUT||'qa-output');
fs.mkdirSync(out,{recursive:true});
const base='79f8ce21884125179d5106976edf2714322e5920';
const files=fs.readdirSync(path.join(root,'works'),{recursive:true}).filter(p=>p.endsWith('.html')).map(p=>'works/'+p).sort();
const catalogues=['index.html',...(fs.existsSync(path.join(root,'exhibition.html'))?['exhibition.html']:[])];
const studyRoot=path.join(root,'verification/studies');
const studies=fs.existsSync(studyRoot)?fs.readdirSync(studyRoot).filter(p=>p.endsWith('.html')).map(p=>'verification/studies/'+p).sort():[];
const allEncounters=[...catalogues,...files,...studies];
const requested=(process.env.ART_ONLY||'').split(',').map(s=>s.trim()).filter(Boolean);
for(const file of requested)assert(allEncounters.includes(file),'Unknown requested encounter: '+file);
const encounters=requested.length?allEncounters.filter(file=>requested.includes(file)):allEncounters;
const isolatedFiles=new Map();
const isolationRoot=fs.mkdtempSync(path.join(os.tmpdir(),'after-the-gesture-isolated-'));
for(const file of [...files,...studies,...catalogues.filter(file=>file==='exhibition.html')]){
 const folder=path.join(isolationRoot,path.basename(file,'.html'));fs.mkdirSync(folder,{recursive:true});
 const target=path.join(folder,path.basename(file));fs.copyFileSync(path.join(root,file),target);isolatedFiles.set(file,target);
}
const sources={};
for(const file of allEncounters){const bytes=fs.readFileSync(path.join(root,file));sources[file]={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),gitBlob:crypto.createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex')};}
const historical=execFileSync('git',['ls-tree','-r',base],{encoding:'utf8'}).trim().split('\n').map(line=>{const [metadata,file]=line.split('\t');return {file,blob:metadata.split(' ')[2]};});
for(const item of historical){assert.equal(execFileSync('git',['hash-object',item.file],{encoding:'utf8'}).trim(),item.blob,'Historical file changed: '+item.file);}
assert.equal(files.length,9,'The exhibition must contain nine independent artwork HTML files');
const manifest={commit:process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),base,started:new Date().toISOString(),sources,historicalFilesChecked:historical.length,retainedWorks:files,comparativeStudies:studies,testedFiles:encounters,scope:requested.length?'explicit subset':'all catalogues and works',phase:'direct-file browser encounters',reviewImages:{format:'jpeg',quality:90,scale:1},results:[]};
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const plans=new Map();
for(const name of ['living','material','narrative','catalogue','ridge-study']){const p=path.join(root,'verification',name+'.cjs');if(fs.existsSync(p))for(const plan of require(p))plans.set(plan.file,plan);}
const save=()=>fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const clean=s=>String(s).replace(/[^a-z0-9_-]+/gi,'-').slice(0,95);
(async()=>{
 let failures=0;
 for(const [engine,launch] of [['chromium',chromium],['firefox',firefox]]){
  let browser;
  try{
   browser=await launch.launch({headless:true});
   for(const viewport of [{name:'desktop',width:1440,height:900},{name:'mobile',width:390,height:844}]){
    for(const file of encounters){
     const stem=clean(path.basename(file,'.html')),dir=path.join(out,engine,viewport.name,stem);
     fs.mkdirSync(dir,{recursive:true});
     const row={engine,version:browser.version(),viewport,file,sha256:sources[file].sha256,checks:[],snapshots:[],errors:[],remoteRequests:[],consoleErrors:[],status:'running'};
     manifest.results.push(row);save();
     let context, page;
     try{
      context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},reducedMotion:'reduce',deviceScaleFactor:1,hasTouch:viewport.name==='mobile',offline:true,acceptDownloads:true});
      page=await context.newPage();
      page.setDefaultTimeout(12000);
      page.on('pageerror',e=>row.errors.push(String(e)));
      page.on('console',m=>{if(m.type()==='error')row.consoleErrors.push(m.text());});
      page.on('request',r=>{if(/^https?:/i.test(r.url()))row.remoteRequests.push(r.url());});
      const check=(condition,label,details)=>{row.checks.push({label,pass:Boolean(condition),details});if(!condition)throw Error(label+' '+JSON.stringify(details||''));};
      const snapshot=async label=>{
       const state=await page.evaluate(()=>window.__artwork?.inspect()||{title:document.title});
       const name=clean(label)+'.jpg';
       await page.screenshot({path:path.join(dir,name),fullPage:true,type:'jpeg',quality:90});
       let artPath=null;
       const art=page.locator(file.endsWith('the_unsaid.html')?'.spread':'canvas').first();
       if(await art.count()){const target=path.join(dir,clean(label)+'-art.jpg');await art.screenshot({path:target,type:'jpeg',quality:90});artPath=path.relative(out,target);}
       const geometry=await page.evaluate(()=>({
        viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},
        canvases:[...document.querySelectorAll('canvas')].map(c=>{const r=c.getBoundingClientRect(),p=c.parentElement.getBoundingClientRect();return {id:c.id,css:{x:r.x,y:r.y,width:r.width,height:r.height},backing:{width:c.width,height:c.height},parent:{className:c.parentElement.className,width:p.width,height:p.height}};})
       }));
       row.snapshots.push({label,path:path.relative(out,path.join(dir,name)),artPath,state,geometry});
       save();return state;
      };
      const download=async(action,label)=>{
       const [item]=await Promise.all([page.waitForEvent('download'),action()]);
       const error=await item.failure();check(!error,'Export completed',{error});
       const suggested=item.suggestedFilename(),dest=path.join(dir,clean(label||suggested)+'-'+suggested);
       await item.saveAs(dest);const bytes=fs.readFileSync(dest);
       check(bytes.length>100,'Export contains bytes',{bytes:bytes.length,suggested});
       if(suggested.toLowerCase().endsWith('.png'))check(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),'Export is a PNG');
       row.downloads??=[];row.downloads.push({suggested,bytes:bytes.length,path:path.relative(out,dest),sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
       return {suggestedFilename:suggested,path:dest,bytes};
      };
      const openedFile=isolatedFiles.get(file)||path.join(root,file);
      row.isolated=isolatedFiles.has(file);
      await page.goto(pathToFileURL(openedFile).href,{waitUntil:'load'});
      await page.waitForTimeout(120);
      check(await page.locator('body').isVisible(),'Document presents from a direct local file');
      if(row.isolated)check(fs.readdirSync(path.dirname(openedFile)).length===1,'Artwork executes as the only file in its directory');
      const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      check(dimensions.scroll<=dimensions.width+1,'No horizontal page overflow',dimensions);
      await snapshot('opening');
      const plan=plans.get(file);
      if(plan){row.functionalReplay=true;await plan.exercise({page,check,snapshot,download,viewport,engine});}
      else{row.functionalReplay=false;}
      if(!catalogues.includes(file)){
       await page.setViewportSize({width:280,height:640});await page.waitForTimeout(80);
       const small=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
       check(small.scroll<=small.width+1,'No horizontal overflow at 280 pixels',small);
       await snapshot('narrow-280');
      }
      check(row.errors.length===0,'No page exceptions',row.errors);
      check(row.remoteRequests.length===0,'No HTTP or HTTPS requests',row.remoteRequests);
      check(row.consoleErrors.length===0,'No console errors',row.consoleErrors);
      row.status='passed';
     }catch(error){row.status='failed';row.failure=String(error);failures++;console.error(file+' '+engine+' '+viewport.name+': '+error);
      if(page&&!page.isClosed()){try{await page.screenshot({path:path.join(dir,'failure.jpg'),fullPage:true,type:'jpeg',quality:90});row.failureImage=path.relative(out,path.join(dir,'failure.jpg'));row.failureState=await page.evaluate(()=>window.__artwork?.inspect()||null);}catch(captureError){row.captureFailure=String(captureError);}}}
     finally{save();if(context)await context.close();}
     console.log(JSON.stringify({file,engine,viewport:viewport.name,status:row.status,functionalReplay:row.functionalReplay,checks:row.checks.length}));
    }
   }
  }catch(error){manifest.results.push({engine,status:'engine-failure',failure:String(error)});failures++;save();}
  finally{if(browser)await browser.close();}
 }
 manifest.finished=new Date().toISOString();manifest.failures=failures;save();
 fs.rmSync(isolationRoot,{recursive:true,force:true});
 console.log(JSON.stringify({commit:manifest.commit,files:files.length,historicalFilesChecked:historical.length,failures}));
 process.exitCode=failures?1:0;
})().catch(error=>{console.error(error);manifest.fatal=String(error);save();process.exitCode=1;});
