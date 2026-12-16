// Drive the production mixer from the game's own controls and from the chapter cues.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v37/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1366,height:768}});
 const checks=[],report=[],errors=[];p.setDefaultTimeout(6000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.tracks=[];const A=window.Audio;window.Audio=class extends A{constructor(...args){super(...args);tracks.push(this)}}});
 function ok(c,n){assert(c,n);checks.push(n);console.log(n)}
 const a=id=>p.locator('[data-action="'+id+'"]:visible').last().click(),wait=t=>p.waitForTimeout(t);
 const sample=async n=>p.evaluate(n=>{
    const a=tracks.find(x=>x.src.endsWith('/bgm/'+n+'.mp3'));
    return a&&{time:performance.now()/1000,pos:a.currentTime,paused:a.paused,level:a.volume,duration:a.duration}
 },n);
 const listen=async n=>{await p.waitForFunction(n=>tracks.some(a=>a.src.endsWith('/bgm/'+n+'.mp3')&&a.currentTime>0&&a.volume>0&&!a.paused&&!a.seeking),n);await wait(90);return sample(n)};
 const check=async(n,base,name)=>{
    const now=await listen(n),expected=(base.pos+now.time-base.time)%now.duration,d=Math.abs(now.pos-expected),diff=Math.min(d,now.duration-d);
    report.push({name,n,expected,actual:now.pos,diff});console.log(expected,now.pos,diff);
    ok(diff<.29,name);
 };
 const cue=n=>p.evaluate(n=>Mixer.bgm(n),n);
 try{
   await p.goto(pathToFileURL(path.join(root,'index.html')).href);
   await a('settings');await listen(1);await a('dismiss');
   const one=await sample(1);ok(one.pos<1,'title started at its head');
   await a('tuner');await a('freq:1079');
   const five=await listen(5);ok(five.pos<1,'first FM cue at its head');
   await wait(320);ok((await sample(1)).paused,'inactive title decoder paused');
   const two=await (async()=>{await cue(2);return listen(2)})();
   await wait(500);await cue(3);const three=await listen(3);ok(two.pos<1&&three.pos<1,'first studio and deduction cues at their heads');
   await wait(740);await cue(2);await check(2,two,'studio continues across deduction');
   await wait(550);await cue(3);await check(3,three,'deduction continues across dialogue');
   await wait(530);await cue(4);const four=await listen(4);ok(four.pos<1,'first rundown at its head');
   await wait(500);await p.evaluate(()=>Mixer.dip());await wait(170);
   ok((await sample(4)).paused,'monitor fades out rather than decoding the score in the background');
   await p.evaluate(()=>Mixer.band(1064));await wait(1300);await cue(4);
   await check(4,four,'monitor interval counted');
   await wait(560);await cue(0);await wait(980);await cue(5);await check(5,five,'CG mute interval counted');
   await p.evaluate(()=>{Vault.pref.volume=0;Mixer.refresh()});await wait(840);
   await p.evaluate(()=>{Vault.pref.volume=42;Mixer.refresh()});await check(5,five,'muting preserves time');
   await a('freq:1092');await wait(520);
   if(process.env.REAL_MINUTE==='yes'){
      const remain=60-((await sample(1)).time-one.time);
      if(remain>0)await wait(1000*remain);
   }else{
      await p.evaluate(()=>{const original=performance.now.bind(performance);window.testOffset=60;performance.now=()=>original()+testOffset*1000});
   }
   await a('home');await check(1,one,'title after a minute away');await wait(560);
   await a('tuner');await a('freq:1079');await check(5,five,'FM wraps to correct loop');
   await a('home');await wait(600);await a('archive');await wait(300);await check(1,one,'same cue across menu pages');
   ok(await p.evaluate(()=>tracks.filter(a=>!a.paused).length===1),'only one stream after the crossfade');
   ok(errors.length===0,'no browser errors');
 }catch(e){errors.push(e.stack);console.error(e);process.exitCode=1}
 finally{fs.writeFileSync(out+(process.env.REAL_MINUTE==='yes'?'minute':'clock')+'.json',JSON.stringify({checks,report,errors},null,2));await b.close()}
})();
