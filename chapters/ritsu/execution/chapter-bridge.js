(function(){
  'use strict';
  const tell=event=>{if(parent!==window)parent.postMessage({channel:'dead-air-chapter',event},'*');};
  const audio=document.getElementById('audio');
  if(parent!==window){const badge=document.getElementById('onAir');if(badge){badge.firstChild.nodeValue='ARCHIVE';badge.querySelector('span').textContent='LOCAL PLAYBACK';}}
  // The player may stop itself one animation frame before the native audio-ended event.
  const picture=document.getElementById('picture');
  let reported=false;
  const finished=()=>{
    if(picture.dataset.transport!=='ended'){
      if(reported&&picture.dataset.transport==='source'){reported=false;tell('resumed')}
      return;
    }
    if(reported||document.getElementById('crtShutdown')?.hidden===false)return;
    reported=true;
    // A fullscreen viewport would cover the chapter exit. Preserve station-level fullscreen.
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    tell('complete');
  };
  new MutationObserver(finished).observe(picture,{subtree:true,attributes:true,attributeFilter:['data-transport','hidden']});
  window.addEventListener('message',event=>{if(event.source!==parent||event.data?.channel!=='dead-air-chapter')return;if(event.data.action==='pause')audio.pause();});
  tell('ready');
})();
