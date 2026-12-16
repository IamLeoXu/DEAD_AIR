// Isolated Pages-style subpath. No server, user profile, or remote network.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v37/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1280,height:800}}),errors=[];
  p.setDefaultTimeout(14000);
  p.on('pageerror',e=>errors.push(String(e)));
  const url='https://onair.test/dead-air/';
  let waitFor='',missing=false,held=[],images=0;
  await p.addInitScript(()=>{const A=Audio;window.music=[];window.Audio=class extends A{constructor(...args){super(...args);music.push(this)}}});
  await p.route('**/*',async r=>{
   const req=r.request(),u=new URL(req.url());
   if(!u.href.startsWith(url))return r.abort();
   const f=decodeURIComponent(u.pathname.slice(10)),src=path.join(root,f);
   if(!fs.existsSync(src)||!fs.statSync(src).isFile())return r.fulfill({status:404});
   if(req.resourceType()==='image')images++;
   if(waitFor&&f.includes(waitFor)){
     if(missing)return r.fulfill({status:404});
     await new Promise(ok=>held.push(ok));
   }
   if(req.resourceType()==='media'){
     const buf=fs.readFileSync(src),range=req.headers().range,start=Number(range?.match(/bytes=(\d+)/)?.[1]||0);
     const headers={'accept-ranges':'bytes','content-type':'audio/mpeg'};
     if(range)headers['content-range']='bytes '+start+'-'+(buf.length-1)+'/'+buf.length;
     return r.fulfill({status:range?206:200,headers,body:buf.subarray(start)});
   }
   return r.fulfill({path:src});
  });
  const action=id=>p.locator('[data-action="'+id+'"]').last().click();
  const release=()=>{waitFor='';held.splice(0).forEach(fn=>fn())};
  const delayed=async()=>{for(let i=0;i<100&&!held.length;i++)await p.waitForTimeout(80);assert(held.length,'resource held '+waitFor)};
  waitFor='audio/bgm/1.mp3';
  await p.goto(url+'index.html',{waitUntil:'domcontentloaded'});await delayed();
  assert(await p.locator('#stationLoad').isVisible());release();await p.locator('.home').waitFor();
  await p.evaluate(k=>{const s=Vault.current();s.intro=true;Route.open(s,'koharu');Ledger.accept(s,'koharu',k,AirConfig.legacyTitles.koharu);Route.finish(s,Ledger.latest(s,'koharu'));return Vault.store()},JSON.parse(fs.readFileSync('validation/koharu/objective.json','utf8')));
  await action('new');await action('unfold');waitFor='/character/v110/angry.png';await action('accept');await delayed();
  assert(await p.locator('#loading').isVisible());await p.waitForTimeout(400);release();
  await p.locator('#loading').waitFor({state:'hidden'});console.log('Studio held until expression decoded');
  assert.equal(await p.evaluate(()=>music.filter(a=>a.dataset.score&&a.readyState>=3).length),5);
  await p.waitForFunction(()=>music.some(a=>a.dataset.score==='audio/bgm/2.mp3'&&!a.paused&&!a.muted&&a.currentTime>0));
  console.log('Web scores decoded, selected studio cue audible');
  await action('leave');await action('home');await action('tapes');
  waitFor='koharu/execution/assets/character/';await action('listen:koharu');await delayed();
  const cg=p.frameLocator('#player iframe');
  await p.waitForTimeout(850);await p.keyboard.press('Space');
  assert(await cg.locator('#enter').isDisabled());assert(await p.locator('#loading').isVisible());
  await p.screenshot({path:out+'loading.jpg'});release();
  await p.locator('#loading').waitFor({state:'hidden',timeout:35000});
  assert(await cg.locator('#audio').evaluate(a=>a.paused&&a.currentTime===0&&a.src.startsWith('blob:')));
  const count=images;
  await cg.locator('#enter').click();await cg.locator('#opening').waitFor({state:'hidden',timeout:22000});
  await p.waitForTimeout(530);
  assert(await p.evaluate(()=>music.every(a=>a.paused)));
  const get=()=>cg.locator('#audio').evaluate(a=>a.currentTime);
  assert(await get()<5,'station time must not seek the tape');
  await cg.locator('#play').click();const at=await get();
  await p.evaluate(()=>{const now=performance.now.bind(performance);performance.now=()=>now()+61000;document.dispatchEvent(new Event('visibilitychange'))});
  await p.waitForTimeout(300);assert(Math.abs((await get())-at)<.05);
  for(const t of [12,41,89,139,192]){
   await cg.locator('#seek').evaluate((x,t)=>{x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}))},t);
   await p.waitForTimeout(180);assert(Math.abs((await get())-t)<.1);
  }
  assert.equal(images,count);console.log('Library blocked, CG separate clock, scrubbing without downloads');
  await action('leave');await action('listen:koharu');await p.locator('#loading').waitFor({state:'hidden',timeout:35000});assert.equal(await get(),0);
  await action('leave');
  waitFor='v112/anger.png';missing=true;
  await p.goto(url+'chapters/ritsu/execution/index.html',{waitUntil:'domcontentloaded'});
  await p.locator('#tapeLoad.failed').waitFor();assert(await p.locator('#enter').isDisabled());
  console.log('404 held',await p.locator('#tapeLoad .load-label').innerText());
  missing=false;waitFor='execution/assets/bgm.mp3';await p.locator('.load-retry').click({noWaitAfter:true});await delayed();
  assert(await p.locator('#enter').isDisabled());release();
  await p.locator('#tapeLoad').waitFor({state:'hidden'});assert(await p.locator('#enter').isEnabled());
  assert(await p.locator('#audio').evaluate(a=>a.duration>169&&a.currentTime===0&&a.paused));
  assert.deepEqual(errors,[]);console.log('Retry complete, recording waited for whole body, no page errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
