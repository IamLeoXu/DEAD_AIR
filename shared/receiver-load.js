// Each document owns only the resources it will use. Keep the current tape isolated from FM.
(() => {
 'use strict';
 const failed=[];
 window.addEventListener('error',e=>{
   const el=e.target;
   if(el instanceof HTMLScriptElement||el instanceof HTMLLinkElement&&el.rel==='stylesheet')failed.push(el.src||el.href);
 },true);
 function check(){
   if(failed.length)throw Error(failed[0].split('/').pop());
   for(const sheet of document.querySelectorAll('link[rel=stylesheet]'))if(!sheet.sheet)throw Error(sheet.href.split('/').pop());
 }
 function panel(node,label,retry){
   node.classList.add('signal-load');
   node.setAttribute('role','status');
   node.innerHTML='<span class="load-band">AFTER HOURS　 /　 FM 107.9</span><div aria-hidden="true" class="load-freq"></div><div class="load-label"></div><div class="load-count"></div><button class="load-retry" type="button" hidden>重新接收</button>';
   const msg=node.querySelector('.load-label'),count=node.querySelector('.load-count'),btn=node.querySelector('button');
   btn.onclick=retry;
   let timer;
   const show=()=>{
     clearTimeout(timer);node.hidden=false;node.classList.remove('failed');
     msg.textContent=label;count.textContent='';btn.hidden=true;
     timer=setTimeout(()=>{btn.hidden=false;count.textContent='仍在接收，可以继续等待'},20000);
   };
   show();
   return {show,progress(n,total){count.textContent=n+' / '+total},
     hide(){clearTimeout(timer);node.hidden=true},
     fail(reason){clearTimeout(timer);node.hidden=false;node.classList.add('failed');
       msg.textContent='接收中断　'+reason;count.textContent='';btn.hidden=false}
   };
 }
 async function pool(tasks,progress){
   let next=0,done=0,stopped=false;
   progress(0,tasks.length);
   async function worker(){
     while(!stopped&&next<tasks.length){
       try{await tasks[next++]()}catch(err){stopped=true;throw err}
       if(!stopped)progress(++done,tasks.length);
     }
   }
   await Promise.all(Array.from({length:Math.min(8,tasks.length)},worker));
   check();
 }
 async function picture(img,src){
   if(!img.src)img.src=src;
   try{
     if(!img.complete)await new Promise((ok,no)=>{
       img.addEventListener('load',ok,{once:true});img.addEventListener('error',no,{once:true});
     });
     if(!img.naturalWidth)throw Error();
     if(img.decode)await img.decode();
   }catch{throw Error(src.split('/').pop())}
 }
 // Keep strong references. Changing a portrait must not require another network round trip.
 const retained=new Map();
 function images(paths){
   return [...new Set(paths)].map(src=>async()=>{
     const img=new Image();retained.set(src,img);await picture(img,src);
   });
 }
 function studio(id,progress){
   const shared=['../../shared/workbench/assets/studio.png','../../shared/workbench/assets/hardware-wear.png',
     'assets/studio.png','assets/keys.webp','assets/envelope.webp','assets/signal-only.svg'];
   const files=id==='ritsu'?[
     'assets/tape-mark.svg','assets/character/v110/neutral.png?v=0.8.1',
     ...['neutral','angry','regret','relaxed','defensive','stand-front','stand-back'].map(x=>'assets/character/v110/'+x+'.png'),
     ...['line-desk','records-desk','ritsu-workshop'].map(x=>'assets/backgrounds/v111/'+x+'.png')
   ]:[
     'assets/tape-decal.png','execution/assets/ui/koharu-tape-decal.png','assets/chapter-shared/line-desk.png','assets/chapter-shared/records-desk.png',
     'assets/city.webp','assets/paper-vault.webp','assets/empty-windows.webp',
     ...['held-letter','covered-face','open-hands','calm-empty-hands'].map(x=>'execution/assets/character/details/'+x+'.png'),
     ...['clasped-keys','front-clasped-keys','front-held-letter','calm-empty-hands'].map(x=>'execution/assets/character/details/'+x+'.png?v=0.8.1'),
     ...['stand-reaching-profile','stand-bowed'].map(x=>'execution/assets/character/shadows/'+x+'.png')
   ];
   return pool(images([...shared,...files]),progress);
 }
 async function recording(audio,signal){
   if(location.protocol==='file:')await signal.prepareLocalMedia();
   else{
     // A partial range may be playable for a moment, then fail half-way through a shot.
     const response=await fetch(signal.originalMusic);
     if(!response.ok||response.status===206)throw Error('bgm.mp3');
     const blob=await response.blob();
     if(!blob.size)throw Error('bgm.mp3');
     signal.blobUrl=URL.createObjectURL(blob);audio.src=signal.blobUrl;audio.load();
   }
   audio.preload='auto';
   if(audio.error)throw Error('bgm.mp3');
   if(audio.readyState<3)await new Promise((resolve,reject)=>{
     audio.addEventListener('canplay',resolve,{once:true});
     audio.addEventListener('error',()=>reject(Error('bgm.mp3')),{once:true});
   });
   if(!Number.isFinite(audio.duration)||audio.duration<=0)throw Error('bgm.mp3');
 }
 async function tape(film,audio,signal,progress){
   const source=film.assetCache||film.cache;
   const tasks=[()=>recording(audio,signal),...images(['../../../shared/player/assets/ui/hardware-wear.png?v=0.27',
     ...Array.from(document.querySelectorAll('link[as=image]'),el=>el.href)])];
   for(const asset of source.values())if(asset.image instanceof HTMLImageElement)
     tasks.push(()=>picture(asset.image,asset.src));
   for(const clip of Object.values(film.animations||{}))for(const f of clip.frames)tasks.push(async()=>{
     f.image=new Image();f.image.decoding='sync';await picture(f.image,f.src);f.ready=true;
   });
   await pool(tasks,progress);
   for(const asset of source.values())if(!asset.ready)throw Error(asset.src);
   await document.fonts.ready;
   film.render(0);film.needsPaint=true;
 }
 window.ReceiverLoad={panel,studio,tape,home:progress=>pool(images(['shared/workbench/assets/studio.png','shared/wordmark.svg','shared/flower.png','shared/pick.png',
   'chapters/koharu/execution/assets/ui/koharu-tape-decal.png','chapters/ritsu/assets/tape-mark.svg',
   'chapters/koharu/execution/assets/character/shadows/stand-reaching-profile.png','chapters/ritsu/assets/character/v110/stand-front.png']).concat([()=>Mixer.prepare(1),()=>Mixer.prepare(5)]),progress)};
})();
