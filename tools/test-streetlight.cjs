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
 try{
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('.home');

 const light='.street-light';
 const browserPackage=process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright');
 const {PNG}=require(path.resolve(browserPackage,'../playwright-core/lib/utilsBundle.js'));
 ok(await p.locator('[clip-path="url(#pass-glass)"] ellipse').count()===1,'one continuous glow on the glass');
 const projection=await p.locator('.studio-plane').boundingBox();
 const clip={x:Math.floor(projection.x+projection.width*795/1920),y:Math.floor(projection.y+projection.height*380/1080),width:Math.floor(projection.width*838/1920),height:Math.floor(projection.height*123/1080)};
 const info=()=>p.evaluate(()=>{
   const box=document.querySelector('.street-light');
   const move=id=>new DOMMatrix(getComputedStyle(box.querySelector('.'+id)).transform).e;
   const t=box.getAnimations()[0],timing=t.effect.getTiming();
   return {position:move('street-halo'),mixer:move('meter-reflection'),foreground:move('console-spill'),alpha:+getComputedStyle(box).opacity,
     paint:box.style.getPropertyValue('--lamp-tint'),delay:timing.delay,duration:timing.duration,phase:(t.currentTime-timing.delay)/timing.duration};
 });
 const at=async v=>{
   await p.locator(light).evaluate((el,f)=>el.getAnimations({subtree:true}).forEach(a=>{
     a.pause();const k=a.effect.getTiming();a.currentTime=k.delay+f*k.duration;
   }),v);
   return info();
 };
 const pre=await info();
 ok(pre.alpha===0&&pre.phase<0,'window is quiet on entry');
 const heartbeat=await p.evaluate(async()=>{
   const s=document.querySelector('.street-light'),g=s.getAnimations()[0],vs=[];
   const k=g.effect.getTiming();
   return new Promise(resolve=>{function tick(t){
     if(g.playState==='idle'||g.currentTime>=k.duration+k.delay-40){resolve(vs);return}
     if(g.currentTime>k.delay)vs.push([t,+getComputedStyle(s).opacity]);
     requestAnimationFrame(tick);
   }requestAnimationFrame(tick)});
 });
 ok(heartbeat.length>40&&Math.max(...heartbeat.map(x=>x[1]))>.98&&heartbeat.at(-1)[1]<.025,'first car enters and fades back to darkness');
 await p.waitForFunction(()=>document.querySelector('.street-light').style.getPropertyValue('--lamp-tint')==='#c4e3ff');
 const quiet=await info();ok(quiet.alpha===0&&quiet.delay>10000,'quiet interval after the first car');
 // Freeze the rest of the room. Measure the actual rendered light above the sill.
 await p.evaluate(()=>document.getAnimations().forEach(a=>a.pause()));
 const pixels=async t=>{
   const state=await at(t);
   const {data}=PNG.sync.read(await p.screenshot({clip,type:'png'}));
   return {state,data};
 };
 const base=await pixels(0),curve=[];
 for(const phase of [.11,.22,.31,.38,.42,.45,.48,.51,.54,.58,.64,.72,.8,.91,.99]){
   const {data,state}=await pixels(phase);let sum=0;
   for(let i=0;i<data.length;i+=4)sum+=Math.max(0,.213*(data[i]-base.data[i])+.715*(data[i+1]-base.data[i+1])+.072*(data[i+2]-base.data[i+2]));
   curve.push({phase,brightness:sum/(data.length/4),alpha:state.alpha});
 }
 const peak=curve.reduce((a,b)=>a.brightness>b.brightness?a:b);
 const fraction=t=>curve.find(row=>row.phase===t).brightness/peak.brightness;
 ok(peak.phase>=.38&&peak.phase<=.54&&peak.brightness>2,'brightest over the main window');
 ok(fraction(.22)<.35&&fraction(.72)<.35&&fraction(.11)<.09&&fraction(.91)<.09,'both ends much dimmer than the peak');
 ok(curve.filter(m=>m.brightness>.85*peak.brightness).length<=4,'brief crest without a broad plateau');
 const l=await at(.32),mid=await at(peak.phase);await p.screenshot({path:out+'passing-cool.jpg',quality:95});
 const r=await at(.58);
 ok(l.position<mid.position&&mid.position<r.position&&mid.alpha<.98,'opposite direction with a different peak intensity');
 ok(r.position-l.position>r.mixer-l.mixer&&r.mixer-l.mixer>r.foreground-l.foreground,'room picks up a softer, shorter reflection');
 const stopped=await at(1);ok(stopped.alpha===0,'no light remains after pass');
 for(const [width,height] of [[390,844],[1024,768],[1920,820]]){
   await p.setViewportSize({width,height});await at(.29);
   const pass=await p.evaluate(()=>{const plane=document.querySelector('.studio-plane').getBoundingClientRect(),s=document.querySelector('.street-light'),b=s.getBoundingClientRect();
     return Math.abs((b.x-plane.x)/plane.width-380/1920)<.001&&Math.abs((b.y-plane.y)/plane.height-105/1080)<.001&&getComputedStyle(s).pointerEvents==='none'});
   ok(pass,'light stays registered at '+width);await p.screenshot({path:out+'night-'+width+'.jpg',quality:93});
 }
 ok(!errors.length,'no console or resource errors');
 fs.writeFileSync(out+'street.json',JSON.stringify({results,pre,quiet,l,mid,r,curve,frames:heartbeat.length,errors},null,2));
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})();
