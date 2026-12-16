// Exercise both chapter-to-station bridges. Only UI state changes inside the fixtures.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v37/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[],report=[];
 try{
  for(const id of ['koharu','ritsu']){
   const tab=await browser.newPage();tab.setDefaultTimeout(9500);
   tab.on('pageerror',err=>errors.push(err.message));
   await tab.addInitScript(()=>{const A=window.Audio;window.tracks=[];window.Audio=class extends A{constructor(...args){super(...args);tracks.push(this)}};window.cues=[];addEventListener('message',e=>{if(e.data?.channel==='air3'&&e.data?.event==='music')cues.push(e.data.n)})});
   const go=x=>tab.locator('[data-action="'+x+'"]:visible').last().click();
   await tab.goto(pathToFileURL(path.join(root,'index.html')).href);
   await tab.locator('.home').waitFor();
   if(id==='ritsu'){
    await tab.evaluate(k=>{const s=Vault.current();s.intro=true;Route.open(s,'koharu');Ledger.accept(s,'koharu',k,AirConfig.legacyTitles.koharu);Route.finish(s,Ledger.latest(s,'koharu'));return Vault.store()},JSON.parse(fs.readFileSync('validation/koharu/objective.json','utf8')));
    await go('new');await go('unfold');
   }else{await go('new');await go('skip')}
   await go('accept');await tab.locator('#loading[hidden]').waitFor({state:'attached'});
   const f=tab.frames().find(q=>q.url().includes('/'+id+'/index.html'));
   const audit=async(scene,n)=>{
    await tab.waitForFunction(n=>cues.at(-1)===n&&tracks.some(a=>a.src.endsWith('/bgm/'+n+'.mp3')&&!a.muted&&!a.paused&&a.readyState>=3),n);
    report.push({id,scene,n});
   };
   await audit('arrival',2);
   for (const [scene,n] of [['studio',2],['viewer',3],['builder',3],['notebook',3],['profileDialog',3],['portrait',3],['inquiry',2],['talk',2],['rundownDialog',4],['radioScript',4],['ending',4],['record',5],['broadcast',4],['sealed',5],['recordDialog',5],['studio',2]]){
    await f.evaluate(scene=>{
     const el=id=>document.getElementById(id);
     for (const x of document.querySelectorAll('dialog[open]'))x.removeAttribute('open');
     el('radioScene').hidden=true;
     if(scene==='studio')return;
     if(scene==='broadcast'){el('radioScene').dataset.kind='broadcast';el('radioScene').hidden=false;return}
     if(['ending','record'].includes(scene)){el('ending').open=true;el('endingOptions').hidden=scene==='record';return}
     if(['portrait','inquiry','talk','sealed'].includes(scene)){el('conversation').open=true;el('conversation').dataset.module=scene==='sealed'?'ending':scene;return}
     el(scene).open=true;
    },scene);
    await audit(scene,n);
   }
   await tab.waitForTimeout(500);
   // Stalled decoder, no new metadata event. On return, the offset must be recovered only once.
   const t=await tab.evaluate(async()=>{
     const a=tracks.find(t=>t.src.endsWith('/bgm/2.mp3')),before=a.currentTime;
     const now=performance.now.bind(performance);
     a.dispatchEvent(new Event('waiting'));const silent=a.muted;
     performance.now=()=>now()+3700;a.dispatchEvent(new Event('playing'));
     const at=a.currentTime;let seeks=0;
     a.addEventListener('seeking',()=>seeks++);
     await new Promise(ok=>setTimeout(ok,500));
     return {silent,delta:at-before,seeks,playing:!a.muted&&!a.paused};
   });
   assert(t.silent&&Math.abs(t.delta-3.7)<.26&&t.seeks<2&&t.playing,JSON.stringify(t));
   console.log(id,t);await tab.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(report.slice(0,17).map(r=>r.n),report.slice(17).map(r=>r.n));
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'scene-audio.json',JSON.stringify(report,null,2));console.log(report.length,'scene checks');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
