// A separate dialog keeps the current settings page, FM check or tape transport intact.
(() => {
  'use strict';
  let pending;
  function confirmMute(){
    if(pending)return Promise.resolve(false);
    return new Promise(resolve=>{
      const box=document.createElement('dialog');
      pending=box;
      box.id='muteConfirm';
      box.setAttribute('aria-labelledby','muteTitle');
      box.setAttribute('aria-describedby','muteNote');
      box.innerHTML='<div class="mute-label">FM 107.9　 /　 AUDIO</div><h2 id="muteTitle">关闭游戏声音？</h2>'+
        '<p id="muteNote">建议开启声音，方便听清调频和磁带里的细节。确认后将关闭音乐、音效和结局 CG 的声音。</p>'+
        '<form method="dialog"><button value="cancel" autofocus>保持开启</button><button value="mute">确认静音</button></form>';
      box.addEventListener('close',()=>{
        pending=null;box.remove();resolve(box.returnValue==='mute');
      },{once:true});
      (document.fullscreenElement||document.body).append(box);
      box.showModal();
    });
  }
  window.MasterMute={confirmMute,get open(){return !!pending}};
})();
