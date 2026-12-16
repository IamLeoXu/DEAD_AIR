const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v37/';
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
 const music=n=>p.waitForFunction(n=>allAudio.some(a=>a.src.endsWith('/bgm/'+n+'.mp3')&&!a.paused&&a.currentTime>.03&&a.volume>0),n);
 const quiet=()=>p.evaluate(()=>allAudio.every(a=>a.paused&&a.volume===0));
 await shot('home');await a('tuner');await a('freq:1079');await music(5);ok(true,'free listening 107.9 plays sign-off song');await a('home');await a('new');await music(1);await shot('intro');await a('advance');await shot('tuner');
 ok(await p.evaluate(()=>{const el=document.querySelector('#dial');return Math.abs((1079-el.min)/(el.max-el.min)-.65)<.01}),'107.9 at 65%');
 for(const n of [1048,1064,1092]){await a('freq:'+n);await wait();await p.waitForFunction(n=>allAudio.some(a=>a.src.includes(n===1079?'bgm/5.mp3':'receiver/'+({1048:1,1064:2,1092:3}[n])+'.ogg')&&!a.paused&&a.currentTime>(n===1079?0:5)&&a.volume>0),n);ok(true,'real playback '+n);ok(await p.locator('#mhz').textContent()===(n/10).toFixed(1),'dial '+n)}
 await a('freq:1079');await shot('lock');ok(await quiet(),'opening standby has no music');
 await a('freq:1048');await wait();
 const tuneStart=await p.evaluate(()=>{const audio=allAudio.find(a=>a.src.endsWith('receiver/1.ogg'));return [audio.currentTime,performance.now()]});
 await a('freq:1064');await p.waitForTimeout(550);await a('freq:1048');await wait();
 const drift=await p.evaluate(([t,then])=>Math.abs((performance.now()-then)/1000-(allAudio.find(a=>a.src.endsWith('receiver/1.ogg')).currentTime-t)),tuneStart);
 console.log('radio clock drift',drift);ok(drift<.26,'off-station programme keeps time');
 await a('freq:1079');await a('advance');await music(5);await p.evaluate(()=>{const a=allAudio.find(x=>x.src.endsWith('bgm/5.mp3'));window.bedStart=a.currentTime;window.pausedBed=false;a.addEventListener('pause',()=>window.pausedBed=true,{once:true})});
 await a('advance');await shot('choice');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>document.querySelector('h1').textContent.includes('还剩七秒')&&!pausedBed&&allAudio.some(a=>a.src.endsWith('bgm/5.mp3')&&a.currentTime>bedStart+.5&&!a.paused&&a.volume>0)&&!allAudio.some(a=>a.src.endsWith('bgm/1.mp3')&&!a.paused)),'same sign-off playhead continues into seven seconds');
 
 await a('sign:seat');await a('advance');await shot('letter-1');
 ok(await pg()==='letter'&&(await s()).route.read.length===0&&await p.locator('article').innerText().then(t=>t.includes('还空着一把椅子')),'opening line carries into the actual letter');
 await home();ok(!await p.locator('[data-action=quick]').count(),'no whole-game completion');
 await a('board');await shot('locked');
 ok(await p.locator('.guest-list button:disabled').count()===5&&!/天音|久世|小春|临界|九秒/.test(await p.locator('.board').innerText()),'no advance disclosure before letter');
 await a('openLetter');await a('accept');let f=await frame('koharu');
 await f.locator('#radioSceneSkip').click();await f.locator('#conversationNext').click();const line=await f.locator('#conversationText').innerText();
 const first=(await s()).states.koharu;
 const quick=async(id,count)=>{
   await a('finish');const q=await frame(id);await q.locator('#ending[open]').waitFor();await shot('fast-'+id);
   const data=await s(), state=data.states[id],k=id==='koharu';
   ok(data.logs.length===count&&!data.route.scene&&!state.ending&&!state.radio.airedEnding&&!state.radio.editorialSnapshot&&data.route.gifts.length===count,id+' no decision, tape or new letter before choice');
   ok(state.facts.length===12&&(k?state.collected:state.read).length===29&&(k?state.lifeSolved:state.puzzleConfirmed).length===6&&(k?state.lifeLinks:state.connections).length===3,id+' all originals, conclusions, portraits and relationships');
   ok((await q.locator('[data-ending]:enabled').evaluateAll(els=>els.map(x=>x.dataset.ending))).join()==='good,bad,objective',id+' first render allows all three verdicts');
   return q;
 };
 const cast=async(f,id,kind,count,cg)=>{
   const choose=()=>f.locator('[data-ending='+kind+']').click();
   await music(4);await p.waitForTimeout(370);
   const clock=()=>p.evaluate(()=>{const a=allAudio.find(a=>a.src.endsWith('/bgm/4.mp3'));return [a.currentTime,performance.now()/1000,a.duration]});
   const [stamp,at,duration]=await clock();
   const drift=async()=>{const [pos,time]=await clock();const distance=Math.abs((stamp+time-at)%duration-pos);return Math.min(distance,duration-distance)};
   await choose();await p.locator('#goLive').waitFor();await shot('monitor-'+id);
   ok(await p.locator('#goLive').isEnabled()&&await p.locator('#dial').inputValue()==='1079'&&(await s()).logs.length===count&&!await f.locator('#radioScene').isVisible()&&await quiet(),id+' default 107.9 standby without BGM or verdict');
   if(cg){
     await a('freq:1048');await p.waitForFunction(()=>allAudio.some(a=>a.src.endsWith('/receiver/1.ogg')&&!a.paused&&a.volume>0));
     ok(await p.locator('#goLive').isDisabled(),id+' other stations audible with mic locked');
     await a('freq:1079');await wait();ok(await quiet(),id+' standby returns to silence');
     if(id==='koharu')await a('cancelAir');else await p.keyboard.press('Escape');
     await p.locator('#modal').waitFor({state:'hidden'});await wait();
     ok(await f.locator('#ending').isVisible()&&!(await s()).states[id].ending&&!(await s()).route.scene,id+' cancel returns without a verdict');
     await music(4);ok(await drift()<.28,id+' cancelling monitor returns on the clock');await choose();await p.locator('#goLive').waitFor();
   }
   await shot('monitor-ready-'+id);
   ok(await p.locator('#goLive').isEnabled()&&await quiet(),id+' quiet until the mic goes up');
   await p.waitForTimeout(620);
   await a('goLive');await f.locator('#radioScene[data-kind=broadcast]').waitFor();
   await music(4);ok(await drift()<.28&&await p.evaluate(()=>allAudio.every(a=>a.paused||a.src.endsWith('/bgm/4.mp3'))),id+' on-air score rejoins rundown time including the monitor interval');
   ok((await s()).logs.length===count&&!await p.locator('.quick-finish').isVisible(),id+' on-air still pending');
   for(let i=0;i<16&&await f.locator('#radioScene').isVisible();i++)await f.locator('#radioStoryNext').click();
   for(let i=0;i<19&&await f.locator('#conversation').isVisible();i++)await f.locator('#conversationNext').click();
   await f.locator('#stationEnd').waitFor();await shot('finished-'+id+'-'+kind);
   await music(5);const data=await s(),record=data.logs.at(-1);
   ok(record.kind===kind&&record.guest===id&&record.used.length===(id==='koharu'?19:21)&&data.logs.length===count+1&&!data.route.fast[id],id+' real '+kind+' archived once');
   if(id==='koharu'&&['good','bad'].includes(kind)){
     const tail=record.script.slice(-3);
     ok(tail.length===3&&tail.at(-1).body.includes(kind==='bad'?'坏人':'好人')&&tail[0].body.includes(kind==='bad'?'一千二':'两分二十三秒'),kind+' has three distinct opinion pages');
   }
   if(!cg){await f.locator('#stationEnd').click();await p.locator('body[data-page=after]').waitFor();return}
   await f.locator('#endingPlay').click();const inner=f.frameLocator('#cgFrame');await inner.locator('#enter').click();await inner.locator('#opening').waitFor({state:'hidden',timeout:25000});
   const d=await inner.locator('#audio').evaluate(a=>a.duration);
   if(id==='koharu'){await inner.locator('#fullscreen').click();await wait();ok(await inner.locator('#audio').evaluate(a=>!!a.ownerDocument.fullscreenElement),'CG fullscreen actually entered')}
   ok(await f.locator('#afterTape').isHidden()&&await p.evaluate(()=>allAudio.every(a=>a.paused)),id+' end panel hidden and no station music during CG');
   await inner.locator('#seek').evaluate((e,d)=>{e.value=String(d-1.2);e.dispatchEvent(new Event('input',{bubbles:true}))},d);
   await f.locator('#tapeEnd').waitFor({timeout:16000});await wait();await shot('end-'+id);
   const endBox=await f.locator('#afterTape').boundingBox(),vp=p.viewportSize();
   ok(Math.abs(endBox.x+endBox.width/2-vp.width/2)<2&&Math.abs(endBox.y+endBox.height/2-vp.height/2)<2,id+' centred end panel');
   ok((await s()).watched.includes(id)&&await f.locator('#tapeEnd').isVisible()&&await inner.locator('#audio').evaluate(a=>!a.ownerDocument.fullscreenElement),id+' real player end and direct exit');
   if(id==='koharu')await f.locator('#tapeEnd').click();
   else {await f.locator('#tapeRecord').click();await f.locator('#stationEnd').click()}
   await p.locator('body[data-page=after]').waitFor();
 };
 const resume=async id=>{await p.reload();await a('continue');return await frame(id)};
 f=await quick('koharu',0);
 f=await resume('koharu');
 ok(await f.locator('#ending').isVisible()&&await f.locator('[data-ending=objective]').isEnabled(),'reload before decision restores choice');
 await a('undoQuick');f=await frame('koharu');
 ok((await f.locator('#conversationText').innerText())===line&&(await s()).states.koharu.facts.length===first.facts.length&&!Object.keys((await s()).route.fast).length,'undo restores same interview page and investigation');
 f=await quick('koharu',0);await f.locator('#changeProgrammeCuts').click();await wait();
 ok(await f.locator('#rundownDialog').isVisible(),'chapter shortcut can go back to edit');
 await f.locator('[data-portrait-reading=back]').click();await wait();f=await resume('koharu');
 ok((await s()).states.koharu.portraitSide==='back'&&!(await s()).states.koharu.radio.portraitSelection&&await f.locator('#ending').isHidden(),'edited choices survive reload');
 await a('undoQuick');await frame('koharu');f=await quick('koharu',0);await cast(f,'koharu','bad',0,true);
 ok(await pg()==='after'&&!(await s()).route.gifts.length,'leaving tape goes directly to the first farewell');
 await a('advance');await shot('flower-farewell');await a('advance');
 ok((await s()).route.gifts.join()==='koharu'&&/钥匙/.test(await p.locator('.intro h1').innerText()),'gift kept, letter responds to chosen bad ending');
 await p.reload();await a('new');await a('advance');
 ok(/抽屉缝/.test(await p.locator('#screen').innerText()),'resume from listener reply to studio night shift');
 for(const term of ['鱼丸','八秒钟','濑户悠']){await a('advance');ok((await p.locator('#screen').innerText()).includes(term),'handover '+term)}
 await shot('handover');
 const introText=await p.locator('#screen').innerText();
 ok(await pg()==='handover'&&/濑户悠/.test(introText)&&/久世律/.test(introText)&&/赎金/.test(introText)&&!/泵房|骨折|打了|停手/ .test(introText),'listener letter and previous programme precede guest without giving away the case');
 await a('unfold');await shot('letter-2');
 ok(await pg()==='letter'&&(await s()).route.read.join()==='koharu'&&await p.locator('.letter-view article p').count()===1,'second letter not accepted yet');
 await home();await shot('one-case');await a('board');await shot('unread');
 ok(!/久世|律|临界|募款|八秒/.test(await p.locator('.board').innerText()),'second sender and story hidden in incoming list');
 await a('openLetter');await a('unfold');await a('accept');let r=await frame('ritsu');const prior=JSON.stringify((await s()).states.koharu);
 r=await quick('ritsu',1);await a('undoQuick');r=await frame('ritsu');
 ok((await s()).states.ritsu.intro===0&&JSON.stringify((await s()).states.koharu)===prior,'undo in second chapter leaves the first unchanged');
 r=await quick('ritsu',1);await cast(r,'ritsu','objective',1,true);
 ok(await pg()==='after'&&JSON.stringify((await s()).states.koharu)===prior,'return to record then finish, first programme stays intact');
 await a('advance');await shot('pick-farewell');await a('advance');await a('advance');await a('advance');await a('advance');await shot('cleared');
 const saved=await s();ok(saved.logs.map(l=>l.kind).join()==='bad,objective'&&saved.route.gifts.length===2&&saved.route.done.length===2,'two choices preserved separately');
 ok(!await p.locator('.case').count()&&await p.locator('.tape-progress .character-tape').count()===2&&await p.locator('.desk-gift').count()===2&&await p.locator('#room .studio-prop img').evaluateAll(ns=>ns.length===2&&ns.every(n=>n.complete&&n.naturalWidth>800)),'two original cassettes, two illustrated gifts');
 for(const [width,height] of [[1440,900],[1024,768],[768,600],[390,844],[360,640]]){
   await p.setViewportSize({width,height});await shot('home-'+width);
   const okLayout=await p.evaluate(()=>{
      const m=document.querySelector('.menu').getBoundingClientRect();
      return [...document.querySelectorAll('.desk-gift')].every(el=>{
        const b=el.getBoundingClientRect(),target=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        const art=document.querySelector('#room .studio-prop.'+(el.classList.contains('koharu')?'koharu':'ritsu')).getBoundingClientRect();
        return Math.abs(art.x-b.x)<.5&&Math.abs(art.y-b.y)<.5&&Math.abs(art.width-b.width)<.5&&getComputedStyle(document.querySelector('#room'),'::after').zIndex==='1'&&b.width>=40&&b.left>0&&b.top>0&&b.right<innerWidth&&b.bottom<innerHeight&&el.contains(target)&&(b.left>=m.right||b.top>=m.bottom||b.bottom<=m.top)
      })
   });ok(okLayout,'clickable objects clear of menu '+width);
 }
 await p.setViewportSize({width:1366,height:768});
 for(const id of ['koharu','ritsu']){await a('gift:'+id);await shot('gift-'+id);await home()}
 await a('archive');await a('read:0');await a('revisit:0');await a('skip');ok(await pg()==='archive'&&(await s()).logs.length===2,'replay does not advance the story');
 await home();await a('slots');await a('slot:1');await a('new');await a('skip');await shot('skip-first');
 ok(await pg()==='letter'&&!/小满|林师傅|一把椅子|两页/.test(await p.locator('.letter-view').innerText()),'skip does not assume a sign-off');
 await a('accept');await frame('koharu');f=await quick('koharu',0);await cast(f,'koharu','good',0,false);
 await a('skip');ok(await pg()==='handover'&&(await s()).route.gifts.length===1&&/濑户悠/.test(await p.locator('.intake').innerText()),'skip farewell still introduces next letter');await a('unfold');
 await a('accept');r=await frame('ritsu');const early=await r.locator('#radioStoryBody').innerText();
 ok(!/泵房|打了|骨折|问出|地址/.test(early),'visitor introduction leaves case open');r=await quick('ritsu',1);await cast(r,'ritsu','bad',1,false);await a('skip');
 ok(await pg()==='home'&&(await s()).route.gifts.length===2&&!(await s()).watched.length,'CG optional for both chapters, no false watched marks');
  const verified=await p.evaluate(async()=>{let durations=[];for(const [k,n] of [['radio',3],['bgm',5]])for(let i=1;i<=n;i++){const a=new Audio('audio/'+k+'/'+i+'.mp3');await new Promise((res,rej)=>{a.onloadedmetadata=res;a.onerror=rej});durations.push(a.duration)}return durations});
 ok(verified.length===8&&verified.every(n=>n>50),'eight MP3 slots decode');
 ok(errors.length===0,'no errors or missing assets');
 }catch(err){console.log(err.stack);errors.push(String(err));await shot('issue');process.exitCode=1}
 finally{console.log('tracks requested',Array.from(req));console.log(errors.slice(0,2));fs.writeFileSync(out+'result.json',JSON.stringify({results,errors,req:Array.from(req)},null,2));await b.close()}
})();
