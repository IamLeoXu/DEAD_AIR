const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(5500);
 const pack=process.argv[2]||'after',data={};
 try{
 await p.goto(pathToFileURL(path.resolve(process.argv[3]||'.','index.html')).href);
 await p.waitForSelector('.menu');await p.waitForTimeout(650);
 data.desktop=await p.evaluate(async()=>{
  const frame=()=>new Promise(requestAnimationFrame);
  const results={};
  for(const [name,steps] of [['idle',[null]],['menu',['archive','home','settings','dismiss','tapes','home']]]){
   const times=[];let last=await frame();for(let n=0;n<60;n++){const k=steps[n%steps.length];if(k)document.querySelector('[data-action="'+k+'"]')?.click();const t=await frame();times.push(t-last);last=t}
   const sorted=times.sort((a,b)=>a-b);results[name]={p50:Math.round(sorted[30]),p90:Math.round(sorted[54]),over50:sorted.filter(t=>t>50.2).length};
  }
  return results
 });
 await p.evaluate(()=>{document.querySelector('[data-action="new"]').click();document.querySelector('[data-action="skip"]')?.click();});
 if(await p.locator('[data-action="openLetter"]').count())await p.locator('[data-action="openLetter"]').click();
 if(await p.locator('[data-action="accept"]').count())await p.locator('[data-action="accept"]').click();
 if(await p.locator('[data-action="play"]').count())await p.locator('[data-action="play"]').click();
 await p.locator('#loading[hidden]').waitFor({state:'attached'});
 const f=p.frames().find(f=>f.url().includes('koharu/index.html'));
 await f.locator('#radioSceneSkip').click();await p.waitForTimeout(200);
 data.saveBatch=await p.evaluate(async()=>{
  let msgs=0,tx=0;
  const orig=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(...args){tx++;return orig.apply(this,args)};
  window.addEventListener('message',e=>{if(e.data?.event==='save')msgs++});
  window.perfData=()=>({msgs,tx});
 });
 await f.evaluate(()=>{const g=ChapterGame,s=g.getState();for(let i=0;i<24;i++){s.lifeFocus='bench'+i;g.save()}s.lifeFocus='choice';g.save()});
 await p.waitForTimeout(550);data.saveBatch=await p.evaluate(()=>perfData());
 console.log(data);fs.writeFileSync('validation/perf-'+pack+'.json',JSON.stringify(data,null,2));
 }finally{await b.close()}
})();
