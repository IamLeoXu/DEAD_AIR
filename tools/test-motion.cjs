const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v362/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1366,height:768}});
 p.setDefaultTimeout(6000);
 const errors=[],results=[];
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url()+' '+r.failure()?.errorText)});
 const ok=(v,name)=>{assert(v,name);results.push(name);console.log('✓',name)};
 const a=async id=>p.locator('[data-action="'+id+'"]:visible').last().click();
 const wait=()=>p.waitForTimeout(120);
 try{
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('.home');

 const k=JSON.parse(fs.readFileSync('validation/koharu/objective.json')),r=JSON.parse(fs.readFileSync('validation/ritsu/objective.json')).slot.states.ritsu;
 await p.evaluate(async([k,r])=>{const x=Vault.current();x.intro=true;for(const [id,d] of [['koharu',k],['ritsu',r]]){Route.open(x,id);Ledger.accept(x,id,d);Route.finish(x,Ledger.latest(x,id))}await Vault.store()},[k,r]);
 await p.reload();await p.waitForSelector('.desk-gift');await p.mouse.move(1,1);
 await p.mouse.click(925,548);await p.mouse.move(1,1);
 await p.waitForSelector('.studio-camera.spinning');
 await p.waitForFunction(()=>document.querySelector('.studio-camera').getBoundingClientRect().x>-4.6);
 await p.waitForTimeout(750);
 const sample=async()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect();
    const c=box('.studio-camera'),f=box('.sky-offset'),menu=box('.home'),edges=[-c.x,-c.y,c.right-innerWidth,c.bottom-innerHeight];
    const err=Math.max(...['ritsu','koharu'].map(id=>{
      const prop=box('.studio-prop.'+id),hit=box('.desk-gift.'+id);
      return Math.max(Math.abs(prop.x-hit.x),Math.abs(prop.y-hit.y),Math.abs(prop.width-hit.width));
    }));
    return {x:c.x,y:c.y,sky:f.x,menu:[menu.x,menu.y],edges,err,lamp:getComputedStyle(q('.lamp-breathe')).opacity,
      dial:getComputedStyle(q('.vu-hand')).transform,level:+q('.meter').dataset.level,swing:parseFloat(q('.analog-bank').style.getPropertyValue('--swing')),
      label:getComputedStyle(q('.platter')).transform,spin:getComputedStyle(q('.platter')).animationPlayState};
 });
 const start=await sample();await p.screenshot({path:out+'left.png'});
 await p.mouse.move(1365,767);const frames=[start];
 for(let i=0;i<25;i++){await p.waitForTimeout(55);frames.push(await sample())}
 await p.screenshot({path:out+'right.png'});
 await p.waitForFunction(()=>document.querySelector('.studio-camera').getBoundingClientRect().x<-14.52);
 await p.waitForTimeout(550);const end=await sample();frames.push(end);
 ok(Math.abs(end.x-start.x)>8&&Math.abs(end.sky-start.sky)<3,'depth at the window');
 ok(frames.every(e=>Math.min(...e.edges)>=0&&e.err<.7&&e.menu.join()===start.menu.join()),'no gutter, fixed menu and registered gift hit areas in motion');
 ok(new Set(frames.map(x=>x.lamp)).size>8,'light varies while idle');
 ok(new Set(frames.map(x=>x.dial)).size>5&&frames.every(f=>!f.level||Math.abs(f.swing+38-3.74*f.level)<.01),'VU signals follow actual music level');
 ok(new Set(frames.map(x=>x.label)).size>5,'record turns during playback');
 for(const id of ['koharu','ritsu']){
   const object=p.locator('.studio-prop.'+id+' .object'),hit=p.locator('.desk-gift.'+id);
   const state=()=>object.evaluate(e=>[getComputedStyle(e).transform,getComputedStyle(e).filter]);
   const initial=await state();await hit.hover();const states=[];
   for(let i=0;i<14;i++){states.push(await state());await p.waitForTimeout(26)}
   ok(states.every(x=>x[0]===initial[0])&&states.at(-1)[1]!==initial[1],id+' hover brightens without changing scale, angle or position');
   ok(await hit.locator('.memory-caption').isVisible(),'hover '+id);
   await p.screenshot({path:out+'hover-'+id+'.jpg',quality:93});
 }
 await p.mouse.move(26,26);await p.waitForTimeout(260);await p.locator('.desk-gift.koharu').focus();await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');await p.waitForTimeout(230);
 ok(await p.evaluate(()=>{const e=document.querySelector('.studio-prop.koharu .object'),m=new DOMMatrix(getComputedStyle(e).transform);
  return document.activeElement.matches('.desk-gift.koharu')&&Math.abs(m.a*m.d-m.b*m.c-.84)<.001}),'keyboard focus preserves candy wrapper perspective');
 const still=()=>p.evaluate(()=>!document.querySelector('.street-light').getAnimations({subtree:true}).length&&getComputedStyle(document.querySelector('.studio-plane')).display==='none'&&getComputedStyle(document.querySelector('.studio-camera')).transform==='none');
 await a('settings');await a('toggle:lowMotion');await a('dismiss');await p.mouse.move(8,8);await wait();ok(await still(),'station preference freezes room');
 await a('settings');await a('toggle:lowMotion');await a('dismiss');await p.emulateMedia({reducedMotion:'reduce'});await wait();ok(await still(),'OS preference freezes room');
 await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>Mixer.silence());await wait();ok((await sample()).spin==='paused','turntable stops when muted');
 await p.evaluate(()=>window.oldPass=document.querySelector('.street-light').getAnimations({subtree:true}));
 await a('tuner');ok(await p.locator('.studio-plane').count()===0&&await p.evaluate(()=>oldPass.length>0&&oldPass.every(e=>e.playState==='idle')),'all room effects removed outside the main menu');
 ok(!errors.length,'no errors');
 fs.writeFileSync(out+'motion.json',JSON.stringify({results,frames,errors},null,2));
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})();
