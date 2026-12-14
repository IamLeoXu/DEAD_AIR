// Verify actual playhead, gains, signal continuity and a contiguous, non-random readout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v36/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1366,height:768}});
 const errors=[],results=[],series={};p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const A=window.Audio;window.tracks=[];window.Audio=class extends A{constructor(...args){super(...args);tracks.push(this)}}});
 const check=(condition,name)=>{assert(condition,name);console.log(name);results.push(name)};
 const click=id=>p.locator('[data-action="'+id+'"]:visible').last().click();
 const sample=async(label,count=18)=>{
   const values=await p.evaluate(async count=>{
     const data=[];
     for(let i=0;i<count;i++){
       const strip=document.querySelector('.meter'),lit=[...strip.children].map(el=>+el.classList.contains('lit')).join('');
       if(lit.length!==20||/01/.test(lit)||lit.replaceAll('0','').length!==Number(strip.dataset.level))throw Error('bad strip '+lit);
       data.push(+strip.dataset.level);await new Promise(r=>setTimeout(r,57));
     }
     return data;
   },count);series[label]=values;return values
 };
 try{
   await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('.home');
   check((await sample('sleep',5)).every(v=>!v),'before permission: dark');
   await click('settings');
   const volume=async n=>{await p.locator('#volume').evaluate((el,n)=>{el.value=String(n);el.dispatchEvent(new Event('input',{bubbles:true}))},n);await p.waitForTimeout(620)};
   await volume(68);await click('dismiss');
   const active=await sample('home',32);
   check(Math.max(...active)>9&&new Set(active).size>=3,'home follows changing signal');
   await p.screenshot({path:out+'meter.jpg',quality:94});
   await click('settings');await volume(0);
   check((await sample('mute',6)).every(v=>!v),'volume zero clears all LEDs');
   await volume(30);await click('dismiss');
   const low=await sample('low');
   const avg=xs=>xs.reduce((a,b)=>a+b)/xs.length;
   check(avg(low)<avg(active)&&avg(low)>0,'gain changes output');
   for(const n of [2,3,4,5]){
     await p.evaluate(n=>Mixer.bgm(n),n);await p.waitForTimeout(620);
     // Allow for a quiet intro. Still require an audible, changing signal.
     const a=await sample('bgm'+n,n===4?80:32);check(Math.max(...a)>2&&new Set(a).size>=2,'BGM '+n);
   }
   await p.evaluate(()=>Mixer.bgm(1));await p.waitForTimeout(650);
   const map=await p.evaluate(()=>{const row=StationLevels.tracks['audio/bgm/1.mp3'],buf=atob(row.values);
      const v=Array.from(buf,x=>x.charCodeAt(0)),xs=v.map((_,i)=>v.slice(i,i+12)).slice(40,-50).map(z=>z.reduce((a,b)=>a+b)/z.length);
      const mid=xs.find((v,i)=>v>=169&&v<173&&Math.max(...vAt(i))<181&&Math.min(...vAt(i))>161);
      function vAt(i){return v.slice(i+40,i+52)}
      if(mid===undefined)throw Error('No stable mid-level excerpt');
      return [Math.min(...xs),Math.max(...xs),mid].map(x=>(40+xs.indexOf(x))/StationLevels.hz)});
   const near=async t=>{await p.evaluate(t=>{const a=tracks.find(x=>x.src.endsWith('bgm/1.mp3'));a.currentTime=t;a.playbackRate=.25},t);
     await p.waitForTimeout(540);return avg(await sample('jump'+t,4))};
   const hi=await near(map[1]),lo=await near(map[0]),mid=await near(map[2]);
   console.log({map,hi,mid,lo});check(hi>mid+2&&mid>lo+1&&lo<=1,'meter follows seeks across three levels including below the -54 dB floor');
   await p.evaluate(()=>{tracks.find(a=>!a.paused).pause()});await p.waitForTimeout(630);
   check((await sample('pause',4)).every(x=>x===0),'pause clears signal');
   await click('tuner');
   for(const n of [1048,1064,1092,1079]){
     await click('freq:'+n);await p.waitForTimeout(420);const a=await sample('radio'+n,14);
     check(Math.max(...a)>0,'signal '+n);
   }
   await p.evaluate(()=>Mixer.silence());await p.waitForTimeout(150);
   check((await sample('quiet',6)).every(x=>!x),'stops on silence');
   check(!errors.length,'no script errors');
 }catch(e){console.error(e);errors.push(e.stack);process.exitCode=1}
 finally{fs.writeFileSync(out+'meter.json',JSON.stringify({results,errors,series},null,2));await b.close()}
})();
