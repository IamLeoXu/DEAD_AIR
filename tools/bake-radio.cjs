// Make optional mono receiver mixes for file:// where Chrome silences MediaElementSource.
// No server, downloads, package changes or modification of the original MP3s.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
process.chdir(path.resolve(__dirname,'..'));
const destination='shared/receiver/';
const rate=48000,profiles=[[180,5260,1550,2.5],[135,6230,2080,2],[195,4800,1120,3.2]];
// Ogg framing, 1-second pages and an accurate final granule.
function ogg(packets,total,id){
 const head=Buffer.alloc(19);head.write('OpusHead');head[8]=1;head[9]=1;head.writeUInt16LE(312,10);head.writeUInt32LE(rate,12);
 const tags=Buffer.alloc(24);tags.write('OpusTags');tags.writeUInt32LE(8,8);tags.write('DEAD AIR',12);
 const pages=[];
 function page(items,pos,flags){
   const sizes=[];
   for(const packet of items){let l=packet.length;while(l>=255){sizes.push(255);l-=255}sizes.push(l)}
   if(sizes.length>255)throw Error('Ogg packet overflow');
   const h=Buffer.alloc(27);h.write('OggS');h[5]=flags;h.writeBigUInt64LE(BigInt(pos),6);
   h.writeUInt32LE(1079000+id,14);h.writeUInt32LE(pages.length,18);h[26]=sizes.length;
   const bytes=Buffer.concat([h,Buffer.from(sizes),...items]);
   let crc=0;
   for(const b of bytes){
     crc^=b<<24;
     for(let k=0;k<8;k++)crc=(crc<<1)^((crc<0)?0x04c11db7:0);
   }
   bytes.writeUInt32LE(crc>>>0,22);pages.push(bytes);
 }
 page([head],0,2);page([tags],0,0);
 for(let i=0;i<packets.length;i+=40){
   const group=packets.slice(i,i+40),end=i+group.length;
   page(group,end===packets.length?total+312:end*960,end===packets.length?4:0);
 }
 return Buffer.concat(pages);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const tab=await browser.newPage(),catalog={};
   await tab.goto(pathToFileURL(path.resolve('index.html')).href);
   fs.mkdirSync(destination,{recursive:true});
   for(let id=1;id<=3;id++){
     const file='audio/radio/'+id+'.mp3',src=fs.readFileSync(file);
     console.log('Processing',file);
     const data=await tab.evaluate(async({src,file,profile,rate})=>{
       const meta=new Audio();meta.preload='metadata';
       await new Promise((ok,fail)=>{meta.onloadedmetadata=ok;meta.onerror=fail;meta.src=file});
       const raw=Uint8Array.from(atob(src),s=>s.charCodeAt(0));
       const buf=await new OfflineAudioContext(1,1,rate).decodeAudioData(raw.buffer);
       const ctx=new OfflineAudioContext(1,buf.length,rate),input=ctx.createBufferSource();input.buffer=buf;
       function filter(type,hz,q,gain=0){return new BiquadFilterNode(ctx,{type,frequency:hz,Q:q,gain})}
       const [lo,hi,hz,gain]=profile;
       input.connect(filter('highpass',lo,-3)).connect(filter('peaking',hz,.87,gain))
         .connect(filter('lowpass',hi,-2)).connect(filter('lowpass',hi*1.17,-2))
         .connect(new DynamicsCompressorNode(ctx,{threshold:-15,knee:10,ratio:2.6,attack:.006,release:.18})).connect(ctx.destination);
       input.start();const mono=(await ctx.startRendering()).getChannelData(0);
       let peak=0,sum=0;
       for(const x of mono){peak=Math.max(peak,Math.abs(x));sum+=x*x}
       const rms=Math.sqrt(sum/mono.length),amp=Math.min(.88/(peak||1),.14/(rms||1));
       for(let i=0;i<mono.length;i++)mono[i]=.94*Math.tanh(1.22*mono[i]*amp);
       const packets=[];let problem='';
       const enc=new AudioEncoder({output(chunk){
          const a=new Uint8Array(chunk.byteLength);chunk.copyTo(a);
          packets.push(btoa(String.fromCharCode(...a)));
       },error(e){problem=e.message}});
       enc.configure({codec:'opus',sampleRate:rate,numberOfChannels:1,bitrate:64000,opus:{frameDuration:20000}});
       for(let i=0;i<mono.length;i+=960*32){
         const block=mono.subarray(i,i+960*32);
         const ad=new AudioData({format:'f32',sampleRate:rate,numberOfChannels:1,numberOfFrames:block.length,timestamp:Math.round(i*1e6/rate),data:block});
         enc.encode(ad);ad.close();
         if(enc.encodeQueueSize>12)await new Promise(resolve=>enc.addEventListener('dequeue',resolve,{once:true}));
         if(problem)throw Error(problem);
       }
       await enc.flush();enc.close();
       return {duration:meta.duration,packets,frames:mono.length,peak,rms,amp};
     },{file,src:src.toString('base64'),profile:profiles[id-1],rate});
     const {packets,frames,duration,peak,rms,amp}=data;
     if(!packets.length||Math.abs(packets.length*960-frames)>1920)throw Error('audio packets incomplete');
     const encoded=ogg(packets.map(x=>Buffer.from(x,'base64')),frames,id);
     fs.writeFileSync(destination+id+'.ogg',encoded);
     const check=await tab.evaluate(async n=>{
       const a=new Audio();a.preload='metadata';return await new Promise((ok,fail)=>{a.onloadedmetadata=()=>ok(a.duration);a.onerror=()=>fail(Error('bad Ogg'));a.src='shared/receiver/'+n+'.ogg'})
     },id);
     console.log({duration,decoded:frames/rate,check,peak,rms,amp,size:encoded.length});
     if(Math.abs(check-frames/rate)>.02||Math.abs(check-duration)>.005*duration)throw Error('duration mismatch');
     catalog[id]={duration,hash:crypto.createHash('sha256').update(src).digest('hex'),profile:profiles[id-1]};
   }
   fs.writeFileSync('config/receiver.js','// tools/bake-radio.cjs, optional file playback editions\nwindow.ReceiverMixes='+JSON.stringify(catalog,null,2)+';\n');
   await require('./meter-map.cjs')(tab);
 } finally{await browser.close()}
})();
