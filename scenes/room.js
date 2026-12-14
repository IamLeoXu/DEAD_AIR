// The studio illustration is 1920 × 1080. The window, indicator lamps, VU faces
// and the turntable use its coordinates; the UI and focus order stay in the DOM.
(() => {
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const low=()=>reduce.matches||document.documentElement.classList.contains('reduce');
  const fixed=(x,y,w,h)=>'left:'+x/19.2+'%;top:'+y/10.8+'%;width:'+w/19.2+'%;height:'+h/10.8+'%';
  const point=(x,y)=>x+','+y;
  const svg=(name,x,y,w,h,art)=>'<svg class="'+name+'" style="'+fixed(x,y,w,h)+'" viewBox="'+[x,y,w,h].join(' ')+'" preserveAspectRatio="none" focusable="false">'+art+'</svg>';
  // Inset the cut line behind the blinds, notes, mic mount, lamp and window sill.
  const edge=[[1060,224],[1109,224],[1109,282],[1208,275],[1210,251],[1270,249],[1283,173],[1420,147],[1421,178],[1521,163],[1527,138],[1621,116],[1629,155],[1691,149],[1691,350],[1671,386],[1666,413],[1633,430],[1600,453],[1573,471],[1087,489],[1087,413],[1081,402],[1095,402],[1085,365],[1090,332],[1078,329],[1078,275],[1060,286]];
  const mask='polygon('+edge.map(([x,y])=>(x-1050)/6.6+'% '+(y-120)/3.8+'%').join(',')+')';
  const skyline='<div class="view-port" style="'+fixed(1050,120,660,380)+';clip-path:'+mask+'"><div class="sky-offset"><div class="night-view">'+
    '<svg viewBox="1050 120 660 380" preserveAspectRatio="none" focusable="false">'+
    '<defs><radialGradient id="tower-glow"><stop stop-color="#fffce2"/><stop offset=".14" stop-color="#ffccb0" stop-opacity=".98"/><stop offset=".26" stop-color="#ff504b" stop-opacity=".68"/><stop offset="1" stop-color="#f32c54" stop-opacity="0"/></radialGradient></defs>'+
    '<g class="tower-beacon" fill="url(#tower-glow)"><circle cx="1374" cy="192" r="32"/><circle cx="1362" cy="258" r="13"/><circle cx="1389" cy="258" r="13"/></g>'+
    '<g fill="#221936"><path class="flats east" d="M1225 393l21 -1v27l-21 1z M1451 439l22 -1v25l-22 1z"/><path class="flats west" d="M1202 451l22 -1v26l-22 2z M1528 385l18 -2v21l-18 1z"/></g>'+
    '<path class="flats late" d="M1157 475h6v6h-6z M1168 474h6v6h-6z M1478 452l8 -.5v5l-8 .5z" fill="#ffdf8f"/>'+
    '<g class="night-flight"><path d="M1096 294h9" stroke="#f7e2ac" stroke-width="1.2" stroke-linecap="round"/><circle cx="1106" cy="294" r="1.6" fill="#fff8d8"/><circle class="wing-light" cx="1095" cy="294" r="1.3" fill="#ff525d"/></g>'+
    '</svg></div></div></div>';
  // A pool of lamplight over the vinyl, and the strip that reaches the desk.
  const lamp=svg('desk-light',1200,415,720,585,
    '<defs><radialGradient id="amber-bulb"><stop stop-color="#ffd7a0" stop-opacity=".89"/><stop offset=".29" stop-color="#ff8675" stop-opacity=".55"/><stop offset="1" stop-color="#ff6e66" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="lamp-spill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffa998" stop-opacity=".14"/><stop offset="1" stop-color="#ff8369" stop-opacity="0"/></linearGradient></defs>'+
    '<g class="lamp-breathe"><ellipse fill="url(#amber-bulb)" cx="1671" cy="535" rx="174" ry="69" transform="rotate(20 1671 535)"/>'+
    '<path fill="url(#lamp-spill)" d="M1574 497Q1640 548 1763 567L1790 868 1230 809Z"/>'+
    '<ellipse fill="url(#amber-bulb)" opacity=".36" cx="1547" cy="779" rx="332" ry="142" transform="rotate(-6 1547 779)"/></g>'+
    [[1590,595,1.35],[1634,643,1],[1701,616,.95],[1555,673,.95],[1660,585,.86],[1513,720,1.2],[1715,685,1.15],[1574,714,.88]].map(([x,y,r],i)=>
      '<circle class="dust" cx="'+x+'" cy="'+y+'" r="'+r+'" style="animation-delay:-'+(i*3.37)+'s;animation-duration:'+(8+i%4*2.3)+'s"/>').join(''));
  // Rotate the printed label and a handful of faint grooves on the platter plane.
  // The tonearm, spindle and room reflection remain fixed above the rotating disk.
  const record=svg('vinyl',1380,694,500,143,
    '<defs><clipPath id="groove-mask"><path clip-rule="evenodd" d="M1380 694H1880V715L1753 741 1736 734 1664 752 1661 793 1755 791 1763 775 1880 742V837H1380Z M1621 736H1638V754H1621Z"/></clipPath></defs>'+
    '<g clip-path="url(#groove-mask)"><g transform="translate(1629 754) scale(1 .227)"><g class="platter"><circle cx="0" cy="0" r="230" fill="none"/>'+
    '<g fill="none" stroke="#ffdfb9" opacity=".87" stroke-width="4"><path d="M-67 -10v21 M-59 -15v29 M-51 -10v21"/><path stroke-width="2.8" d="M30 -23h11 M28 -17h18 M28 -11h18"/></g>'+
    '<path d="M-31 -53a62 62 0 0 1 58 -3" stroke="#5e1236" stroke-width="6" opacity=".82" fill="none"/>'+
    '<g stroke="#f1b9c1" fill="none" stroke-linecap="round"><path opacity=".54" stroke-width="1.5" d="M-186 -48A192 192 0 0 1 -12 -192 M101 40A109 109 0 0 1 65 87"/><path opacity=".27" stroke-width="3" d="M179 -61a189 189 0 0 1 6 100 M-148 57A159 159 0 0 0 -72 142"/></g>'+
    '</g></g></g>');
  const dial=(x,y,slope,k,w,h)=>{
    const markings=Array.from({length:15},(_,i)=>{
      const a=(-40+i*5.2)*Math.PI/180;
      const xy=r=>point((50+Math.sin(a)*r).toFixed(2),(61-Math.cos(a)*r).toFixed(2));
      return '<path d="M'+xy(39)+'L'+xy(i%3?42:46)+'" stroke="'+(i>9?'#b33b32':'#825032')+'" stroke-width="'+(i%3?.8:1.25)+'"/>';
    }).join('');
    return '<g transform="translate('+x+' '+y+') skewX('+slope+') scale('+w/100+' '+h/55+')">'+
       '<path d="M1 1L100 -1 100 54 1 55Z" fill="url(#vu-paper)"/>'+
       '<path d="M21 31Q47 4 77 30" stroke="#8c5331" stroke-width="1.55" fill="none"/>'+
       '<path d="M58 19Q68 21 78 30" stroke="#ec5d44" stroke-width="5" fill="none"/>'+markings+
       '<path stroke="#91543a" stroke-width="1.2" opacity=".8" d="M44 38l2 4 2-4m2 0v4h4v-4" fill="none"/>'+
       '<path class="vu-hand" style="--lag:'+k+'ms" fill="#4c2330" d="M49 55L49.55 12H50.45L51 55Z"/>'+
       '</g>';
  };
  const deck=svg('analog-bank',777,537,516,86,
    '<defs><linearGradient id="vu-paper" x2="0" y2="1"><stop stop-color="#eba861"/><stop offset=".22" stop-color="#ffd487"/><stop offset="1" stop-color="#ffcf83"/></linearGradient></defs>'+
    dial(812,555,-13,93,96,59)+dial(920,553,-11,142,101,61)+dial(1075,550,-10,112,94,62)+dial(1180,547,-9,183,100,64));
  // The mast light repeats in the brushed trim and across the grooves. These
  // catch the same flash as the tower, even when the platter is stopped.
  const beacon=svg('beacon-spill',1250,465,320,334,
    '<defs><radialGradient id="mast-reflection"><stop stop-color="#ffa490" stop-opacity=".92"/><stop offset=".3" stop-color="#ff4c4e" stop-opacity=".47"/><stop offset="1" stop-color="#fb2848" stop-opacity="0"/></radialGradient></defs>'+
    '<g class="beacon-glint" fill="url(#mast-reflection)">'+
    '<ellipse cx="1373" cy="518" rx="103" ry="8" opacity=".78" transform="rotate(-1.8 1373 518)"/>'+
    '<g transform="rotate(-11 1468 731)"><ellipse cx="1468" cy="731" rx="55" ry="16" opacity=".53"/>'+
    '<path d="M1452 722h22m-26 4h31m-24 5h27m-25 7h24m-16 4h9" fill="none" stroke="#ff7970" stroke-width="1.25" opacity=".7"/></g></g>');
  const headlights=svg('street-light',380,105,1540,910,StudioTraffic.artwork);
  const art='<div class="studio-plane">'+skyline+record+lamp+deck+beacon+headlights+'</div>';
  let releaseTraffic=null;
  let head=null,near=null,far=null,memory=null,visible=false,queued=0,px=0,py=0;
  function render(container,home,objects){
    cancelAnimationFrame(queued);queued=0;
    releaseTraffic?.();releaseTraffic=null;
    visible=home;
    container.innerHTML=home?'<div class="studio-camera">'+art+objects+'</div>':'';
    head=container.querySelector('.analog-bank');
    near=container.querySelector('.studio-camera');
    far=container.querySelector('.sky-offset');
    memory=null;
    if(home)releaseTraffic=StudioTraffic.attach(container.querySelector('.street-light'),reduce);
  }
  function level(n,playing){
    if(!visible||!head)return;
    const angle=-38+3.74*n;
    head.style.setProperty('--swing',angle+'deg');
    near.classList.toggle('spinning',playing);
  }
  function move(){
    queued=0;
    if(!visible||!near||document.body.dataset.page!=='home')return;
    const x=px*Math.min(innerWidth*.0038,9), y=py*Math.min(innerHeight*.0034,5);
    memory ||= document.querySelector('.memories');
    const drift='translate3d('+(-x).toFixed(2)+'px,'+(-y).toFixed(2)+'px,0) scale(1.014)';
    near.style.transform=drift;
    if(memory)memory.style.transform=drift;
    far.style.transform='translate3d('+(x*.92).toFixed(2)+'px,'+(y*.86).toFixed(2)+'px,0)';
  }
  function gaze(x,y){
    if(!visible||document.body.dataset.page!=='home'||low())return;
    px=x;py=y;
    if(!queued)queued=requestAnimationFrame(move);
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||document.querySelector('#modal[open]'))return;
    gaze(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>gaze(0,0));
  addEventListener('blur',()=>gaze(0,0));
  addEventListener('resize',()=>gaze(0,0));
  window.StationRoom={render,level};
})();
