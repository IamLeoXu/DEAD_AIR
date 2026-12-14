/* Chapter 02 | After the rain. Shared player and first-chapter print cuts. */
(() => {
 'use strict';
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=n=>(n=clamp(n),n*n*(3-2*n));
 class ExecutionFilm {
  constructor(data){
   this.data=data;this.picture=document.getElementById('picture');this.canvas=document.getElementById('scenery');this.ctx=this.canvas.getContext('2d',{alpha:false});this.lyric=document.getElementById('lyric');this.lines=['lyricOne','lyricTwo'].map(id=>document.getElementById(id));this.still=matchMedia('(prefers-reduced-motion:reduce)').matches;this.needsPaint=true;this.pixelRatio=Math.min(devicePixelRatio||1,2);this.cache=new Map();this.tints=new Map();
   this.props=this.loadGroup({...data.flashImages,...data.props});this.portraits=this.loadGroup(data.character.poses);this.walking=this.loadGroup(data.walk?.frames||{});this.plate=document.createElement('canvas');this.memoryStamp='';this.currentCue=null;this.kind=new URLSearchParams(location.search).get('ending')||'objective';this.resize();
  }
  loadGroup(group){return Object.fromEntries(Object.entries(group).map(([id,src])=>{let asset=this.cache.get(src);if(!asset){const image=new Image();asset={image,ready:false,src};this.cache.set(src,asset);image.onload=()=>{asset.ready=true;this.memoryStamp='';this.needsPaint=true;};image.decoding='async';image.src=src;}return[id,asset];}));}
  resize(){this.width=Math.round((this.picture.clientWidth||1180)*this.pixelRatio);this.height=Math.round((this.picture.clientHeight||480)*this.pixelRatio);for(const canvas of [this.canvas,this.plate]){canvas.width=this.width;canvas.height=this.height;}this.memoryStamp='';this.needsPaint=true;}
  getScene(t){const index=this.data.sections.findIndex(s=>t>=s.start&&t<s.end),s=this.data.sections[index]||this.data.sections.at(-1);return {scene:{...s,stage:'performance'},index:Math.max(0,index)};}
  shot(t){let index=0;while(index+1<this.data.cuts.length&&this.data.cuts[index+1].t<=t)index++;const s={...this.data.cuts[index],index};return s;}
  asset(id){return this.props[id]||this.portraits[id];}
  fill(ctx,color){ctx.fillStyle=color;ctx.fillRect(0,0,this.width,this.height);}
  polygon(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*this.width,y*this.height):ctx.moveTo(x*this.width,y*this.height));ctx.closePath();ctx.fill();}

  cover(ctx,id,x=0,y=0,w=1,h=1,focusX=.5,focusY=.5,alpha=1){const a=this.asset(id);if(!a?.ready)return;const im=a.image,ratio=(w*this.width)/(h*this.height),sw=Math.min(im.naturalWidth,im.naturalHeight*ratio),sh=sw/ratio;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(im,(im.naturalWidth-sw)*focusX,(im.naturalHeight-sh)*focusY,sw,sh,x*this.width,y*this.height,w*this.width,h*this.height);ctx.restore();}
  prop(ctx,id,x,y,height,angle=0,alpha=1,shadow=false){const allowed=this.currentFlash?.props||this.currentShot?.allowedProps;if(allowed&&!allowed.includes(id))return;if(this.currentShot?.soloProp&&id!==this.currentShot.prop)return;const a=this.asset(id);if(!a?.ready)return;const im=a.image,h=height*this.height,w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(x*this.width,y*this.height);ctx.rotate(angle*Math.PI/180);ctx.globalAlpha=alpha;if(shadow){ctx.shadowColor='#050c1b88';ctx.shadowOffsetX=this.width*.008;ctx.shadowOffsetY=this.height*.018;}ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}
  person(ctx,id,x=.7,y=.02,height=1.2,{flip=false,tint=null,alpha=1}={}){if(this.currentShot?.noHero)return;this.picture.dataset.hero=id;this.picture.dataset.heroGeometry=[id,x,y,height,flip].join('|');const a=this.portraits[id]||this.portraits.neutral;if(!a.ready)return;const im=a.image,h=height*this.height,w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(x*this.width,y*this.height);if(flip)ctx.scale(-1,1);ctx.globalAlpha=alpha;if(tint){const key=id+'|'+tint;let mask=this.tints.get(key);if(!mask){mask=document.createElement('canvas');mask.width=im.naturalWidth;mask.height=im.naturalHeight;const m=mask.getContext('2d');m.drawImage(im,0,0);m.globalCompositeOperation='source-in';m.fillStyle=tint;m.fillRect(0,0,mask.width,mask.height);this.tints.set(key,mask);}ctx.drawImage(mask,-w/2,0,w,h);}else ctx.drawImage(im,-w/2,0,w,h);ctx.restore();}

  feature(t){const rows=this.data.musicFeatures?.curve;if(this.still||!rows?.length)return {energy:0,onset:0,bass:0,high:0};const r=rows[Math.min(rows.length-1,Math.max(0,Math.floor(t/this.data.musicFeatures.step)))];return {energy:r[1],onset:r[2],bass:r[3],high:r[4]};}

  drawWalk(ctx,s,t){
   const cfg=this.data.walk,track=cfg.tracks[s.track||s.id],sequence=track.sequence;
   const elapsed=this.still?0:Math.max(0,t-(track.start??s.t))*(cfg.playbackRate??1);
   // Each clip plays once, then the last loops. Seeking uses the same source-frame holds as playback.
   let index=Math.floor(elapsed*cfg.fps+1e-7),part=0;
   while(part<sequence.length-1 && index>=cfg.clips[sequence[part]]){
    index-=cfg.clips[sequence[part++]];
   }
   const clip=sequence[part];
   index%=cfg.clips[clip];
   const key=clip+'-'+index,a=this.walking[key];
   // Integrate a velocity ramp so the street never jumps when the gait changes.
   const ramp=([begin,end])=>{
    const d=Math.max(0,elapsed-begin),span=end-begin;
    return d<span?d*d/(2*span):d-span/2;
   };
   const distance=cfg.panSpeed*(track.startPan?ramp(track.startPan):elapsed);
   const w=this.width,h=this.height;
   if(s.art==='crowd-night'){
    // The concourse has less overscan than the shopfront. Only the background travels.
    this.frame(ctx,s.art,1.105,.18+distance/.105,.53);
    this.wash(ctx,'#06112b',.27);
   }else{
    const bg=this.props[s.art];
    if(bg?.ready){
     const spare=Math.max(1,bg.image.naturalWidth/bg.image.naturalHeight*h-w);
     this.cover(ctx,s.art,0,0,1,1,Math.min(1,.15+distance*w/spare),.5);
     this.streetLight(ctx,s,t,distance);
    }
   }
   // The ProRes alpha frames keep one registration and one baseline.
   const H=h*cfg.height,W=H*cfg.width/cfg.heightPixels,X=w*cfg.x,Y=h*cfg.bottom;
   if(a?.ready){
    // A single ink silhouette, cached per drawing. Direction follows the passing light.
    const id='shadow/'+key;
    let mask=this.tints.get(id);
    if(!mask){
     mask=document.createElement('canvas');mask.width=a.image.naturalWidth;mask.height=a.image.naturalHeight;
     const c=mask.getContext('2d');c.drawImage(a.image,0,0);c.globalCompositeOperation='source-in';
     c.fillStyle='#000518';c.fillRect(0,0,mask.width,mask.height);this.tints.set(id,mask);
    }
    const offset=s.art==='crowd-night'?.042:.052*Math.cos(elapsed*.96);
    ctx.save();ctx.translate(X,Y);ctx.transform(1,0,offset,.98,0,0);
    ctx.globalAlpha=.64;ctx.drawImage(mask,-W*cfg.anchorX,-H,W,H);ctx.restore();
    ctx.drawImage(a.image,X-W*cfg.anchorX,Y-H,W,H);
   }
   const data=this.picture.dataset;
   data.walkFrame=key;data.hero='walk';data.walkRig=cfg.method;
   data.videoSourceTime=(index/cfg.fps).toFixed(6);
   data.actorX=cfg.x.toFixed(6);data.walkPan=distance.toFixed(6);
  }

  flashbackLayerAllowed(){return true;}
    printedMemory(ctx,cue){
      const w=this.width,h=this.height,panels=cue.printPanels||[],layout=cue.printLayout||'diptych',gap=Math.max(3,h*.012);
      const draw=(index,x,y,width,height)=>{
        const panel=panels[index%panels.length],asset=this.props[panel.asset];
        ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();ctx.fillStyle='#101d31';ctx.fillRect(x,y,width,height);
        if(asset?.ready&&this.flashbackLayerAllowed(panel)){
          const img=asset.image,zoom=panel.zoom||1,sw=Math.min(img.width,img.width/zoom),sh=Math.min(img.height,img.height/zoom);
          const cropW=Math.min(sw,sh*width/height),cropH=cropW*height/width;
          const px=clamp(panel.focusX??.5),py=clamp(panel.focusY??.5);
          ctx.drawImage(img,(img.width-cropW)*px,(img.height-cropH)*py,cropW,cropH,x,y,width,height);
        }
        ctx.restore();
      };
      ctx.fillStyle='#d9e9ef';ctx.fillRect(0,0,w,h);
      if(layout==='full')draw(0,0,0,w,h);
      else if(layout==='triptych')for(let i=0;i<3;i++)draw(i,i*(w+gap)/3,0,(w-2*gap)/3,h);
      else if(layout==='diagonal'){
        draw(0,0,0,w,h);ctx.save();ctx.beginPath();ctx.moveTo(w*.55,0);ctx.lineTo(w,0);ctx.lineTo(w,h);ctx.lineTo(w*.42,h);ctx.closePath();ctx.clip();draw(1,w*.25,0,w*.75,h);ctx.restore();
        ctx.strokeStyle='#d9e9ef';ctx.lineWidth=gap;ctx.beginPath();ctx.moveTo(w*.55,0);ctx.lineTo(w*.42,h);ctx.stroke();
      }else if(layout==='inset'){
        draw(0,0,0,w,h);const x=w*.6,y=h*.13,width=w*.31,height=h*.74;ctx.fillRect(x-gap,y-gap,width+gap*2,height+gap*2);draw(1,x,y,width,height);
      }else{const split=w*(cue.printSplit||.5);draw(0,0,0,split-gap/2,h);draw(1,split+gap/2,0,w-split-gap/2,h);}
    }
  memory(t){const cut=this.data.flashbacks.find(f=>t>=f.start&&t<f.end);if(!cut)return null;const sequence=this.still?0:cut.times?Math.max(0,cut.times.findIndex((at,i,a)=>t>=at&&t<(a[i+1]??cut.end))):Math.min(cut.assets.length-1,Math.floor((t-cut.start)/cut.step+1e-7)),id=cut.assets[sequence%cut.assets.length];return {id,index:sequence,cut};}

  setLyrics(cue,t){
   const l=this.lyric;
   l.dataset.echo='';
   if(!cue){
    this.lines.forEach(e=>e.textContent='');
    l.dataset.empty='true';l.dataset.cueStart='';l.dataset.type='';l.dataset.lead='';
    l.style.opacity='0';return;
   }
   // Layout belongs to the lyric. A second line inherits the format of the line
   // still on screen. Direct seeks and continuous playback resolve the same card.
   const pair=this.data.lyricPairs.find(([,next])=>next===cue.start);
   const first=pair?this.data.lyrics.find(c=>c.start===pair[0]):cue;
   const lines=pair?[first.en,cue.en]:this.data.lyricBreaks[cue.start]||[cue.en];
   const form=this.data.director.lyricFormats?.[first.start]||{};
   const score=form.score||(first.section.includes('chorus')?'chant':first.section==='bridge'?'quiet':'verse');
   const center=form.align==='center',right=form.align==='right',h=this.picture.clientHeight;
   for(let i=0;i<2;i++){
    const text=lines[i]||'';
    if(this.lines[i].textContent!==text)this.lines[i].textContent=text;
   }
   l.dataset.empty='false';l.dataset.cueStart=cue.start;l.dataset.lines=lines.length;
   l.dataset.align=form.align||'left';l.dataset.score=score;
   l.style.left=center?'13%':right?'48%':'5%';l.style.right=center?'13%':right?'5%':'48%';
   l.style.bottom=center?'9%':'8%';
   l.style.setProperty('--score-font',Math.max(19,Math.min(44,h*(center?.085:score==='chant'?.069:.058)))+'px');
   // The lead begins with the voice; only the large cut word waits for its consonant.
   l.dataset.type=form.type||'';
   l.dataset.lead=form.word?first.en.slice(0,-form.word.length).trim().toUpperCase():'';
   if(form.type)l.style.setProperty('--lead-font',Math.max(10,h*(form.type==='water'?.072:.057))+'px');
   l.style.opacity=(this.still||form.type||pair)?'1':String(smooth((t-cue.start)/.09));
  }
  renderStopped(){this.fill(this.ctx,'#080c15');this.setLyrics(null);this.picture.dataset.flashback='';this.picture.dataset.composition='standby';this.needsPaint=false;}


  // Crop within the source before scaling. Every plane keeps its native aspect ratio.
  panel(id){
   const [asset,zoom=1,focusX=.5,focusY=.5]=this.data.director.prints[id]||[id];
   return {asset,zoom,focusX,focusY};
  }
  frame(ctx,id,z=1,x,y,alpha=1){
   const panel=this.panel(id),a=this.asset(panel.asset);
   if(!a?.ready)return;
   const im=a.image,w=this.width,h=this.height;
   const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight)*Math.max(1,z*panel.zoom);
   const sw=w/scale,sh=h/scale;
   ctx.save();ctx.globalAlpha*=alpha;
   ctx.drawImage(im,(im.naturalWidth-sw)*(x??panel.focusX),(im.naturalHeight-sh)*(y??panel.focusY),sw,sh,0,0,w,h);
   ctx.restore();
  }
  maskArea(ctx,points,paint){
   ctx.save();ctx.beginPath();
   points.forEach(([x,y],i)=>i?ctx.lineTo(x*this.width,y*this.height):ctx.moveTo(x*this.width,y*this.height));
   ctx.closePath();ctx.clip();paint();ctx.restore();
  }
  wash(ctx,color,alpha,mode='source-over'){
   if(alpha<=0)return;
   ctx.save();ctx.globalCompositeOperation=mode;ctx.globalAlpha=clamp(alpha);this.fill(ctx,color);ctx.restore();
  }
  beat(s,t){
   if(this.still||!s.beats||t<s.beats[0])return {n:0,hit:0};
   let n=0;while(n+1<s.beats.length&&t>=s.beats[n+1])n++;
   return {n,hit:Math.max(0,1-(t-s.beats[n])/.235)**2};
  }
  print(ctx,s){
   if(s.plate&&!this.still)this.drumPrint(ctx,s.art,s.plate);
   else if(!s.pair)this.frame(ctx,s.art);
   else this.printedMemory(ctx,{printLayout:s.layout,printSplit:s.split||.47,
    printPanels:[s.art,s.pair,s.third].filter(Boolean).map(id=>this.panel(id))});
   if((s.solo==='impact'||s.negative)&&!this.still){
    // Contact print of the intervention, an eighth-note pickup.
    this.wash(ctx,'#fff',1,'difference');
    this.wash(ctx,'#2065df',1,'color');
    this.wash(ctx,'#2a73c2',.34,'screen');
   }
  }
  drawMemory(t,m){
   const stamp=m.cut.id+':'+m.index;
   if(stamp!==this.memoryStamp){
    const c=this.plate.getContext('2d'),pair=m.cut.pairs?.[m.index];
    this.fill(c,'#050c1a');
    this.print(c,{art:m.id,pair,plate:m.cut.plates?.[m.index],layout:m.index%2?'diptych':'diagonal'});
    this.memoryStamp=stamp;this.memoryLayout=pair?'pair':'full';
   }
   this.ctx.drawImage(this.plate,0,0);
   this.picture.dataset.flashback=m.id;this.picture.dataset.composition='flash-'+this.memoryLayout;
   this.picture.dataset.materialCount=this.memoryLayout==='pair'?'2':'1';
  }

  tableau(ctx,s,t,k){
   this.frame(ctx,s.art,(s.from??1)+((s.to??1)-(s.from??1))*k,s.fx,s.fy);
   if(s.dust)this.dust(ctx,t);
   if(s.beats)this.wash(ctx,'#aecbff',.148*this.beat(s,t).hit,'screen');
  }
  dust(ctx,t){
   if(this.still)return;
   const w=this.width,h=this.height;
   ctx.save();ctx.fillStyle='#fff2ce';
   for(let i=1;i<64;i++){
    const y=(i*.618034+t*(.014+i%4*.004))%1;
    const x=.535+.4*((i*.37217)%1)-.295*y+.019*Math.sin(i+t*.36);
    const r=h*(.0008+.00048*(i%4));
    ctx.globalAlpha=.54*Math.sin(y*Math.PI)**2*(.72+.28*Math.sin(1.3*t+i));
    ctx.fillRect(x*w,y*h,r,r);
   }
   ctx.restore();
  }

  flood(ctx,s,t,k){
   // Hold one registered shot across both plates. Only the doorway and reflection change.
   this.frame(ctx,'threshold');
   if(s.art==='arrival'){
    this.maskArea(ctx,[[.701,.1],[.891,.1],[.891,.7],[.96,1],[.637,1],[.701,.7]],()=>this.frame(ctx,'arrival'));
   }
   if(this.still)return;
   const beat=this.beat(s,t);
   const w=this.width,h=this.height,clock=Math.floor(t*20)/20;
   ctx.save();ctx.beginPath();ctx.rect(.705*w,.185*h,.19*w,.474*h);ctx.clip();
   ctx.strokeStyle='#c8eaff';ctx.lineWidth=.0017*h;
   for(let i=0;i<50;i++){
    const x=w*(.706+.189*((i*.73351)%1)),y=h*(.09+.61*((i*.546121+clock*(1.21+i%4*.133))%1));
    if(s.art==='arrival'&&x>.753*w&&x<.85*w&&i%6!==0)continue;
    ctx.globalAlpha=.14+.13*(i%3);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-h*.002,y+h*(.028+i%3*.018));ctx.stroke();
   }
   ctx.restore();
   for(const [x,y,phase] of [[.74,.81,.03],[.892,.755,.57],[.655,.94,.38],[.79,.709,.81]]){
    const age=(clock*.81+phase)%1;
    ctx.save();ctx.lineWidth=h*.0023;ctx.strokeStyle='#c0e5ff';ctx.globalAlpha=(.57+.36*beat.hit)*(1-age)**2;
    ctx.beginPath();ctx.ellipse(x*w,y*h,w*(.004+.044*age),h*(.002+.014*age),0,0,Math.PI*2);ctx.stroke();ctx.restore();
   }
  }


  streetLight(ctx,s,t,distance){
   if(this.still)return;
   const w=this.width,h=this.height,u=(t-s.t)/(s.end-s.t),{hit}=this.beat(s,t);
   // Pools of shop light are fixed to the moving facade. Only their reflections ripple.
   const phase=Math.floor(18*(t-s.t))/18;
   this.wash(ctx,'#02091e',.32-.09*hit);
   ctx.save();ctx.globalCompositeOperation='screen';
   for(const [i,center] of [.16,.426,.69,.955].entries()){
    const x=(center-distance)*w,amount=.08+.55*Math.pow(Math.max(0,1-Math.abs(u*4.5-i-.62)/1.24),2)+.11*hit;
    const glow=ctx.createRadialGradient(x,h*.52,0,x,h*.52,h*.52);
    glow.addColorStop(0,i===2?'#ffe2aa':'#d7eeff');glow.addColorStop(.38,'#5692e0');glow.addColorStop(1,'rgba(27,65,150,0)');
    ctx.fillStyle=glow;ctx.globalAlpha=amount;ctx.fillRect(x-h*.53,0,h*1.06,h*.78);
    for(let j=0;j<37;j++){
     const r=(j+.15)/37;
     const edge=Math.sin(j*42.21+phase*3.7)*.023+Math.cos(j*13.9+phase*2)*r*.044;
     ctx.fillStyle=j%4?'#86bbfe':'#ffedd1';
     ctx.globalAlpha=amount*(1-r*.89)*(.35+.18*Math.sin(j*16+phase));
     ctx.fillRect(x+w*edge-w*.02,h*(.735+r*.254),w*(.02+.042*Math.sin(7.1*j)**2),(.0012+.0032*r)*h);
    }
   }
   ctx.restore();
  }
  paper(ctx,s,t,k){
   this.fill(ctx,'#edf0ed');
   // Continuous sweep behind a completely locked portrait.
   const y=.70-.30*smooth(k);
   this.polygon(ctx,[[0,y],[1,y-.74],[1,y-.61],[0,y+.13]],'#09172f');
   this.polygon(ctx,[[0,y+.154],[1,y-.586],[1,y-.568],[0,y+.172]],'#1440ad');
   this.person(ctx,s.art,.705,-.055,1.325);
   this.wash(ctx,'#69baff',.075*this.beat(s,t).hit,'screen');
  }
  argument(ctx,s,t,k){
   this.frame(ctx,s.art);
   // Light retreats from the contract, then the two ends of the table.
   const {hit}=this.beat(s,t),w=this.width,h=this.height,x=w*(.25+.42*smooth(k));
   const shade=ctx.createLinearGradient(x-w*.49,0,x+w*.26,h*.56);
   shade.addColorStop(0,'rgba(0,5,24,.83)');shade.addColorStop(.6,'rgba(0,7,32,.42)');
   shade.addColorStop(.77,'rgba(0,6,32,.03)');shade.addColorStop(1,'rgba(0,5,24,.16)');
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
   this.wash(ctx,'#e1efff',.21*hit,'screen');
  }
  glass(ctx,s,t){
   const {hit}=this.beat(s,t),w=this.width,h=this.height;
   const pane=this.props.glass,art=this.props[s.reflection],band=s.reflection==='pickup';
   if(!pane?.ready)return;
   // All points trace the inner edge in the 1774 x 887 drawing. Even when the
   // viewport crops away the top of the glass the sill and left mullion must coincide.
   const sc=Math.max(w/1774,h/887)*1.01,dx=(w-1774*sc)*.6,dy=(h-887*sc)*.54;
   ctx.save();ctx.translate(dx,dy);ctx.scale(sc,sc);
   ctx.drawImage(pane.image,0,0,1774,887);
   const level=this.still?.44:.1+.115*smooth((t-s.t)/1.95)+(t>=s.lift?.28:0)+(t>=s.fade?.285:0);
   if(art?.ready){
    // A cached reflected image long enough to cover the entire pane. Feather only
    // the side that disappears behind the foreground fringe, never the metal frame.
    const key='reflection/'+s.reflection;
    let plate=this.tints.get(key);
    if(!plate){
     plate=document.createElement('canvas');plate.width=956;plate.height=746;
     const c=plate.getContext('2d'),im=art.image;
     const height=756,width=im.naturalWidth*height/im.naturalHeight;
     c.drawImage(im,band?580-width*.632:508-width*.457,-5,width,height);
     const fade=c.createLinearGradient(772,0,948,0);
     fade.addColorStop(0,'#fff');fade.addColorStop(1,'rgba(255,255,255,0)');
     c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,956,746);
     this.tints.set(key,plate);
    }
    ctx.save();ctx.beginPath();
    ctx.moveTo(122,0);ctx.lineTo(944,0);ctx.lineTo(944,676);
    ctx.lineTo(88,728);ctx.lineTo(108,338);ctx.closePath();ctx.clip();
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=level;
    ctx.drawImage(plate,0,0);
    ctx.globalAlpha=.115*hit;ctx.fillStyle=band?'#a8c3f0':'#2761fb';ctx.fillRect(0,0,956,746);
    ctx.restore();
   }
   ctx.restore();
   this.picture.dataset.hero='glass';
   this.picture.dataset.heroGeometry='glass|1.01|0.6|0.54';
  }

  // Three screen-print inks. The punched disc follows the kick. Thin, diagonal
  // strokes echo a pair of sticks. The empty space between them is the offbeat.
  stipple(ctx,ink,opacity=.5){
   const size=Math.max(4,Math.round(this.height/57)),key='dot/'+ink+size;
   let tile=this.tints.get(key);
   if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=size;
    const d=tile.getContext('2d');d.fillStyle=ink;d.beginPath();
    d.arc(size*.5,size*.5,size*.235,0,Math.PI*2);d.fill();this.tints.set(key,tile);
   }
   ctx.save();ctx.globalAlpha=opacity;ctx.fillStyle=ctx.createPattern(tile,'repeat');
   ctx.fillRect(0,0,this.width,this.height);ctx.restore();
  }

  // Print shapes live in a 1200 x 480 design space. Only the clip path follows
  // the design grid. Artwork always uses the original, undistorted frame crop.
  stencil(ctx,art,mark){
   const w=this.width,h=this.height,blue='#064aff',ink='#03091c',white='#fff0d8',cold='#88dcff';
   const base=ctx.getTransform();
   const grid=()=>{ctx.setTransform(base);ctx.scale(w/1200,h/480);};
   const path=d=>typeof d==='string'?new Path2D(d):d;
   const fill=(d,c)=>{grid();ctx.fillStyle=c;ctx.fill(path(d),'evenodd');};
   const line=(d,c,n=3)=>{grid();ctx.strokeStyle=c;ctx.lineWidth=n;ctx.stroke(path(d));};
   const mask=(d,paint)=>{grid();ctx.save();ctx.clip(path(d),'evenodd');ctx.setTransform(base);paint();ctx.restore();};
   const photo=d=>mask(d,()=>this.frame(ctx,art));
   const dots=(d,c=ink)=>mask(d,()=>this.stipple(ctx,c,.74));
   const circle=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);p.closePath();return p;};
   const live=()=>{ctx.setTransform(base);this.frame(ctx,art);};
   const bed=c=>fill('M0 0H1200V480H0Z',c);
   ctx.save();
   switch(mark){
    case 'notch': // torn negative, like a chipped edge on the cassette sleeve
     live();fill('M0 0H586L476 57L490 56L250 183L306 166L83 282L232 227L0 355Z',blue);
     fill('M890 480L1071 384L1010 403L1200 280V480Z',white);
     line('M0 382L505 69L403 115L660 -8',cold);dots('M0 0H238L0 229Z');break;
    case 'horizon':
     live();fill('M0 0H1200V134L0 31Z',blue);fill('M0 368L1200 432V480H0Z',ink);
     line('M0 369L1200 433',cold,4);fill('M647 83L777 -32H922L765 98Z',white);
     line('M0 0L1200 227',cold,2);break;
    case 'crease':
     bed(blue);photo('M0 0H825L587 221L682 243L392 480H0Z');
     fill('M825 0L587 221L682 243L914 0Z',white);fill('M581 225L828 261L396 480L685 241Z',ink);
     line('M628 480L1036 -4',cold);dots('M701 480L1200 162V480Z');break;
    case 'orbit': {
     bed(blue);const e=new Path2D();e.ellipse(609,231,545,164,-.295,0,Math.PI*2);
     photo(e);line(e,white,7);
     line('M-20 429C248 531 1016 236 1214 40',ink,22);
     line('M-20 413C248 515 1016 220 1214 24',cold,3);
     fill(circle(933,188,26),white);fill(circle(933,188,9),blue);
     dots('M0 0H405L0 167Z');break;
    }
    case 'sail':
     bed(ink);fill('M-8 -8L368 506L1064 -8Z',blue);
     photo('M85 -8L464 436L970 -8Z');
     fill('M1057 0L1200 0L501 377Z',white);
     line('M204 -1L481 458L1042 -12',cold,3);
     fill('M808 480L1200 203V480Z',blue);dots('M978 480L1200 266V480Z');break;
    case 'hammer':
     bed(blue);fill('M-5 0H320L650 480H0Z',ink);photo('M-1 0H280L592 480H-1Z');
     fill(circle(609,254,193),ink);photo(circle(609,254,181));line(circle(609,254,156),cold,2);
     fill('M627 253L1200 88V160Z',white);fill(circle(609,254,24),white);
     dots('M894 217L1200 171V480H1111Z');break;
    case 'jack':
     live();fill('M0 0H1200V72H0ZM0 480V442L1200 359V480Z',blue);
     fill('M0 113H340L410 231L336 357H0Z',ink);fill('M-10 200L393 232L-10 259Z',cold);
     line('M342 88L426 231L322 394',white,9);
     line('M358 91L445 231H1220',blue,3);dots('M813 480L1200 370V480Z');break;
    case 'split':
     bed(ink);fill('M36 0H206L875 480H678Z',blue);
     photo('M-90 0H640L833 144L246 480H-60ZM969 198L1200 66V437Z');
     fill('M1200 0H1154L855 157L959 195Z',white);line('M468 480L1200 34',cold,4);
     fill('M439 480L893 214L1200 480Z',blue);dots('M769 480L1051 348L1200 480Z');break;
    case 'spin': {
     bed(ink);fill(circle(864,211,409),blue);photo('M622 256L264 -4H1094L622 256L1200 408V480H451Z');
     for(const [r,a,b,n,c] of [[195,1.01,5.12,19,white],[242,.57,4.23,4,cold],[259,3.27,6.53,43,blue],[304,2.06,4.56,3,white]]){
      const p=new Path2D();p.arc(622,256,r,a,b);line(p,c,n);
     }
     fill('M611 254L-20 451L-20 391Z',cold);fill(circle(622,256,34),ink);break;
    }
    case 'skew':
     bed(ink);fill('M0 0H1068L389 480H0Z',blue);
     photo('M676 0H1200V480H193Z');line('M662 0L177 480',white,9);
     fill('M0 269L493 103L0 415Z',ink);dots('M0 0H541L0 171Z');break;
    case 'cross':
     live();fill('M0 0H530L775 480H637Z',blue);fill('M0 462L1086 0H1200V41L0 480Z',cold);
     fill('M0 0H156L849 480H828Z',white);
     line('M0 398L1098 0',white,2);dots('M268 0H529L709 355Z');break;
    case 'punch':
     bed(blue);photo('M0 0H482V133H703Q1107 133 1200 0V389H816L632 480H0Z');
     fill('M705 0H1200V7Q1142 105 701 109Z',ink);
     line('M701 0V125Q1126 125 1208 -10',cold,6);
     fill('M0 331L896 359L302 390L357 372Z',white);break;
    case 'crescent': {
     live();const sickle='M1066 -20C1132 308 707 558 221 468C557 477 1004 266 896 -20Z';
     fill(sickle,blue);line('M1000 -16C1090 285 629 537 273 468',cold,4);
     fill('M-8 63L356 -5H-8ZM1179 -3C1219 234 924 432 694 480H1200V0Z',ink);
     line('M57 0Q153 377 673 480',white,11);break;
    }
    case 'twin':
     bed(ink);fill('M0 0L1200 322V480L0 122Z',blue);
     photo(circle(358,203,270));photo(circle(897,255,194));
     line(circle(358,203,278),cold,2);line(circle(897,255,201),white,6);
     fill('M393 343L843 101L801 151Z',blue);break;
    case 'shard':
     bed(blue);fill('M410 0L831 0L1081 480H-5Z',ink);photo('M-5 0H618L1060 480L294 334Z');
     fill('M744 0L1200 348V419Z',white);line('M91 0L1189 476',cold,3);
     dots('M0 111L0 480H221Z');break;
    case 'loop':
     live();line('M-100 351C459 786 475 -386 787 33S848 645 1224 227',ink,130);
     line('M-100 351C459 786 475 -386 787 33S848 645 1224 227',blue,87);
     line('M-100 307C459 742 475 -430 787 -11S848 601 1224 183',white,7);break;
    case 'iris':
     bed(blue);dots('M0 0H1200V480H0Z');
     fill('M-10 231Q600 -245 1210 231Q600 731 -10 231Z',ink);
     photo('M50 231Q611 -171 1144 231Q622 631 50 231Z');
     line('M10 204Q611 -252 1190 214',cold,9);
     line('M33 280Q615 703 1159 276',white,3);break;
    case 'teeth':
     live();fill('M0 0H1200V32L1014 124L934 75L641 245L735 69L425 181L512 71L0 209Z',blue);
     fill('M0 480V452L408 284L319 406L654 297L588 421L1200 172V480Z',ink);
     fill('M771 480L1200 264V303Z',white);line('M0 435L405 276',cold,4);break;
    case 'wirecut':
     live();fill('M-7 0H344L570 480H0ZM1200 0H903L674 480H1200Z',blue);
     line('M0 244L449 248L481 143L533 373L594 88L661 319L718 247L1200 238',ink,19);
     line('M0 241L449 245L481 140L533 370L594 85L661 316L718 244L1200 235',white,5);break;
    case 'block':
     live();fill('M0 0H287L131 258L268 480H0ZM1001 0H1200V480H1123Z',blue);
     line('M913 -9L1110 480',cold,6);dots('M0 0H192L0 266Z');break;
    case 'tide':
     live();fill('M0 0H1200V117Q829 17 556 96T0 82Z',blue);
     line('M0 119Q239 185 556 114T1200 151',cold,4);
     fill('M0 453L582 429L473 452L1200 410V480H0Z',ink);break;
    case 'hinge': case 'counter': {
     live();if(mark==='counter'){grid();ctx.setTransform(base);ctx.translate(w,0);ctx.scale(-1,1);this.polygon(ctx,[[1,0],[.65,0],[.841,.5],[.65,1],[1,1]],blue);this.polygon(ctx,[[.625,0],[.814,.5],[.61,1],[.844,.5]],white);}
     else{fill('M1200 0H780L1009 240L780 480H1200Z',blue);fill('M750 0L977 240L732 480L1012 240Z',white);}break;
    }
    default:ctx.restore();return false;
   }
   ctx.restore();return true;
  }
  drumPrint(ctx,art,mark){
   if(this.stencil(ctx,art,mark))return;
   const w=this.width,h=this.height;
   const ink='#03081c',blue='#084dff',paper='#ffefd8',ice='#83e3ff';
   const poly=(color,...points)=>this.polygon(ctx,points,color);
   const disc=(x,y,r,fill,border,width=.003)=>{
    ctx.beginPath();ctx.arc(w*x,h*y,h*r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(border){ctx.lineWidth=h*width;ctx.strokeStyle=border;ctx.stroke()}
   };
   const through=(x,y,r)=>{
    ctx.save();ctx.beginPath();ctx.arc(w*x,h*y,h*r,0,Math.PI*2);ctx.clip();
    this.frame(ctx,art);ctx.restore();
   };
   ctx.save();this.fill(ctx,ink);
   if(mark==='down'||mark==='bass'){
    const x=mark==='down'?.305:.415,y=.62;
    poly(blue,[0,0],[x+.33,0],[x+.12,1],[0,1]);
    disc(x,y,.69,ink);disc(x,y,.64,null,blue,.016);
    through(x,y,.54);
    disc(x,y,.565,null,paper,.013);
    disc(x,y,.605,null,ice,.0024);
    // The tangent cuts right through the kick print.
    poly(blue,[x+.021,y+.012],[1,.062],[1,.21]);
    poly(paper,[x,y],[1,.012],[1,.065]);
    disc(x,y,.048,paper);disc(x,y,.02,ink);
    this.maskArea(ctx,[[.68,.72],[1,.42],[1,1],[.68,1]],()=>this.stipple(ctx,blue,.8));
   }else if(mark==='slash'||mark==='back'){
    const right=mark==='slash',top=right?.63:.52;
    this.frame(ctx,art);this.wash(ctx,ink,.11);
    poly(blue,[top,0],[1,0],[1,1],[top-.215,1]);
    poly(ink,[top+.105,0],[top+.19,0],[top-.105,1],[top-.14,1]);
    poly(paper,[.12,1],[.93,0],[1,0],[1,.117],[.185,1]);
    poly(ice,[.067,1],[.86,0],[.878,0],[.103,1]);
    this.maskArea(ctx,[[top+.17,1],[1,.38],[1,1]],()=>this.stipple(ctx,ink,.84));
    disc(top,.54,right?.61:.42,null,ice,.004);
   }else if(mark==='tap'||mark==='snap'){
    // Short negative shape: a puncture that contracts towards the centre.
    const snap=mark==='snap',x=snap?.574:.42,y=.5;
    poly(blue,[0,.28],[x,y],[0,.935]);
    poly(blue,[1,.03],[x,y],[1,.92]);
    disc(x,y,snap?.355:.275,ink,blue,.018);
    through(x,y,snap?.29:.2);
    disc(x,y,snap?.308:.22,null,paper,.012);
    poly(paper,[0,.84],[x+.1,y-.07],[0,.93]);
    poly(ice,[1,.19],[x-.025,y],[1,.222]);
    if(snap)disc(x,y,.035,paper);
   }else if(mark==='crack'||mark==='unplug'){
    this.fill(ctx,blue);
    poly(ink,[0,0],[.62,0],[.355,1],[0,1]);
    this.maskArea(ctx,[[.05,.77],[.77,0],[1,0],[.88,.585],[.29,1],[0,1]],()=>this.frame(ctx,art));
    poly(paper,[.35,0],[.55,0],[.468,.456],[.58,.306],[.36,1],[.46,.565],[.376,.684]);
    this.maskArea(ctx,[[.49,0],[.55,0],[.46,.46]],()=>this.stipple(ctx,blue,.62));
   }else if(mark==='raise'){
    this.frame(ctx,art);
    poly(blue,[0,0],[.39,0],[0,1]);
    poly(ice,[0,.91],[.37,0],[.38,0],[0,.98]);
    disc(.66,.47,.42,null,paper,.006);
    this.maskArea(ctx,[[0,0],[.31,0],[0,.4]],()=>this.stipple(ctx,ink,.58));
   }else if(mark==='echo'){
    this.frame(ctx,art);this.wash(ctx,ink,.1);
    poly(blue,[.59,1],[.875,0],[1,0],[1,1]);
    for(let i=0;i<4;i++)disc(.4,.25,.28+i*.178,null,i===0?paper:ice,i===0?.018:.004);
    poly(paper,[.4,.25],[1,.624],[1,.701]);
   }
   ctx.restore();
  }

  // Letter outlines in a 120-unit cap height. Same punches in both choruses.
  letteringPath(word){
   if(!this.words)this.words=new Map();
   if(this.words.has(word))return this.words.get(word);
   const glyphs={
    S:[85,'M84 37H52V23H32V41L72 58L84 72V103L67 120H0V83H32V97H52V79L12 61L0 47V17L17 0H84Z'],
    K:[91,'M0 0H33V47L58 0H93L57 57L90 120H53L33 74V120H0Z'],
    I:[32,'M0 0H32V120H0Z'],
    N:[88,'M0 0H31L60 65L56 0H88V120H58L29 55L32 120H0Z'],
    A:[93,'M0 120L20 0H75L93 120H60L57 98H34L31 120ZM37 74H54L46 20Z'],
    M:[110,'M0 120V0H39L55 59L72 0H110V120H80L82 56L65 112H46L28 56L30 120Z'],
    E:[76,'M0 0H76V25H33V47H66V71H33V95H76V120H0Z'],
    C:[85,'M17 0H85V47H53V24H33V96H53V73H85V103L68 120H0V17Z'],
    G:[88,'M17 0H88V41H55V24H33V96H55V76H44V55H88V103L71 120H0V17Z']
   };
   const path=new Path2D();let advance=0;
   for(const ch of word){
    const [width,d]=glyphs[ch];path.addPath(new Path2D(d),new DOMMatrix().translate(advance,0));
    advance+=width+5;
   }
   const result={path,width:advance-5};this.words.set(word,result);return result;
  }
  // The original cut of the letters in both choruses, with light transmitted
  // from the actual scene. The first leaves the face clear, the second spans the water.
  printWord(ctx,word,box,t,strike){
   const {path,width}=this.letteringPath(word),[x,y,w,h]=box;
   const held=this.still||t>=strike,dt=t-strike;
   const hit=this.still||!held?0:Math.max(0,1-dt/.145);
   const small=w<.5;
   ctx.save();
   ctx.translate(x*this.width,y*this.height);
   ctx.scale(w*this.width/(width+20),h*this.height/120);
   ctx.transform(1,0,-.155,1,19,0);
   const ink=ctx.createLinearGradient(0,0,0,120);
   ink.addColorStop(0,'#fff8e9');ink.addColorStop(.36,'#f3f4ed');
   ink.addColorStop(.60,'#b0d2ec');ink.addColorStop(1,'#4b83f1');
   ctx.globalCompositeOperation='screen';
   ctx.globalAlpha=held?(small?.70:.58)+hit*.18:.117;
   ctx.fillStyle=ink;ctx.fill(path,'evenodd');
   ctx.strokeStyle='#fff6de';ctx.lineJoin='bevel';
   ctx.globalAlpha=held?.47:.89;ctx.lineWidth=Math.max(small?1.03:.62,1.08/Math.min(w*this.width/(width+20),h*this.height/120));
   ctx.stroke(path);ctx.restore();
   this.picture.dataset.letter=word;
   this.picture.dataset.typeState=held?'translucent':'outline';
  }
  lettering(ctx,s,t){
   const w=this.width,h=this.height;
   const age=this.still?1:Math.max(0,t-81.41);
   this.frame(ctx,s.art,1.014,.57,.47);
   this.wash(ctx,'#000a20',.27);
   const box=s.word==='SKIN'?[.064,.193,.868,.70]:[.045,.215,.91,.654];
   this.printWord(ctx,s.word,box,t,s.strike);
   // Two brief surface rings follow the white linework already in the painting.
   if(!this.still){
    const u=Math.floor(age*18)/18;
    ctx.save();ctx.strokeStyle='#badfff';
    for(let i=0;i<3;i++){
     const r=(u*.81+i/3)%1;
     ctx.globalAlpha=(1-r)*.62;ctx.lineWidth=h*.002;
     ctx.beginPath();ctx.ellipse(w*.703,h*.33,w*(.061+.245*r),h*(.048+.118*r),-.018,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
   }
  }
  aftermath(ctx,s,t){
   this.frame(ctx,s.art);
   if(this.still)return;
   const u=Math.floor((t-s.t)*20)/20,w=this.width,h=this.height;
   ctx.save();ctx.strokeStyle='#b7dbff';
   ctx.beginPath();ctx.rect(.702*w,.195*h,.18*w,.428*h);ctx.clip();
   for(let i=1;i<41;i++){
    const x=w*(.695+.197*((i*.7221)%1)),y=h*(.17+.55*((i*.618+u*(.9+i%4*.085))%1));
    if(x>.76*w&&y>.32*h)continue;
    ctx.globalAlpha=.15+.16*(i%3);ctx.lineWidth=h*.00145;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-.002*w,y+.072*h);ctx.stroke();
   }
   ctx.restore();
   ctx.save();ctx.strokeStyle='#a8d3f3';ctx.lineWidth=h*.0018;
   for(const [x,y,a] of [[.73,.84,0],[.594,.795,.6],[.85,.945,.16],[.938,.869,.35]]){
    const r=(u*.9+a)%1;ctx.globalAlpha=.69*(1-r)**2;ctx.beginPath();
    ctx.ellipse(w*x,h*y,w*(.006+.064*r),h*(.002+.021*r),0,0,2*Math.PI);ctx.stroke();
   }
   ctx.restore();
  }
  lightFalloff(ctx,cx,cy,rw,rh,alpha,stops){
    ctx.save();ctx.translate(cx,cy);ctx.scale(rw,rh);
    const a=ctx.createRadialGradient(0,0,0,0,0,1);
    for(const [r,c]of stops)a.addColorStop(r,c);
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha;
    ctx.fillStyle=a;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  looseContact(ctx,s,t,x,y,rx,ry){
   const value=this.current(s,t);
   this.picture.dataset.voltage=value.toFixed(4);
   // Leave the unpowered glass, tool silhouettes and the casing in view.
   // Only the reflector and light falling on the bench have current.
   this.wash(ctx,'#010617',.4);
   if(value<=0)return;
   this.lightFalloff(ctx,x-rx*2.7,y+ry*1.44,rx*5.8,ry*.55,value*.65,[[0,'#8fa7b8'],[.51,'#334c72'],[1,'rgba(29,44,67,0)']]);
   this.lightFalloff(ctx,x,y,rx*3.45,ry*2.73,value*.64,[[0,'#e0ebff'],[.35,'#83a5d7'],[.68,'#263d60'],[1,'rgba(5,17,32,0)']]);
   this.lightFalloff(ctx,x,y,rx*.99,ry*.986,value,[[0,'#fffaed'],[.51,'#ffeacb'],[.79,'#eee3d6'],[.935,'#97adc7'],[1,'rgba(9,36,63,0)']]);
   this.lightFalloff(ctx,x-rx*.07,y,rx*.74,ry*.74,Math.sqrt(value),[[0,'#fff5d1'],[.62,'#eb9951'],[1,'rgba(179,83,28,0)']]);
  }
  stage(ctx,s,t,k){
   // A fixed overhead, the wall and a reverse angle. All lights use the plate's coordinates.
   const im=this.props[s.art]?.image;
   if(!im?.naturalWidth)return;
   this.frame(ctx,s.art);
   if(this.still)return;
   const w=this.width,h=this.height,sc=Math.max(w/im.naturalWidth,h/im.naturalHeight);
   const iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;
   const {hit}=this.beat(s,t),u=smooth(k);
   ctx.save();ctx.translate((w-iw)/2,(h-ih)/2);
   if(s.art==='rafters'){
    const g=ctx.createRadialGradient(iw*.626,ih*.54,ih*.16,iw*.626,ih*.54,ih*(.79+.65*u+.17*hit));
    g.addColorStop(0,'rgba(0,4,21,0)');g.addColorStop(.54,'rgba(0,4,21,.10)');g.addColorStop(1,'rgba(0,4,21,.79)');
    ctx.fillStyle=g;ctx.fillRect(0,0,iw,ih);
   }else if(s.art==='wall'){
    // Let the shouting shadow expand into the light without moving or resizing either figure.
    const light=ctx.createLinearGradient(iw*(.04+.70*u),ih*.25,iw*(.29+.70*u),ih*.55);
    light.addColorStop(0,'rgba(0,15,59,.54)');light.addColorStop(.7,'rgba(17,29,68,.07)');light.addColorStop(1,'rgba(0,10,37,0)');
    ctx.fillStyle=light;ctx.fillRect(0,0,iw,ih);
   }else{
    // The last strip of daylight belongs to the door, then the seats disappear.
    const radius=ih*(2.25-2.05*u+.09*hit);
    const g=ctx.createRadialGradient(iw*.80,ih*.264,ih*.054,iw*.80,ih*.264,radius);
    g.addColorStop(0,'rgba(1,4,13,0)');g.addColorStop(.55,'rgba(1,4,13,.13)');
    g.addColorStop(1,'rgba(1,4,13,.84)');ctx.fillStyle=g;ctx.fillRect(0,0,iw,ih);
   }
   ctx.restore();
   this.wash(ctx,'#adccff',hit*(s.art==='stalls'?.06:.154),'screen');
   if(s.art!=='stalls'||k<.57)this.dust(ctx,t);
  }
  current(s,t){
   if(this.still)return .72*(1-smooth((t-s.t)/(s.end-s.t)));
   let i=s.fault.length-1;while(i>0&&t<s.fault[i][0])i--;
   const [on,power]=s.fault[i],prev=s.fault[Math.max(0,i-1)][1];
   return prev+(power-prev)*smooth((t-on)/(power>prev?.006:.016));
  }
  // Plate coordinates at 1983 x 793. The glass tilts relative to the outer rim.
  headlightGlass(){
   return this.lensShape??=new Path2D('M1362 246 C1432 244 1482 315 1474 403 C1464 489 1411 561 1343 562 C1275 563 1226 499 1233 410 C1241 317 1297 247 1362 246Z');
  }
  headlightBeam(){
   if(this.beamPlate)return this.beamPlate;
   // The source is the open face of the lamp. Let the penumbra widen with distance.
   const film=document.createElement('canvas');film.width=1360;film.height=793;
   const pen=film.getContext('2d');
   for(let x=0;x<film.width;x++){
    const d=1359-x,u=d/1359;
    const top=267-.213*d,bottom=540+.067*d,feather=19+114*u;
    const a=(.048+.45*(1-u)**1.57)*smooth((1359-x)/131);
    const profile=pen.createLinearGradient(0,top-feather,0,bottom+feather);
    const f=feather/(bottom-top+2*feather);
    const at=(q,c,p)=>profile.addColorStop(q,'rgba('+c+','+(a*p)+')');
    at(0,'126,175,254',0);at(f*.55,'139,186,255',.06);
    at(f,'177,210,255',.40);at(f*1.55,'198,223,255',.72);
    at(.49,'255,247,226',1);at(1-f*1.5,'208,230,255',.66);
    at(1-f,'183,212,255',.34);at(1-f*.54,'135,184,255',.05);at(1,'121,167,231',0);
    pen.fillStyle=profile;pen.fillRect(x,0,1,793);
   }
   this.beamPlate=film;return film;
  }
  headlamp(ctx,s,t,k){
   const w=this.width,h=this.height,im=this.props[s.art]?.image;
   if(!im?.naturalWidth)return;
   const z=s.fault?1.15:this.still?1:1+.026*k+.123*smooth((t-148.23)/5.9);
   const sc=Math.max(w/im.naturalWidth,h/im.naturalHeight)*z;
   const iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;
   const dx=(w-iw)*.687,dy=(h-ih)*.51;
   ctx.drawImage(im,dx,dy,iw,ih);
   if(s.fault)return this.looseContact(ctx,s,t,dx+1353*sc,dy+404*sc,120*sc,158*sc);
   const beam=this.headlightBeam(),u=t-s.ignite;
   const light=this.still?.72:u<0?0:clamp(.24+.48*smooth(u/.48)+.28*smooth((t-s.full+.12)/.24)+.26*Math.exp(-u*12));
   if(!light)return;
   // Paint onto the same coordinate system as the source through the whole camera move.
   ctx.save();ctx.translate(dx,dy);ctx.scale(sc,sc);ctx.globalCompositeOperation='screen';
   ctx.globalAlpha=light;ctx.drawImage(beam,0,0);
   this.lightFalloff(ctx,1317,406,547,468,light*.64,[[0,'#c2dbff'],[.39,'#5486c0'],[.71,'#1d3c77'],[1,'rgba(10,25,80,0)']]);
   this.lightFalloff(ctx,1030,618,746,97,light*.53,[[0,'#a3beda'],[.46,'#3b5890'],[1,'rgba(25,45,80,0)']]);
   ctx.save();ctx.clip(this.headlightGlass());
   // The glass ribs and screws stay visible at either edge.
   ctx.translate(1353,404);ctx.transform(121,0,-12,159,0,0);
   const core=ctx.createRadialGradient(-.11,.06,0,0,0,1.04);
   core.addColorStop(0,'#fff9e4');core.addColorStop(.49,'#fff6df');
   core.addColorStop(.767,'#d0e1f7');core.addColorStop(.943,'#7298c8');core.addColorStop(1,'rgba(75,114,173,0)');
   ctx.globalAlpha=light;ctx.fillStyle=core;ctx.fillRect(-1.4,-1.4,2.8,2.8);ctx.restore();
   if(!this.still){
    ctx.fillStyle='#fffae6';
    for(let i=0;i<55;i++){
     const a=(i*.61804+.006*t)%1,b=(i*.210695+t*(.012+i%3*.003))%1;
     const x=1216*a,d=1359-x,y=267-.213*d+b*(273+.28*d);
     ctx.globalAlpha=light*Math.sin(Math.PI*b)*(.08+.48*((i*.73)%1));
     ctx.beginPath();ctx.arc(x,y,.7+1.42*(i%6)/6,0,Math.PI*2);ctx.fill();
    }
   }
   ctx.restore();
  }
  render(t){
   const s=this.shot(t),m=this.memory(t),cue=this.data.lyrics.find(c=>t>=c.start&&t<c.end);
   this.currentShot=s;this.currentFlash=m?.cut;
   const data=this.picture.dataset;
   for(const key of ['voltage','letter','typeState','hero','heroGeometry','walkFrame','walkPan','walkRig','videoSourceTime','actorX','flashGroup','flashIndex','solo','cameraZoom','flashback'])data[key]='';
   data.section=this.getScene(t).scene.id;data.shot=s.id;
   data.stencil=this.still?'':(m?m.cut.plates?.[m.index]:s.plate)||'';
   if(m){
    data.flashGroup=m.cut.id;data.flashIndex=String(m.index);this.drawMemory(t,m);this.setLyrics(null);this.needsPaint=false;return;
   }
   data.composition=s.solo?'solo-'+s.solo:s.mode;data.solo=s.solo||'';
   data.materialCount=s.third?'3':s.pair||s.alt||s.walk?'2':'1';
   const ctx=this.ctx,k=this.still?0:clamp((t-s.t)/(s.end-s.t));
   ctx.save();this.fill(ctx,'#050d1c');
   if(s.pullback&&!this.still){
    const a=s.pullback,zoom=a.from+(a.to-a.from)*clamp((t-a.start)/(a.end-a.start));
    ctx.translate((1-zoom)*this.width*.5,(1-zoom)*this.height*.5);ctx.scale(zoom,zoom);
    data.cameraZoom=zoom.toFixed(6);
   }
   switch(s.mode){
    case 'bedroom':
     this.frame(ctx,s.art);
     this.person(ctx,'cg-seated',.51,.11,.99);
     break;
    case 'blackout': case 'black': this.fill(ctx,'#000');break;
    case 'walk': this.drawWalk(ctx,s,t);break;
    case 'still': this.tableau(ctx,s,t,k);break;
    default: this[s.mode](ctx,s,t,k);
   }
   ctx.restore();
   if(cue&&!s.black&&s.mode!=='lettering'){
    // Keep the text legible without putting a caption bar on the plate.
    const g=ctx.createLinearGradient(0,this.height*.62,0,this.height);
    g.addColorStop(0,'rgba(2,8,21,0)');g.addColorStop(1,'rgba(2,8,21,.42)');
    ctx.fillStyle=g;ctx.fillRect(0,this.height*.62,this.width,this.height*.38);
   }
   const accent=s.typeHits?.find(([a,,b])=>t>=a&&t<b);
   if(accent)this.printWord(ctx,accent[1],[.052,.606,.358,.295],t,accent[3]??accent[0]);
   this.setLyrics(cue,t);
   if(s.replies&&cue?.start===s.t)this.lyric.dataset.echo=t<s.replies[0]?'waiting':t<s.replies[1]?'one':'both';
   this.needsPaint=false;
  }
 }
 window.ExecutionFilm=ExecutionFilm;
})();
