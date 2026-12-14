const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const root=path.resolve(process.argv[2]||'.'),out='validation/v36/';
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

 const k=JSON.parse(fs.readFileSync('validation/koharu/objective.json')),r=JSON.parse(fs.readFileSync('validation/ritsu/objective.json')).slot.states.ritsu;
 await p.evaluate(async([k,r])=>{const x=Vault.current();x.intro=true;for(const [id,d] of [['koharu',k],['ritsu',r]]){Route.open(x,id);Ledger.accept(x,id,d);Route.finish(x,Ledger.latest(x,id))}await Vault.store()},[k,r]);
 await p.reload();await p.waitForSelector('.desk-gift');await p.mouse.move(1,1);
 for(const [width,height] of [[1366,768],[1024,768],[768,600],[390,844],[360,640],[1920,820],[820,1060]]){
   await p.setViewportSize({width,height});await shot('studio-'+width);
 }
 await p.setViewportSize({width:1366,height:768});await p.locator('.desk-gift.ritsu').hover();await shot('pick-hover');
 await a('slots');await a('slot:1');await a('new');await a('skip');await a('accept');await frame('koharu');await a('finish');const f=await frame('koharu');await f.locator('[data-ending=bad]').click();await shot('monitor');
 console.log(await p.evaluate(()=>allAudio.map(a=>[a.src.split('/').slice(-2).join('/'),a.volume,a.currentTime,a.paused])));
 await a('freq:1079');await shot('monitor-ready');await a('goLive');await wait();await shot('air');console.log('phase',(await s()).states.koharu.radio.phase);
 }catch(err){console.log(err.stack);errors.push(String(err));await shot('problem');process.exitCode=1}
 finally{console.log(errors.slice(0,3));await b.close()}
})();