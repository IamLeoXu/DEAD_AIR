// Passing traffic is below the high studio window. The brightest part of
// the reflection stays behind the sill. Only the upper falloff reaches the glass.
(() => {
  'use strict';
  const clip=(id,d)=>'<clipPath id="pass-'+id+'"><path d="'+d+'"/></clipPath>';
  const mask=(id,inside)=>'<g clip-path="url(#pass-'+id+')">'+inside+'</g>';
  const gradient=(id,stops)=>'<radialGradient id="pass-'+id+'">'+
    stops.map(([at,c,a])=>'<stop offset="'+at+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</radialGradient>';
  const tint='var(--lamp-tint)',haze='var(--lamp-haze)';
  const defs='<defs>'+
    gradient('halo',[[0,'#fff9ed',1],[.075,'#fff8e8',.91],[.17,tint,.61],[.3,tint,.34],[.5,haze,.15],[.74,haze,.039],[1,haze,0]])+
    gradient('bounce',[[0,tint,.94],[.31,tint,.69],[.62,haze,.26],[1,haze,0]])+
    clip('glass',
      'M820 501V348L929 303L956 321L958 344L940 355L954 364L940 405L963 396Q952 462 978 495Z '+
      'M1056 492Q1079 474 1067 397L1086 397L1070 316L1073 303L1056 318V247L1116 226L1118 275L1202 265V247L1265 244L1278 175L1419 153L1430 169L1518 151L1527 130L1623 126L1628 161L1699 152L1702 365L1672 420Q1605 439 1585 474Z')+
    clip('rim','M817 502L976 497L981 502L817 508Z M1055 493L1585 475L1580 479L1047 499Z M734 534L1519 510L1517 519L730 545Z')+
    clip('meters','M811 555L908 552L895 614L797 615Z M920 552L1021 551L1010 612L908 614Z M1074 549L1169 547L1158 611L1063 612Z M1180 547L1280 544L1270 610L1170 611Z M1328 536L1495 531L1485 612L1314 614Z')+
    clip('board','M710 640L1484 636L1461 704L1395 733L1335 786L1104 790L741 773L736 728L616 722Z')+
    '</defs>';
  const patch=(id,name,w,h,alpha,gradient='bounce')=>mask(id,
    '<g class="'+name+'"><ellipse cx="0" cy="0" rx="'+w+'" ry="'+h+'" opacity="'+alpha+'" fill="url(#pass-'+gradient+')"/></g>');
  // One continuous glow. The trim and mixer pick up a small fraction of it.
  const artwork=defs+patch('glass','street-halo',407,212,1,'halo')+
    patch('rim','sill-reflection',352,96,.49)+patch('meters','meter-reflection',427,149,.135)+
    patch('board','console-spill',514,217,.102);

  // Ease in from the side and pass the window fastest near the centre.
  // The beam catches the pane briefly, then lingers as softer reflected light.
  function path(reverse,peak,power){
    const frames=Array.from({length:65},(_,i)=>{
      const t=i/64, delta=t-peak;
      const travel=t-.048*Math.sin(2*Math.PI*t);
      const x=1250+(reverse?1:-1)*905*(travel-.5);
      const intensity=width=>Math.exp(-.5*(delta/width)**2);
      const approach=delta<0;
      const wash=intensity(approach ? .196 : .215);
      const glint=intensity(approach ? .069 : .052);
      const light=power*(.52*wash+.48*glint);
      const alpha=(i===0||i===64)?0:light*Math.min(1,t/.12,(1-t)/.18);
      const edge=530.7-.035*x;
      return {offset:t,x,edge,alpha,depth:7+21*(1-wash)+6*(1-glint),scale:.72+.28*wash};
    });
    return frames;
  }
  // Keep the interval when the player briefly opens the archive or settings.
  let lastStart=-Infinity, round=0;
  function attach(el,reduced){
    if(!el.animate)return ()=>{};
    const q=sel=>el.querySelector('.'+sel);
    const tracks=[];
    let due=0;
    function clear(){
      if(tracks.length&&performance.now()>=due){
        lastStart=due;round++;
      }
      for(const motion of tracks){motion.onfinish=null;motion.cancel()}
      tracks.length=0;
    }
    function pass(){
      clear();
      const first=round===0,reverse=round%3===1,cool=round%4===1||round%4===3;
      const duration=first?4300:3440+Math.random()*1370;
      const now=performance.now();
      const delay=first?2900:Math.max(2300+Math.random()*3200,lastStart+15400+Math.random()*11900-now);
      due=now+delay;
      el.style.setProperty('--lamp-tint',cool?'#c4e3ff':'#ffdda8');
      el.style.setProperty('--lamp-haze',cool?'#92ace3':'#fc9b72');
      const run=(node,frames)=>{
        const a=node.animate(frames,{duration,delay,fill:'both'});
        tracks.push(a);return a;
      };
      const peak=first ? .455 : .42+Math.random()*.1;
      const power=first ? 1 : .58+Math.random()*.39;
      const frames=path(reverse,peak,power);
      function follow(id,transform){
        run(q(id),frames.map(f=>({offset:f.offset,transform:transform(f)})));
      }
      follow('street-halo',({x,edge,depth,scale})=>'translate('+x+'px,'+(edge+depth)+'px) scale('+scale+')');
      follow('sill-reflection',({x,edge})=>'translate('+x+'px,'+(edge+19)+'px)');
      follow('meter-reflection',({x})=>'translate('+(1185+(x-1250)*.75)+'px,562px)');
      follow('console-spill',({x})=>'translate('+(1105+(x-1250)*.62)+'px,658px)');
      const gate=run(el,frames.map(f=>({offset:f.offset,opacity:f.alpha})));
      gate.onfinish=pass;
    }
    function sync(){
      if(reduced.matches||document.documentElement.classList.contains('reduce')||document.hidden)clear();
      else if(!tracks.length)pass();
    }
    const observer=new MutationObserver(sync);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    reduced.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
    return ()=>{
      clear();observer.disconnect();
      reduced.removeEventListener('change',sync);
      document.removeEventListener('visibilitychange',sync);
    };
  }
  window.StudioTraffic={artwork,attach};
})();
