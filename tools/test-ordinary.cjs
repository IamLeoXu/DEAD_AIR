const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v37/ordinary/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1366,height:768}});
 p.setDefaultTimeout(6000);
 await p.addInitScript(()=>{window.allAudio=[];const A=window.Audio;window.Audio=class extends A{constructor(...args){super(...args);window.allAudio.push(this)}}});
 const errors=[],results=[],req=new Set();
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url()+' '+r.failure()?.errorText)});
 p.on('request',r=>{const m=r.url().match(/audio\/(bgm|radio)\/\d\.mp3/);if(m)req.add(m[0])});
 const ok=(v,name)=>{assert(v,name);results.push(name);console.log('✓',name)};
 const shot=async n=>{await p.waitForTimeout(230);await p.screenshot({path:out+n+'.jpg',quality:86})};
 const a=async id=>p.locator('[data-action="'+id+'"]:visible').last().click();
 const pg=()=>p.locator('body').getAttribute('data-page'),s=()=>p.evaluate(()=>Vault.current());
 const frame=async id=>{await p.locator('#loading[hidden]').waitFor({state:'attached'});return p.frames().find(f=>f.url().includes('/'+id+'/index.html'))};
 const home=()=>a('home'),wait=()=>p.waitForTimeout(120);
 try{
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('.home');
 await a('settings');await a('toggle:guide');await a('dismiss');await a('new');await a('advance');await a('freq:1079');await a('advance');await a('advance');await a('sign:read');await a('advance');
 ok((await p.locator('.letter-view').innerText()).includes('两页'),'alternate introduction leads into letter');await a('accept');const f=await frame('koharu');
 for(let i=0;i<4;i++){
   const kind=await f.locator('#radioScene').getAttribute('data-kind');
   for(const id of kind==='cue'?['prologuePhoto','prologueCue']:kind==='original'?['prologueOriginal']:[]){
     await f.locator('#'+id).click();await f.locator('#viewer [data-close="viewer"]').first().click();
   }
   await f.locator('#radioStoryNext').click();
 }
 await f.locator('#conversation').waitFor();
 const completed=await f.evaluate(()=>{
   const $=id=>document.getElementById(id),q=selector=>document.querySelector(selector),G=window.ChapterGame,D=window.InquiryData,s=()=>G.getState();
   const step=(ok,msg)=>{if(!ok)throw Error(msg)};
   function talk(){
     let limit=90;
     while($('conversation').open&&limit--){
       if($('conversationNext').hidden){
         const items=[...$('conversationChoices').children];
         (items.find(node=>node.textContent.includes('继续核查'))||items.at(-1)).click();
       }else $('conversationNext').click();
     }
     step(limit>0,'dialogue loop');
   }
   function close(){if($('viewer').open)G.closeDialog('viewer')}

function visit(id,ask=false){
  const desk=window.CaseDesk,r=(ask?desk.interviews(s()):desk.unread(s())).find(i=>i.id===id);
  if(!r)throw Error('missing direction '+id+' '+JSON.stringify([s().scene,s().caseLayer,s().facts]));
  if(s().caseLayer!==r.layer)q('[data-layer="'+r.layer+'"]').click();
  if(s().scene!==r.place)q('[data-location="'+r.place+'"]').click();
  const b=q('['+(ask?'data-inquiry-step':'data-evidence')+'="'+id+'"]');
  if(!b)throw Error('item not in room '+id);
  b.click();
}
   function study(id){if(!s().collected.includes(id))visit(id);close()}
   function ask(id){visit(id,true);step($('conversation').open,'conversation '+id);talk();step(!$('viewer').open,'no auto read');study(D.inquirySteps.find(x=>x.id===id).gives[0])}
   function infer(id,materials){
     G.openBuilder();G.debugInfer(id,materials);step(s().facts.includes(id),'deduction '+id);
     talk();G.closeDialog('builder');
   }
   talk();close();study('photo');
   ask('keys');study('ledger');infer('oldKeys',['keys','ledger']);ask('exit');infer('freeExit',['entry']);
   ask('alarm');infer('afterCall',['call','rescue']);ask('notice');ask('report');study('receipt');
   infer('knowledge',['report','receipt']);infer('noticeGap',['report','notice']);infer('withheld',['knowledge','notice']);
   ask('money');study('spending');infer('misuse',['grant','spending']);ask('return');study('falling');infer('rescueAct',['returnVideo']);
   ask('dispatch');infer('rescueContext',['rescueAct','dispatch','falling']);ask('medical');study('expert');infer('causationLimit',['rescueAct','handoff','expert']);
   for(const id of ['choice','break','boxes','love','friend','phone']){
     LifeUI.open('inquiry');q('[data-portrait-topic="'+id+'"]').click();$('portraitInvestigate').click();talk();
     for(const src of D.lifeEpisodes.find(e=>e.id===id).sources){q('[data-portrait-read="'+src+'"]').click();close()}
     $('portraitVerify').click();$('portraitToPuzzle').click();q('[data-puzzle-slot="'+D.lifeEpisodes.findIndex(e=>e.id===id)+'"]').click();
     $('checkProfile').click();G.closeDialog('profileDialog');step(s().profileAdopted.includes(id),'puzzle '+id);
   }
   return [s().collected.length,s().facts.length,s().lifeSolved.length,s().lifeLinks.length];
 });
 ok(completed.join()==='29,12,6,3','normal investigation completed without chapter shortcut');
 for(const id of ['rundownButton','adoptCompleteProgramme','rundownRead','radioScriptConfirm','rundownArm'])await f.locator('#'+id).click();
 ok(await f.locator('[data-ending=objective]').isEnabled()&&!(await s()).route.fast.koharu,'first full review can choose objective');
 await f.locator('[data-ending=objective]').click();await a('freq:1079');await a('goLive');await f.locator('#radioScene[data-kind=broadcast]').waitFor();
 for(let i=0;i<16&&await f.locator('#radioScene').isVisible();i++)await f.locator('#radioStoryNext').click();
 for(let i=0;i<19&&await f.locator('#conversation').isVisible();i++)await f.locator('#conversationNext').click();
 await f.locator('#stationEnd').waitFor();await shot('record');
 ok((await s()).logs[0].kind==='objective','full broadcast with no automatic verdict');
 await f.locator('#endingPlay').click();const inner=f.frameLocator('#cgFrame');await inner.locator('#enter').click();await inner.locator('#opening').waitFor({state:'hidden',timeout:25000});
 await inner.locator('#seek').evaluate(e=>{e.value=String(document.getElementById('audio').duration-.9);e.dispatchEvent(new Event('input',{bubbles:true}))});
 await f.locator('#tapeEnd').waitFor({timeout:16000});await shot('end');await f.locator('#tapeEnd').click();await p.locator('body[data-page=after]').waitFor();
 ok((await s()).route.scene.i===0,'natural route can leave CG into farewell');await a('advance');await shot('flower');
 for(let i=0;i<5;i++)await a('advance');await a('unfold');ok(await pg()==='letter'&&(await s()).route.done.join()==='koharu','next letter appears after farewell');
 ok(!errors.length,'no browser errors');
 }catch(err){console.log(err.stack);errors.push(String(err));await shot('issue');process.exitCode=1}
 finally{fs.writeFileSync(out+'result.json',JSON.stringify({results,errors},null,2));await b.close()}
})();