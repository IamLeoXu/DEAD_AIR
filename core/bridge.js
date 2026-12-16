// No per-chapter storage. A frame can only talk to the slot that launched it.
(() => {
  'use strict';
  const token=location.hash.slice(1), $=id=>document.getElementById(id);
  if(parent===window||!token){location.replace('../../index.html');return}
  const send=(event,payload={})=>parent.postMessage({channel:'air3',event,token,...payload},'*');
  let connected=false,ready=false,opts,labels;
  function dictionary(){
    const d=window.InquiryData, map={};
    for(const [key,source] of [['fact:',d.facts],['',d.evidence]]){
      for(const [id,x] of Object.entries(source||{}))map[key+id]=x.title||x.name||id;
    }
    for(const x of d.lifeEpisodes||[])map['event:'+x.id]=x.age+' 岁 · '+x.name;
    for(const x of d.lifeConnections||[])map['link:'+x.id]=x.title||x.name||x.text||'人物关系';
    return map;
  }
  function prepare(s){
    if(opts.id==='koharu'){
      s.audio=opts.sfx;
      if(opts.guided){s.onboarding.enabled=false;s.onboarding.complete=true;s.onboarding.core.done=true;}
    }else{
      s.sound=opts.sfx;
      if(opts.guided)Object.assign(s.guide,{home:true,depth:true,return:true,skipped:true});
    }
  }
  let queued=null,beat='',scheduled=false;
  function flush(){
    scheduled=false;if(!queued)return;
    const snapshot=JSON.stringify(queued);queued=null;
    if(snapshot===save.last)return;
    save.last=snapshot;send('save',{snapshot,labels});labels=null;
  }
  function save(s){
    if(!ready||!s?.started)return;
    queued=s;
    if(!scheduled){scheduled=true;queueMicrotask(flush)}
  }
  function music(){
    const reel=!$('cgScreen').hidden,radio=!$('radioScene').hidden;
    const up=id=>$(id)?.open;
    const live=!reel&&radio&&$('radioScene').dataset.kind==='broadcast';
    const talking=up('conversation'),scene=talking?$('conversation').dataset.module:'';
    const review=['viewer','builder','notebook','profileDialog','hintDialog'].some(up);
    let n=2;
    if(reel)n=0;
    else if(live||up('radioScript')||up('rundownDialog')||(up('ending')&&!$('endingOptions').hidden))n=4;
    else if(up('ending')||up('recordDialog')||scene==='ending')n=5;
    else if(scene==='portrait'||(!talking&&review))n=3;
    // The monitor muted the rundown. Signal the live transition even when both use track 4.
    const cue=live?'live':n;
    if(beat!==cue){beat=cue;send('music',{n})}
  }
  function connectMixer(){
    const observer=new MutationObserver(music);
    for(const el of document.querySelectorAll('dialog,#cgScreen,#radioScene,#endingOptions'))observer.observe(el,{attributes:true,attributeFilter:['open','hidden','data-kind','data-module']});
    music();
  }
  function fastForward(){
    // Use the chapter's own cut list, preview signature and verdict eligibility checks.
    for(const id of ['rundownButton','adoptCompleteProgramme','rundownRead','radioScriptConfirm','rundownArm']){
      const control=$(id);
      if(!control||control.disabled)throw Error('本章编排未就绪，已保留原调查。请回节目台重试。('+id+')');
      control.click();
    }
    if(!$('ending').open||$('endingOptions').hidden||$('endingOptions').querySelectorAll('[data-ending]:enabled').length<3)
      throw Error('本章尚未完成编排，已保留原调查。');
    $('endingOptions').scrollIntoView({block:'center'});
    // A voluntary return to editing must survive reload with the player's own cuts.
    $('ending').addEventListener('close',()=>send('edit'),{once:true});
  }
  function connectEnd(game){
    const result=$('endingResult'),cg=$('cgScreen');
    const css=document.createElement('link');css.rel='stylesheet';css.href='../../shared/completion.css';document.head.append(css);
    const leave=()=>{save(game.getState());flush();send('leave')};
    const action=opts.finished?'返回来信簿':'收台，结束本期';
    function addExit(){
      if(!$('endingUncut')||$('stationEnd')||game.getState().radio?.phase!=='archived')return;
      const b=document.createElement('button');
      b.id='stationEnd';b.textContent=action+'　→';b.onclick=leave;
      if($('endingPlay'))$('endingPlay').after(b);
      else $('endingUncut').before(b);
    }
    // Results are redrawn when returning from CG and when re-editing a broadcast.
    new MutationObserver(addExit).observe(result,{childList:true});
    addExit();
    const panel=document.createElement('div');panel.id='afterTape';panel.hidden=true;
    panel.setAttribute('role','region');panel.setAttribute('aria-label','磁带播放结束');
    panel.innerHTML='<div><small>END OF TAPE　/　FM 107.9</small><strong>本期磁带已播完</strong><span>可在节目台的「磁带收藏」里重听。</span></div><button id="tapeRecord">返回本期记录</button><button id="tapeEnd">'+action+'　→</button>';
    cg.append(panel);
    $('tapeEnd').onclick=leave;
    $('tapeRecord').onclick=()=>{$('exitCG').click();$('stationEnd')?.focus()};
    const frame=$('cgFrame'),cover=document.createElement('div');
    cg.append(cover);
    const gate=ReceiverLoad.panel(cover,'校对磁带与画面',()=>{frame.src=frame.src;gate.show()});
    gate.hide();
    new MutationObserver(()=>{
      if(cg.hidden)gate.hide();else{frame.inert=true;gate.show()}
      panel.hidden=true;send('transport',{visible:!cg.hidden});
    }).observe(cg,{attributes:true,attributeFilter:['hidden']});
    addEventListener('message',ev=>{
      if(cg.hidden||ev.source!==$('cgFrame').contentWindow||ev.data?.channel!=='dead-air-chapter')return;
      if(ev.data.event==='progress')gate.progress(ev.data.n,ev.data.total);
      if(ev.data.event==='error')gate.fail(ev.data.message);
      if(ev.data.event==='masterMute'&&typeof ev.data.muted==='boolean')send('masterMute',{muted:ev.data.muted});
      if(ev.data.event==='ready'){muteTape();gate.hide();frame.inert=false}
      if(['ready','resumed'].includes(ev.data.event))panel.hidden=true;
      if(ev.data.event!=='complete')return;
      const active=game.getState().radio?.phase==='archived';
      $('tapeEnd').hidden=!active;
      $('tapeRecord').textContent=active?'返回本期记录':'返回录音室';
      panel.hidden=false;
      $(active?'tapeEnd':'tapeRecord').focus();
    });
  }
  // A verdict is only staged until the host has verified FM and pushed the mic.
  let decision=null,committing=false;
  document.addEventListener('click',ev=>{
    const btn=ev.target.closest('#endingOptions [data-ending]');
    if(!btn||btn.disabled||committing||!$('ending').open||$('endingOptions').hidden)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    if(decision)return;
    decision=btn;flush();send('monitor',{choice:btn.dataset.ending});
  },true);
  addEventListener('message',ev=>{
    const m=ev.data;
    if(ev.source!==parent||m?.channel!=='air3'||m.token!==token||m.event!=='monitorResult'||!decision||m.choice!==decision.dataset.ending)return;
    const btn=decision;decision=null;
    if(!btn.isConnected||btn.disabled||!$('ending').open)return;
    if(!m.go){btn.focus();return}
    committing=true;try{btn.click()}finally{committing=false}
  });
  function muteTape(){
    $('cgFrame')?.contentWindow?.postMessage({channel:'dead-air-chapter',action:'mute',muted:!!opts?.muted,mutePromptSeen:!!opts?.mutePromptSeen},'*');
  }
  addEventListener('message',e=>{
    if(!opts||e.source!==parent||e.data?.channel!=='air3'||e.data.token!==token||e.data.event!=='mute')return;
    opts.muted=!!e.data.muted;opts.mutePromptSeen=!!e.data.mutePromptSeen;muteTape();
  });
  window.Station={get muted(){return !!opts?.muted},read:()=>opts.state,save,prepare};
  document.addEventListener('click',e=>{
    const btn=e.target.closest('#brandHome,#confirmRestart');
    if(!btn)return;
    e.preventDefault();e.stopImmediatePropagation();flush();
    send(btn.id==='brandHome'?'leave':'restart');
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();send('leave')}});
  addEventListener('message',async e=>{
    if(e.source!==parent||e.data?.channel!=='air3'||e.data.token!==token||e.data.event!=='boot'||connected)return;
    connected=true;opts=e.data;
    document.documentElement.classList.toggle('low-motion',opts.lowMotion);
    try{
      const paths=JSON.parse($('chapterScripts').textContent);
      // Defer-like classic scripts, including on file:// where fetch of neighbouring JS is blocked.
      await Promise.all([ReceiverLoad.studio(opts.id,(n,total)=>send('progress',{n,total})),...paths.map(src=>new Promise((resolve,reject)=>{
        const el=document.createElement('script');el.async=false;el.src=src;
        el.onload=resolve;el.onerror=()=>reject(Error(src));document.head.appendChild(el);
      }))]);
      const game=window.Chapter02Game||window.ChapterGame;
      if(!game||!$('startButton'))throw Error('章节初始化失败');
      if(opts.state?.started&&!game.getState().started)throw Error('原存档无法恢复，已保留原记录');
      labels=dictionary();connectEnd(game);ready=!opts.fast;
      $(game.getState().started?'resumeButton':'startButton').click();
      const state=game.getState();
      if(!state.started)throw Error('无法进入节目');
      if(opts.fast){fastForward();ready=true}
      save(state);flush();connectMixer();
      document.documentElement.classList.add('connected');
      send('ready');
    }catch(err){send('error',{message:err.message})}
  });
  send('hello');
})();
