// Each frequency runs against the same wall clock, even while the listener is away.
(() => {
 'use strict';
 const channels=[
   {dial:1048,name:'沿江路况',file:1},{dial:1064,name:'夜航音乐',file:2},
   {dial:1079,name:'AFTER HOURS',file:0},{dial:1092,name:'午夜剧场',file:3}
 ];
 const level=()=>Vault.pref.muted?0:Math.max(0,Math.min(1,Number(Vault.pref.volume??42)/100));
 const music=[0,.62,.42,.45,.34,.56],banks=new Map();
 const age=()=>performance.now()/1000;
 const offsets=channels.map(()=>.17+Math.random()*.62),origin=age();
 let awake=false,mode=0,target='',air=null,ctx,noiseGain,fadeTimer,detune=0,noiseAmount=0;
 function context(){
   if(!window.AudioContext)return;
   ctx ||= new AudioContext();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   return ctx;
 }
 // An unmonitored branch reads the real post-filter bus on the web, without
 // playing the signal twice. Local music uses the decoded RMS at its playhead.
 let analyser,samples,strip,listener,rolling=false,tick=0,shown=0,last=0,amplitude=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const curves=new Map(),matched=new WeakMap();
 // MP3 duration estimates can change once the decoder reaches the last frame.
 // Validate once per source, not once per frame after a successful match.
 function mapFor(a,key){
   const row=window.StationLevels?.tracks[key];
   if(!row)return;
   if(matched.get(a)!==key){
     if(!Number.isFinite(a.duration)||Math.abs(a.duration-row.duration)>.13)return;
     matched.set(a,key);
   }
   return row;
 }
 function tap(ac,source){
   if(!analyser){
     analyser=ac.createAnalyser();analyser.fftSize=2048;
     samples=new Float32Array(analyser.fftSize);
   }
   source.connect(analyser);
 }
 function localRMS(a){
   const key=a.dataset.score||(a.currentSrc||a.src).split('/').slice(-3).join('/');
   const table=window.StationLevels,row=mapFor(a,key);
   if(!row)return 0;
   if(!curves.has(key))curves.set(key,atob(row.values));
   const map=curves.get(key),i=Math.floor(a.currentTime*table.hz);
   if(i>=map.length)return 0;
   const val=map.charCodeAt(i);
   return val?Math.pow(10,(val-255)/60)*a.volume:0;
 }
 function readBus(){
   let power=0,playing=false;
   for(const {audio:a,tapped} of banks.values()){
     if(a.paused||a.muted||!a.volume||a.ended||a.seeking||a.readyState<2)continue;
     playing=true;
     if(!tapped)power+=localRMS(a)**2;
   }
   if(analyser&&ctx?.state==='running'&&(playing||noiseAmount)){
     analyser.getFloatTimeDomainData(samples);
     let sum=0;
     for(let i=0;i<samples.length;i++)sum+=samples[i]*samples[i];
     power+=sum/samples.length;
   }
   return Math.sqrt(power);
 }
 function paintMeter(n){
   if(!strip)return;
   if(shown!==n){
     for(let i=Math.min(n,shown);i<Math.max(n,shown);i++)strip.children[i].classList.toggle('lit',i<n);
     shown=n;
   }
   const changed=strip.dataset.level!==String(n);
   if(changed)strip.dataset.level=String(n);
   if(listener){
     const a=banks.get(target)?.audio;
     const playing=!!(a&&!a.paused&&!a.muted&&a.volume>0&&!a.ended&&a.readyState>=2);
     if(changed||rolling!==playing){rolling=playing;listener(n,playing)}
   }
 }
 function meterStep(t){
   tick=0;
   if(!strip||!strip.isConnected||document.hidden||document.body.dataset.page==='player')return;
   if(!awake||!level()||(!target&&!noiseAmount)){
     amplitude=0;last=0;paintMeter(0);return;
   }
   const calm=reduced.matches||Vault.pref.lowMotion,dt=last?t-last:1000;
   if(dt>=(calm?165:24)){
     const raw=readBus();
     const tau=raw>amplitude?(calm?105:14):(calm?310:113);
     amplitude+= (raw-amplitude)*(1-Math.exp(-dt/tau));
     const db=20*Math.log10(Math.max(1e-7,amplitude));
     paintMeter(Math.max(0,Math.min(20,Math.ceil((db+54)/2))));
     last=t;
   }
   if(!tick)tick=requestAnimationFrame(meterStep);
 }
 function wakeMeter(){
   if(strip&&!tick&&!document.hidden&&document.body.dataset.page!=='player')tick=requestAnimationFrame(meterStep);
 }
 function meter(el,notify=null){
   listener=notify;rolling=false;strip=el;shown=0;
   if(!el){cancelAnimationFrame(tick);tick=0;last=0;amplitude=0;return}
   el.dataset.level='0';wakeMeter();
 }
 document.addEventListener('visibilitychange',wakeMeter);
 // The browser blocks Web Audio from reading a file:// media element. For local
 // playback use the matching prefiltered edition. HTTP playback can filter live.
 function tuneColour(a,id){
   if(location.protocol==='file:'||!window.AudioContext)return;
   const ac=context(),[lo,hi,hz,boost]=window.ReceiverMixes[id].profile;
   const filter=(type,frequency,Q,gain=0)=>new BiquadFilterNode(ac,{type,frequency,Q,gain});
   const chain=ac.createGain();chain.channelCount=1;chain.channelCountMode='explicit';
   const output=chain.connect(filter('highpass',lo,-3)).connect(filter('peaking',hz,.87,boost))
     .connect(filter('lowpass',hi,-2)).connect(filter('lowpass',hi*1.17,-2))
     .connect(new DynamicsCompressorNode(ac,{threshold:-15,knee:10,ratio:2.6,attack:.006,release:.18}));
   output.connect(ac.destination);tap(ac,output);
   ac.createMediaElementSource(a).connect(chain);return true;
 }
 // One monotonic clock, with bar one anchored on the first playback of each BGM.
 // Off-screen tracks are paused. No background decoders or timeupdate polling.
 function align(row,margin=.055){
   const a=row.audio,d=a.duration;
   if(!Number.isFinite(d)||!d||(!row.live&&row.epoch===null))return;
   const elapsed=row.live?offsets[row.id]*d+age()-origin:age()-row.epoch;
   const at=((elapsed%d)+d)%d;
   // Avoid clicks from unnecessary seeks when changing pages within one cue.
   const distance=Math.abs(at-a.currentTime);
   if(Math.min(distance,d-distance)>margin){a.currentTime=at;return true}
   return false;
 }
 function play(row){
   const a=row.audio;
   if(row!==banks.get(target)||row.wait||row.failed||!a.paused)return;
   row.sync=a.readyState<1;
   row.catching=true;row.correcting=false;a.muted=true;
   if(!row.sync)align(row);
   a.play().catch(()=>{});
 }
 // Keep each required HTTP score in the station document, never in the CG transport.
 // The three optional FM programmes still stream on demand.
 const prepared=new Map(),pending=new Map();
 async function prepare(n){
   if(location.protocol==='file:')return;
   const key='bgm/'+n,src='audio/'+key+'.mp3';
   if(prepared.has(key)||banks.has(key))return;
   if(pending.has(key))return pending.get(key);
   const task=(async()=>{
     let blobUrl;
     try{
       const response=await fetch(src);
       if(!response.ok||response.status===206)throw Error();
       const data=await response.blob();
       blobUrl=URL.createObjectURL(data);
       const a=new Audio();
       a.dataset.score=src;a.preload='auto';
       await new Promise((ok,no)=>{
         a.addEventListener('canplay',ok,{once:true});a.addEventListener('error',no,{once:true});
         a.src=blobUrl;
       });
       if(!Number.isFinite(a.duration)||a.duration<=0)throw Error();
       prepared.set(key,a);
     }catch{
       if(blobUrl)URL.revokeObjectURL(blobUrl);
       throw Error(src);
     }finally{pending.delete(key)}
   })();
   pending.set(key,task);return task;
 }
 function media(key){
   if(banks.has(key))return banks.get(key);
   const id=key.startsWith('radio/')?Number(key.slice(6)):0,src='audio/'+key+'.mp3';
   const a=prepared.get(key)||new Audio(),row={id,audio:a,live:!!id,wait:false,failed:false,sync:false,epoch:null};
   banks.set(key,row);
   // A range request on Pages can take seconds between metadata and the first
   // audible sample. Only the selected station track may synchronise, never a tape.
   a.addEventListener('waiting',()=>{
     if(row!==banks.get(target)||a.paused||row.correcting||a.seeking||a.playbackRate!==1)return;
     row.catching=true;a.muted=true;
   });
   a.addEventListener('playing',()=>{
     if(row!==banks.get(target)||a.paused)return;
     if(!row.live&&row.epoch===null)row.epoch=age()-a.currentTime;
     if(row.catching&&!row.correcting){
       row.catching=false;
       if(align(row,.13)){row.correcting=true;return}
     }
     row.correcting=false;a.muted=false;
   });
   a.addEventListener('seeked',()=>{
     if(row===banks.get(target)&&row.correcting&&!a.paused&&a.readyState>=3){
       row.correcting=false;a.muted=false;
     }
   });
   a.preload='none';a.loop=true;a.volume=0;
   a.onerror=()=>{
     if(row.rendered){
       row.rendered=false;row.sync=true;a.src=src;play(row);
     }else row.failed=true;
   };
   a.addEventListener('loadedmetadata',()=>{
     if(!row.tapped)mapFor(a,(a.currentSrc||a.src).split('/').slice(-3).join('/'));
     if(row.wait){
       row.wait=false;
       if(Math.abs(a.duration-window.ReceiverMixes[id].duration)<.002){
         row.rendered=true;a.src='shared/receiver/'+id+'.ogg';
       }
       play(row);
      }else if(row.sync&&row===banks.get(target)){align(row);row.sync=false}
   });
   if(id&&location.protocol==='file:'&&window.ReceiverMixes?.[id]&&a.canPlayType('audio/ogg; codecs=opus')){
     row.wait=true;a.preload='metadata';
   }else if(location.protocol!=='file:'&&window.AudioContext){
     try{
       if(id)row.tapped=tuneColour(a,id);
       else{
         const ac=context(),srcNode=ac.createMediaElementSource(a);
         srcNode.connect(ac.destination);tap(ac,srcNode);row.tapped=true;
       }
     }catch{ /* Keep native playback available when Web Audio is unavailable. */ }
   }
   if(!a.src)a.src=src;
   return row;
 }
 // Crossfade scores. The monitor dips more quickly, before the radio takes over.
 function blend(){
   clearTimeout(fadeTimer);
   const t=performance.now();
   let busy=false;
   for(const row of banks.values()){
     const a=row.audio, f=row.fade;
     if(!f)continue;
     const k=Math.min(1,Math.max(0,(t-f.time)/f.ms));
     a.volume=f.start+(f.goal-f.start)*k*(2-k);
     if(k<1){busy=true;continue}
     a.volume=f.goal;row.fade=null;
     if(!f.goal&&!a.paused)a.pause();
   }
   if(busy)fadeTimer=setTimeout(blend,16);
 }
 function mix(hard=false,ms=420){
   target=!awake||!level()?'':air?(air.file?'radio/'+air.file:'bgm/5'):mode?'bgm/'+mode:'';
   if(target){
     const active=media(target);
     if(active.audio.paused)play(active);
     else if(active.audio.readyState>=3&&!active.audio.seeking)active.audio.muted=false;
   }
   for(const [key,row] of banks){
     const a=row.audio,active=key===target;
     const goal=active?level()*(air?.file ? .82 : music[air?5:mode]||0):0;
     if(!goal&&(hard||!a.volume)){
       row.fade=null;a.volume=0;if(!a.paused)a.pause();continue;
     }
     if(row.fade?.goal===goal&&row.fade.ms<=ms)continue;
     row.fade=a.volume===goal?null:{start:a.volume,goal,time:performance.now(),ms:row.live?82:ms};
   }
   blend();wakeMeter();
 }
 function hiss(amount){
   noiseAmount=amount;wakeMeter();
   const gain=awake?amount*level():0;
   if(!gain&&!noiseGain)return;
   try{
     const ac=context();if(!ac)return;
     if(!noiseGain){
       const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);
       for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
       const noise=ac.createBufferSource();noise.buffer=b;noise.loop=true;
       noiseGain=ac.createGain();noiseGain.gain.value=0;
       const hp=new BiquadFilterNode(ac,{type:'highpass',frequency:520,Q:-2});
       const lp=new BiquadFilterNode(ac,{type:'lowpass',frequency:6850,Q:-2});
       noise.connect(hp).connect(lp).connect(noiseGain).connect(ac.destination);tap(ac,noiseGain);noise.start();
     }
     const t=ac.currentTime;
     noiseGain.gain.cancelScheduledValues(t);
     noiseGain.gain.setTargetAtTime(gain,t,.024);
     if(!gain)noiseGain.gain.setValueAtTime(0,t+.18);
   }catch{}
 }
 function band(value,{standby=false}={}){
   const near=channels.reduce((a,b)=>Math.abs(value-a.dial)<Math.abs(value-b.dial)?a:b);
   detune=Math.abs(near.dial-value);
   const found=detune===0?near:null;
   // A locked return feed before a broadcast carries receiver hiss only.
   const feed=standby&&found?.file===0?null:found;
   if(air!==feed||mode!==0){mode=0;air=feed;mix(false,104)}
   // Reception noise belongs to the radio volume control. UI click settings are independent.
   hiss(found?(found.file ? .0085 : .004):Math.min(.115,.043+.012*detune));
   return found;
 }
 function bgm(n){
   mode=n;air=null;hiss(0);mix(!n);
 }
 function dip(){
   mode=0;air=null;hiss(0);mix(false,115);
 }
 document.addEventListener('visibilitychange',()=>{
   const row=banks.get(target);
   if(!document.hidden&&row&&!row.audio.paused)align(row);
 });
 function wake(){
   if(!awake){awake=true;mix();hiss(noiseAmount)}
   else if(target&&banks.get(target)?.audio.paused)mix();
   if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
 }
 addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
 window.Mixer={channels,prepare,bgm,dip,band,meter,refresh(){mix(!level(),105);hiss(noiseAmount)},silence(){bgm(0)}};
})();
