// Test the same-origin Web Audio path. All HTTP responses come from the supplied package in memory.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const page=await b.newPage();page.setDefaultTimeout(4800);
   const errors=[],data={};page.on('pageerror',e=>errors.push(String(e)));
   await page.route('**/*',async r=>{
     const u=new URL(r.request().url()),p=u.pathname.substring(1);
     if(u.host!=='dead-air.test')return r.abort();
     if(!p)return r.fulfill({contentType:'text/html',body:'<button onclick="Mixer.band(1048)">Radio</button><div id="strip"></div><script>window.Vault={pref:{volume:65}};</script><script src="config/receiver.js"></script><script src="core/sound.js"></script>'});
     if(/^(config\/receiver|core\/sound)\.js$/.test(p))return r.fulfill({path:path.join(root,p)});
     if(!/^audio\/(radio|bgm)\/[12345]\.mp3$/.test(p))return r.abort();
     const buf=fs.readFileSync(path.join(root,p)),range=r.request().headers().range;
     const start=Number(range?.match(/bytes=(\d+)/)?.[1]||0);
     const h={'accept-ranges':'bytes','content-type':'audio/mpeg'};
     if(range)h['content-range']='bytes '+start+'-'+(buf.length-1)+'/'+buf.length;
     return r.fulfill({status:range?206:200,headers:h,body:buf.subarray(start)});
   });
   await page.addInitScript(()=>{
     window.meters=[];const link=AudioNode.prototype.connect;
     AudioNode.prototype.connect=function(dst,...args){
       if(this instanceof DynamicsCompressorNode && dst instanceof AudioDestinationNode){
         const meter=this.context.createAnalyser();meter.fftSize=2048;
         link.call(this,meter);meters.push(meter);return link.call(meter,dst);
       }
       return link.call(this,dst,...args);
     };
     window.rms=i=>{const m=meters[i];if(!m)return 0;const a=new Float32Array(m.fftSize);m.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length)};
   });
   await page.goto('https://dead-air.test/');await page.evaluate(()=>{const el=document.querySelector('#strip');el.innerHTML='<i></i>'.repeat(20);Mixer.meter(el)});
   await page.click('button');
   for(const [i,dial] of [1048,1064,1092].entries()){
     if(i)await page.evaluate(d=>Mixer.band(d),dial);
     await page.waitForFunction(i=>rms(i)>.0005,i);data[dial]=await page.evaluate(i=>rms(i),i);
     await page.waitForFunction(()=>+document.querySelector('#strip').dataset.level>0);
   }
   await page.evaluate(()=>Mixer.silence());await page.waitForFunction(()=>[0,1,2].every(i=>rms(i)<.000001));
   await page.waitForFunction(()=>+document.querySelector('#strip').dataset.level===0);
   for(const n of [1,2,3,4,5]){
     await page.evaluate(n=>Mixer.bgm(n),n);
     await page.waitForFunction(()=>+document.querySelector('#strip').dataset.level>4);
     data['bgm'+n]=await page.evaluate(async()=>{
       let values=[];
       for(let j=0;j<16;j++){values.push(+document.querySelector('#strip').dataset.level);await new Promise(res=>setTimeout(res,65))}
       return values;
     });
     assert(new Set(data['bgm'+n]).size>=2);
     await page.evaluate(()=>Mixer.silence());
     await page.waitForFunction(()=>+document.querySelector('#strip').dataset.level===0);
   }
   assert.deepEqual(errors,[]);console.log(data,'filtered channels play, mute works');
   fs.writeFileSync('validation/v36/web-audio.json',JSON.stringify({data,errors,pass:true},null,2));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
