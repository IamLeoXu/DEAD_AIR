// Host props, with a seven-second visual cue. Reading time is unlimited.
(() => {
 let timer;
 function prop(c){
   if(Shift.gifts[c.prop])return '<div class="scene-gift">'+keepsake(c.prop)+'</div>';
   let body='';
   if(c.prop==='clock')body='<div class="call-sheet"><i></i><small>STUDIO　A　 /　节目单</small><h2>23:54</h2><b>00:00　《AFTER HOURS》</b><b>01:59　片尾曲　/　报邮箱</b><b>02:00　交班</b><span>耳机坏了，先用收音机。</span></div>';
   if(c.prop==='mail'||c.prop==='letter')body='<div class="envelope"><b>FM 107.9</b><span>AFTER HOURS　收</span><em>✉</em></div>';
   if(c.prop==='mic'){
     const count=!!c.choice;
     body='<div class="phone-panel"><small>'+(count?'MUSIC CUE　 /　进歌':'MIC　01　 /　直播间')+'</small><h2 '+(count?'id="cueTime"':'')+'>'+(count?'00:07':'ON AIR')+'</h2><div class="soundline"></div><b>'+(count?'●　MIC OPEN':'FM 107.9　　STEREO')+'</b></div>';
   }
   if(!body)return '';
   const wave=Array.from({length:61},(_,i)=>'<i style="height:'+Math.round((.16+.84*Math.abs(Math.sin(i*.48)*Math.cos(i*.134)))*100)+'%"></i>').join('');
   return '<aside class="story-prop" aria-hidden="true">'+body.replace('class="soundline">','class="soundline">'+wave)+'</aside>';
 }
 function tick(){
   clearInterval(timer);const clock=document.getElementById('cueTime');if(!clock||Vault.pref.lowMotion)return;
   let left=7;timer=setInterval(()=>{
     if(!clock.isConnected){clearInterval(timer);return}
     clock.textContent='00:0'+ --left;
     if(!left)clearInterval(timer);
   },1000);
 }
 window.Paperwork={prop,tick};
})();


