const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v362/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1280,height:720}});
 p.setDefaultTimeout(6000);
 await p.addInitScript(()=>{window.allAudio=[];const A=window.Audio;window.Audio=class extends A{constructor(...args){super(...args);window.allAudio.push(this)}}});
 const errors=[],results=[],req=new Set();
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url()+' '+r.failure()?.errorText)});
 p.on('request',r=>{const m=r.url().match(/audio\/(bgm|radio)\/\d\.mp3/);if(m)req.add(m[0])});
 try{
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('.home');

 const k=JSON.parse(fs.readFileSync('validation/koharu/objective.json')),r=JSON.parse(fs.readFileSync('validation/ritsu/objective.json')).slot.states.ritsu;
 await p.evaluate(async([k,r])=>{const x=Vault.current();x.intro=true;for(const [id,d] of [['koharu',k],['ritsu',r]]){Route.open(x,id);Ledger.accept(x,id,d);Route.finish(x,Ledger.latest(x,id))}await Vault.store()},[k,r]);
 await p.reload();await p.waitForSelector('.desk-gift');await p.mouse.move(1,1);
 // Only record the isolated test page. Keep its actual frame timestamps.
 const dir=out+'motion/';
 fs.mkdirSync(dir,{recursive:true});
 const cdp=await p.context().newCDPSession(p);
 const stamps=[];let start=0;
 cdp.on('Page.screencastFrame',e=>{
   cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});
   if(!start||e.metadata.timestamp<start)return;
   if(stamps.length&&e.metadata.timestamp-stamps.at(-1).t<.016)return;
   stamps.push({data:Buffer.from(e.data,'base64'),t:e.metadata.timestamp});
 });
 await p.mouse.move(640,360);
 await p.mouse.click(640,360);await p.waitForSelector('.studio-camera.spinning');
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:1280,maxHeight:720,everyNthFrame:1});
 await p.waitForTimeout(220);
 const clock=()=>p.evaluate(()=>{const a=allAudio.find(a=>a.src.endsWith('/bgm/1.mp3'));return {stamp:(performance.timeOrigin+performance.now())/1000,pos:a.currentTime,gain:a.volume,passTime:document.querySelector(".street-light").getAnimations()[0].currentTime}});
 const sample=await clock();start=sample.stamp;
 // Hold the camera still for the entire pass so the light can be judged on its own.
 await p.waitForTimeout(8050);
 const final=await clock();
 await cdp.send('Page.stopScreencast');
 assert(stamps.length>35);
 const result={lightPeak:2.9+4.3*.455-sample.passTime/1000,start:stamps[0].t-sample.stamp+sample.pos,duration:final.stamp-stamps[0].t,gain:final.gain,frames:stamps.length,drift:final.pos-sample.pos-final.stamp+sample.stamp,errors};
 // Resample the time-stamped screencast directly to the encoder. Raw frames stay in memory.
 const {spawn}=require('node:child_process'),{once}=require('node:events');
 const dest='release/DEAD_AIR_v3.6.2_home.mp4',fps=30;
 const enc=spawn(process.env.FFMPEG||'ffmpeg',[
   '-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0',
   '-ss',String(Math.max(0,result.start)),'-i',path.join(root,'audio/bgm/1.mp3'),'-t','8','-vf','scale=in_range=full:out_range=tv,format=yuv420p',
   '-af','volume='+result.gain+',afade=t=in:d=0.12,afade=t=out:st=7.45:d=0.55','-c:v','libx264','-threads','4',
   '-crf','16','-preset','veryfast','-c:a','aac','-b:a','192k','-movflags','+faststart',dest
 ],{stdio:['pipe','ignore','inherit'],windowsHide:true});
 const finish=once(enc,'exit');let idx=0;
 for(let i=0;i<8*fps;i++){
   const t=stamps[0].t+i/fps;
   while(idx<stamps.length-1&&stamps[idx+1].t<=t)idx++;
   if(!enc.stdin.write(stamps[idx].data))await once(enc.stdin,'drain');
 }
 enc.stdin.end();
 assert.equal((await finish)[0],0);
 console.log(dest);
 fs.writeFileSync(dir+'audio.json',JSON.stringify(result,null,2));console.log(result);
 assert(!errors.length);
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})();
