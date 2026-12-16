const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v372/';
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
 await a('new');await a('advance');await a('freq:1079');await a('advance');await a('advance');await a('sign:read');await a('advance');
 ok((await p.locator('.letter-view').innerText()).includes('两页'),'alternate introduction leads into letter');await a('accept');const f=await frame('koharu');
 for(let i=0;i<4;i++){
   const kind=await f.locator('#radioScene').getAttribute('data-kind');
   for(const id of kind==='cue'?['prologuePhoto','prologueCue']:kind==='original'?['prologueOriginal']:[]){
     await f.locator('#'+id).click();await f.locator('#viewer [data-close="viewer"]').first().click();
   }
   await f.locator('#radioStoryNext').click();
 }
 await f.locator('#conversation').waitFor();
 const click=async sel=>{await f.locator(sel).first().click();await p.waitForTimeout(125)};
 const talk=async()=>{for(let i=0;i<40&&await f.locator('#conversation').isVisible();i++)await f.locator('#conversationNext').click()};
 const focused=async id=>{await f.locator('[data-producer-focus="'+id+'"]').waitFor();ok(true,id)};
 const deskState=()=>f.evaluate(()=>{const s=ChapterGame.getState();return JSON.stringify([s.scene,s.caseLayer,s.collected,s.facts,s.inquiry,s.ending,!!document.querySelector('dialog[open]')])});
 await talk();await focused('case-go-line');await shot('guide-line');
 await click('[data-location="lobby"]');await focused('case-ask-alarm');await shot('guide-call');
 await click('[data-inquiry-step="alarm"]');await talk();await focused('case-go-archive');
 await click('[data-location="archive"]');await focused('case-open-alarm');await shot('guide-receipt');
 await click('[data-evidence="rescue"]');await focused('case-alarm-read');
 await click('#viewer [data-close=viewer]');await focused('case-open-builder');await click('#buildButton');
 await focused('case-builder-layout');await click('#producerAck');await click('[data-quiz=station]');await click('[data-quiz=after]');
 await click('[data-claim=afterCall]');await click('[data-select=call]');await click('[data-select=rescue]');await click('#submitArgument');await talk();
 await focused('workspace-people');await shot('guide-home');
 ok((await f.locator('[data-layer=keys] i').innerText()).includes('1/3'),'one conclusion does not mark a whole file complete');await click('#producerAck');await click('#producerAck');
 const s0=await deskState();
 await click('[data-guide-mode=ask]');await shot('hint-ask');await click('[data-cycle="1"]');await click('[data-cycle="-1"]');
 ok(await deskState()===s0,'interview hints leave game unchanged');
 await click('[data-location=studio]');await shot('mic');
 await click('[data-inquiry-step=keys]');await talk();
 const before=await deskState();await click('[data-cycle="1"]');await shot('hint-inbox');
 ok(!await f.locator('#viewer').isVisible()&&await deskState()===before,'unread list does not open source');
 await click('[data-location=lobby]');await shot('keys');
 await click('[data-inquiry-step=notice]');await talk();
 const beforeB=await deskState();
 await shot('need-b');
 ok(await f.locator('[data-layer="notice"].desk-target').isVisible(),'B is highlighted');
 await click('[data-guide-mode=mail]');await click('[data-guide-mode=mail]');
 ok(await deskState()===beforeB,'choose hint leaves A active');
 await click('[data-layer=notice]');await shot('b');
 ok(await f.locator('[data-evidence=notice]').isVisible(),'new material on B');
 await click('[data-evidence=notice]');await click('#viewer [data-close=viewer]');
 await click('[data-location=studio]');await click('[data-inquiry-step=report]');await talk();await click('[data-location=archive]');await shot('signed-copy');
 ok(await f.locator('[data-evidence=report]').isVisible()&&await f.locator('[data-evidence=receipt]').isVisible(),'report and receipt both visible as objects');
 ok(!errors.length,'no page errors'); 
 }catch(err){console.log(err.stack);errors.push(String(err));await shot('issue');process.exitCode=1}
 finally{fs.writeFileSync(out+'guide-checks.json',JSON.stringify({results,errors},null,2));await b.close()}
})();