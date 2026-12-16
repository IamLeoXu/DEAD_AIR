(() => {
 'use strict';
 const $=id=>document.getElementById(id),screen=$('screen'),modal=$('modal'), player=$('player');
 const cfg=AirConfig,episodes=cfg.episodes, v=Vault, prefs=v.pref, slot=v.current;
 const chapter=id=>episodes.find(x=>x.id===id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const date=time=>time?new Date(time).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'未使用';
 const pad=i=>String(i).padStart(2,'0');
 const ico=(path,view='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+view+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
 const arrow=ico('<path d="M4 12h16m-7-7 7 7-7 7"/>');
 const back=ico('<path d="M20 12H4m7-7-7 7 7 7"/>');
 const signal=ico('<path d="M3 10v4m4-9v14m5-17v20m5-15v10m4-7v4"/>');
 const expand=ico('<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>');
 const box=ico('<rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="8" cy="11" r="2"/><circle cx="16" cy="11" r="2"/><path d="M8 13h8m-10 6 1-3h10l1 3"/>');
 const mail=ico('<rect x="2" y="5" height="14" width="20" rx="1"/><path d="m2 6 10 8L22 6"/>');
 const button=(action,label,cls='',attrs='')=>'<button data-action="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
 const meter='<i></i>'.repeat(20);
 const countTapes=()=>episodes.filter(e=>Ledger.tape(slot(),e.id)).length;
 let page='home',selected=episodes[0].id,historyIndex=0,actionOnOK,toastTimer,session,replaying=false;
 const speaker=()=>ico('<path d="M3 9h4l5-4v14l-5-4H3z"/>'+(prefs.muted?'<path d="M16 9l6 6m0-6-6 6"/>':'<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'))+'<span>'+(prefs.muted?'恢复声音':'静音')+'</span>';
 const soundLabel=()=>prefs.muted?'恢复游戏声音':'静音';
 const muteButton=()=>button('masterMute',speaker(),'plain master-mute','aria-pressed="'+!!prefs.muted+'" aria-label="'+soundLabel()+'" title="'+soundLabel()+'"');
 function sendMute(x){
   x?.frame.contentWindow?.postMessage(x.music?{channel:'dead-air-chapter',action:'mute',muted:prefs.muted,mutePromptSeen:prefs.mutePromptSeen}:{channel:'air3',token:x.token,event:'mute',muted:prefs.muted,mutePromptSeen:prefs.mutePromptSeen},'*');
 }
 function setMuted(muted){
   if(typeof muted!=='boolean')return;
   prefs.mutePromptSeen=true;
   const changed=prefs.muted!==muted;
   prefs.muted=muted;v.prefs();if(changed)Mixer.refresh();sendMute(session);
   document.querySelectorAll('.master-mute').forEach(b=>{
     b.innerHTML=speaker();b.setAttribute('aria-pressed',String(muted));b.title=soundLabel();b.setAttribute('aria-label',soundLabel());
   });
 }
 async function toggleMasterMute(){
   if(prefs.muted)setMuted(false);
   else if(!MasterMute.open)setMuted(prefs.mutePromptSeen||await MasterMute.confirmMute());
 }
 let audio;
 function sound(quiet=false){
   if(prefs.muted||!prefs.sfx||(!audio&&quiet))return;
   try{
     audio ||=new AudioContext();
     if(audio.state==='suspended')audio.resume();
     const t=audio.currentTime,osc=audio.createOscillator(),g=audio.createGain();
     osc.type='triangle';osc.frequency.setValueAtTime(quiet?830:550,t);
     osc.frequency.exponentialRampToValueAtTime(quiet?570:138,t+.054);g.gain.setValueAtTime(quiet ? .018 : .047,t);
     g.gain.exponentialRampToValueAtTime(.0001,t+.066);osc.connect(g).connect(audio.destination);osc.start();osc.stop(t+.07);
   }catch{}
 }
 function toast(text){clearTimeout(toastTimer);$('notice').textContent=text;$('notice').hidden=false;toastTimer=setTimeout(()=>$('notice').hidden=true,3000)}
 function dialog(name,html,wide=false){
   modal.className=wide?'wide':'';
   modal.innerHTML='<div class="dialog-head"><h2 id="modal-title">'+esc(name)+'</h2>'+button('dismiss','×','x','aria-label="关闭"')+'</div>'+html;
   if(!modal.open)modal.showModal();
 }
 function confirmBox(name,desc,ok,fn){
   actionOnOK=fn;
   dialog(name,'<p>'+esc(desc)+'</p><div class="actions">'+button('dismiss','取消','line')+button('confirm',esc(ok),'solid')+'</div>');
 }
 function refresh(){
   document.documentElement.classList.toggle('reduce',prefs.lowMotion);
   $('warning').hidden=v.mode!=='memory';
   if(!session)draw(page);
 }
 function draw(next){
   clearTimeout(toastTimer);$('notice').hidden=true;page=next;document.body.dataset.page=next;
   const home=page==='home',s=slot(),scene=['intro','after'].includes(page);
   const prop=scene?currentScene()?.prop:'',live=prop==='mic';
   if(page==='tuner'||prop==='dial')Mixer.dip();
   else Mixer.bgm(page==='after'||page==='souvenir'||live?5:1);
   // Paint each keepsake in the room, below the same light as the desk. The UI owns only the hit area and caption.
   const objects=home?s.route.gifts.map(id=>'<span class="studio-prop '+id+'" style="--ink:'+chapter(id).color+'"><span class="object">'+keepsake(id)+'</span></span>').join(''):'';
   StationRoom.render($('room'),home,objects);
   const leading=home?'<b>'+signal+'</b><strong>AFTER HOURS</strong>':button('home',back+' 节目台','plain');
   const slotControl=button('slots',box+' 存档 '+pad(prefs.slot+1),'plain');
   $('mast').innerHTML='<div class="station-id">'+leading+button('tuner','FM 107.9','dial-link','title="打开收音机"')+'</div><div class="mast-right">'+
     (scene?button('skip',(page==='intro'?'跳过开场':'跳过收台')+' '+arrow,'plain'):slotControl)+muteButton()+button('fullscreen',expand,'plain square','aria-label="切换全屏" title="切换全屏"')+'</div>';
   $('foot').innerHTML='<div class="off"><i></i>'+(live?' ON AIR':' OFF AIR')+'</div><div class="meter" aria-hidden="true">'+meter+'</div><span class="footcopy">'+(home?'STUDIO A　 /　 LATE NIGHT RADIO':'FM 107.9　 /　 AFTER HOURS')+'</span><small>'+(home?'V '+cfg.version:'ESC　返回')+'</small>';
   Mixer.meter($('foot').querySelector('.meter'),home?StationRoom.level:null);
   screen.innerHTML=({home:homeView,board:boardView,archive:archiveView,tapes:tapesView,intro:sceneView,after:sceneView,handover:handoverView,letter:letterView,souvenir:souvenirView,tuner:tunerView})[page]();
   screen.scrollTop=0;Paperwork.tick();
   if($('dial'))tune(Number($('dial').value));
   if(page==='home')selectMenu(0);
 }
 function enter(board=false){
   const s=slot();replaying=false;replayLog=null;
   if(!s.intro){step=s.step||0;draw('intro');return}
   if(!board&&s.route.scene){draw('after');return}
   const waiting=Route.fresh(s);
   if(!board&&waiting){showMail(waiting);return}
   if(waiting)selected=waiting;
   else if(!Route.arrived(s,selected))selected=Route.ids[0];
   draw('board');
 }
 function selectMenu(index){
   const buttons=Array.from(document.querySelectorAll('.menu button'));
   buttons.forEach((b,i)=>b.classList.toggle('hot',index===i));
 }
 function memories(s){
   // Registered against the same 1920 × 1080 illustration as #room.
   const items=s.route.gifts.map(id=>{
     const e=chapter(id),g=Shift.gifts[id],line=id==='koharu'?'“你捏着这头。”':'“下回松了，拿这个拧。”';
     return button('gift:'+id,'<span class="memory-caption"><b>'+e.guest+'　/　'+g.name+'</b>'+line+'</span>',
       'desk-gift '+id,'style="--ink:'+e.color+'" aria-label="'+e.guest+'的'+g.name+'，查看那晚的节目"');
   }).join('');
   return items?'<aside class="memories" aria-label="录音室里的纪念品">'+items+'</aside>':'';
 }
 function tapeHint(s){
   const unlocked=episodes.filter(e=>Ledger.tape(s,e.id));
   return unlocked.length?'<span class="tape-progress" aria-label="已收录 '+unlocked.length+' 盘磁带">'+unlocked.slice(-2).map(e=>reel(e.id,'menu')).join('')+'<span>'+pad(unlocked.length)+'</span></span>':'TAPES';
 }
 function homeView(){
   const s=slot(),last=chapter(s.last),has=last&&s.states[last.id]?.started,waiting=Route.fresh(s),pending=s.route.scene;
   const rows=[];
   if(!s.intro)rows.push(['new',s.step?'继续值班':'开始节目','ON DUTY']);
   else{
     if(pending)rows.push(['new','继续收台','AFTER AIR']);
     else if(waiting)rows.push(['new','拆开来信',chapter(waiting).no+'　NEW']);
     if(has&&!pending&&!waiting)rows.push(['continue',s.states[last.id].radio?.phase==='archived'?'回看本期':'继续节目',last.no+'　'+last.title]);
     rows.push(['board','来信簿','LETTERS']);
   }
   rows.push(['archive','节目档案','ARCHIVE'],['tapes','磁带收藏',tapeHint(s)],['settings','设置','SETTINGS']);
   return '<section class="home"><h1><img src="shared/wordmark.svg" alt="DEAD AIR"></h1><div class="under"><div></div>深夜电台<span>●</span>访谈录音</div>'+
     '<nav class="menu" aria-label="节目主菜单">'+rows.map(([a,label,hint],i)=>button(a,'<i></i><strong>'+label+'</strong><small>'+hint+'</small>'+arrow,'','data-row="'+i+'"')).join('')+'</nav></section>'+
     memories(s);
 }
 function heading(n,t){return '<div class="page-title"><div class="kicker">'+signal+' '+n+'</div><h1>'+t+'</h1></div>'}
 function boardView(){
   const s=slot(),e=chapter(selected),progress=s.states[e.id],last=Ledger.latest(s,e.id),locked=!Route.available(s,e.id);
   const list=episodes.map(x=>{
      const ready=Route.arrived(s,x.id),opened=Route.available(s,x.id);
      const status=x.offline?'NO SIGNAL':!ready?'未收到来信':!opened?'未拆信':s.states[x.id]?.radio?.phase==='on-air'?'播出中':s.states[x.id]?.radio?.phase==='archived'||!s.states[x.id]&&Ledger.latest(s,x.id)?'已播出':s.states[x.id]?'录制中':'已回信';
      return button('select:'+x.id,'<b>'+x.no+'</b><strong>'+(opened?x.title:ready?'新信':'—')+'</strong><span>'+(opened?x.guest:'')+'</span><small>'+status+'</small>',x.id===e.id?'selected':'',!ready?'disabled':'aria-pressed="'+(x.id===e.id)+'"');
   }).join('');
   const act=locked?button('openLetter',mail+' 拆开来信','solid'):button('play',(progress?progress.radio?.phase==='archived'?'回到录音室':'继续录制':'接通内线')+' '+arrow,'solid');
   return '<section class="board" style="--ink:'+e.color+'"><div class="episodes">'+heading('INCOMING MAIL','来信簿')+
    '<div class="guest-list">'+list+'</div>'+(s.route.scene?button('new','继续收台 '+arrow,'plain resume-link'):'')+'</div>'+
    '<div class="guest-art" aria-hidden="true"><em>'+e.no+'</em>'+(locked?'':('<img src="'+e.path+e.portrait+'" alt="">'))+'</div><div class="guest-copy"><div class="kicker">'+mail+' 来信　/　'+(locked?'节目邮箱':e.guest)+'</div><h2>'+(locked?'有一封新来信':'“'+e.subject+'”')+'</h2><p>'+(locked?'还没有拆开。':e.note)+'</p><div class="actions">'+act+
    (locked?'':button('openLetter','重读来信','line'))+(!locked&&(progress||last)?button('restart',last?'从头重玩':'重新开始','line'):'')+(last?button('read:'+s.logs.indexOf(last),'查看节目档案','line'):'')+'</div></div></section>';
 }
 let step=0,frequency=106.3,replayLog=null,replaySign='',viewGift='',sceneIndex=0;
 const recent=()=>replayLog||slot().logs.find(r=>r.id===slot().route.scene?.key);
 const pg=()=>page==='intro'?step:replayLog?sceneIndex:slot().route.scene?.i||0;
 function sequence(){
   const sign=replaying?replaySign:slot().route.sign;
   return page==='intro'?Shift.intro({sign}):Shift.interlude(slot().route,recent());
 }
 function currentScene(){return sequence()[pg()]}
 function tunerView(){
   return '<section class="intro consoles"><div class="kicker">'+signal+' LISTEN / FM</div><h1>监听收音机</h1>'+dialHTML()+'<div class="actions">'+button('home',back+' 放回桌上','solid')+'</div></section>';
 }
 function dialHTML(initial){
   return '<div class="tuner"><div><label for="dial">FM　<output id="mhz"></output> MHz</label><span id="stationName" aria-live="polite"></span></div><div class="dial-scale">'+
     Mixer.channels.map(c=>button('freq:'+c.dial,(c.dial/10).toFixed(1),'preset','style="left:'+((c.dial-1040)/.6)+'%" aria-label="调至 '+c.dial/10+' MHz"')).join('')+
     '</div><div class="rule"></div><input id="dial" type="range" min="1040" max="1100" value="'+(initial??(page==='tuner'?Math.round(frequency*10):1063))+'" step="1" aria-label="调频">'+
     '<div class="tuner-foot"><span>104.0</span><span>'+(page==='tuner'?'点刻度或拖动指针':'收听目标　107.9')+'</span><span>110.0</span></div></div>';
 }
 function tune(value){
   frequency=value/10;$('dial').value=value;$('mhz').textContent=frequency.toFixed(1);
   const lock=value===1079,standby=lock&&(!!pendingAir||page==='intro');
   const station=Mixer.band(value,{standby});
   $('stationName').textContent=standby?'AFTER HOURS　/　待播':station?.name||'··· ···';
   $('dial').closest('.tuner').classList.toggle('locked',lock);
   document.querySelectorAll('.preset').forEach(b=>b.classList.toggle('active',b.dataset.action==='freq:'+value));
   const next=screen.querySelector('[data-action="advance"]');
   if(next)next.innerHTML=(lock?'推上话筒':'调到 107.9')+' '+arrow;
   if($('goLive')){
     $('goLive').disabled=!lock;
     $('goLive').textContent=lock?'推上话筒，开始播出　→':'请调至 107.9';
   }
   if(station)sound();
 }
 function sceneView(){
   const seq=sequence(),n=pg(),c=seq[n];
   const stamp=pad(n+1)+' / '+pad(seq.length);
   const art=Paperwork.prop(c);
   const prop=c.prop==='dial'?dialHTML():'';
   const actions=c.choice?c.choice.map(([label,key])=>button('sign:'+key,label,'line')).join(''):button('advance',c.cta+' '+arrow,'solid');
   return '<section class="intro scene-'+c.prop+'"><div class="kicker">'+(c.prop==='letter'||c.prop==='paper'?mail:signal)+' '+c.tag+'</div><h1>'+c.title+'</h1><p>'+esc(c.text)+'</p>'+prop+'<div class="actions">'+actions+'<small>'+stamp+'</small></div></section>'+art;
 }
 function advance(skip=false,sign){
   const s=slot();
   if(page==='intro'){
     if(!skip&&step===1&&frequency!==107.9){tune(1079);return}
     if(!skip&&currentScene().choice&&!sign)return;
     if(sign){if(replaying)replaySign=sign;else s.route.sign=sign}
     if(skip||step===sequence().length-1){
       if(replaying){replaying=false;draw('home');return}
       s.intro=true;s.step=0;v.store();enter();
     }else{step++;if(!replaying){s.step=step;v.store()}draw('intro')}
     return;
   }
   if(page!=='after')return;
   if(replayLog){
     if(skip||sceneIndex===sequence().length-1){replayLog=null;draw('archive')}
     else{sceneIndex++;draw('after')}
     return;
   }
   const rec=recent(),r=s.route;
   if(skip||pg()===sequence().length-1){
     Route.finish(s,rec);v.store();
     if(Route.fresh(s))enter();else draw('home');
   }else{
     if(pg()===1&&!r.gifts.includes(rec.guest))r.gifts.push(rec.guest);
     r.scene.i++;v.store();draw('after');
   }
 }
 function showMail(id){
   if(!Route.arrived(slot(),id))return;
   selected=id;draw(id==='ritsu'&&!Route.available(slot(),id)?'handover':'letter');
 }
 function handoverView(){
   const h=Shift.handover;
   return '<section class="intake"><div class="letter-lead"><div class="kicker">'+mail+' '+h.tag+'</div><h1>'+h.title+'</h1><p>'+esc(h.text)+'</p></div>'+
     '<article class="old-copy"><header><b>AFTER HOURS</b>　／　上周募款节目</header><p>“我外甥女已经回家了。昨天去看她，带了两块蛋糕。第二块本来是我自己的。”</p><p class="marked">'+h.quote+'</p><footer>濑户悠</footer></article>'+
     '<div class="actions">'+button('unfold','拆开回信 '+arrow,'solid')+'</div></section>';
 }
 function letterView(){
   const d=Shift.mail(selected,slot().route.sign),e=chapter(selected),read=Route.available(slot(),selected);
   return '<section class="letter-view" style="--ink:'+e.color+'"><div class="inbox-head">'+mail+' AFTER HOURS　/　'+(read?'已读':'未读邮件')+'<span>'+d.stamp+'</span></div><article><h1>'+d.subject+'</h1><div class="sender">'+d.from+'　→　节目组</div>'+
   (selected==='ritsu'?'<div class="mail-clip"><small>上周播出的八秒　/　久世律</small><b>“'+Shift.handover.clip+'”</b></div>':'')+
   d.body.map(t=>'<p>'+t+'</p>').join('')+'</article><div class="actions">'+(read?button('board',back+' 来信簿','line'):button('accept',d.reply+' '+arrow,'solid'))+'</div></section>';
 }
 function souvenirView(){
   const g=Shift.gifts[viewGift],e=chapter(viewGift);
   return '<section class="intro" style="--ink:'+e.color+'"><div class="kicker">'+g.tag+'　/　'+e.guest+'</div><h1>'+g.name+'</h1><p>'+g.note+'</p><p>'+g.detail+'</p><div class="actions">'+button('home',back+' 放回去','line')+button('read:'+slot().logs.indexOf(slot().logs.find(r=>r.id===slot().route.snapshots[viewGift])||Ledger.latest(slot(),viewGift)),'那晚的节目','solid')+
    (Ledger.tape(slot(),viewGift)?button('listen:'+viewGift,'▶　播放磁带','line'):'')+'</div></section><div class="scene-gift">'+keepsake(viewGift)+'</div>';
 }
 function archiveView(){
   const s=slot(),all=s.logs;
   const row=(r,i)=>{
     const e=chapter(r.guest);
     return button('read:'+i,'<strong>'+e.title+'</strong><span>'+cfg.choices[r.kind]+'</span><small>'+esc(date(r.time))+'</small>','record '+(i===historyIndex?'selected':''),'style="--ink:'+e.color+'"');
   };
   if(!all.length)return emptyView('ARCHIVE','节目档案','还没播过节目。','节目播完，录音稿和听众来信会一起放在这里。');
   const r=all[historyIndex]||all.at(-1), e=chapter(r.guest), names=s.titles[r.guest]||AirConfig.legacyTitles[r.guest]||{};
   const materials=(title,xs)=>'<details><summary>'+title+'　'+xs.length+'</summary><ul>'+xs.map(x=>'<li>'+esc(names[x]||x)+'</li>').join('')+'</ul></details>';
   const note=StationScenes.letters[e.id]?.[r.kind];
   return '<section class="archive"><div class="history">'+heading('ARCHIVE','节目档案')+'<div>'+all.map(row).reverse().join('')+'</div></div>'+
    '<article class="transcript" style="--ink:'+e.color+'"><div class="kicker">'+e.no+'　'+e.guest+'　 /　'+(Ledger.latest(s,e.id)===r?'最近一次播出':'往期节目')+'</div><h2>'+cfg.choices[r.kind]+'</h2>'+
    (note?'<details><summary>听众来信　/　'+note[0]+'</summary><p>'+note[1]+'</p></details>':'')+
    materials('读过的原件',r.read)+materials('实际采用',r.used)+materials('已核实，未播出',r.omitted)+
    button('revisit:'+s.logs.indexOf(r),'重温收台','line')+(s.route.gifts.includes(r.guest)?button('gift:'+r.guest,'查看纪念品','line'):'')+'<h3>播出稿　/　'+(r.order==='life-first'?'B → A':'A → B')+'</h3>'+r.script.map(p=>(p.head?'<h4>'+esc(p.head)+'</h4>':'')+'<p>'+esc(p.body)+'</p>').join('')+'</article></section>';
 }
 function emptyView(k,t,strong,desc){
   return '<section class="empty">'+heading(k,t)+'<h2>'+strong+'</h2><p>'+desc+'</p>'+button('new','查看预约 '+arrow,'solid')+'</section>';
 }
 function tapesView(){
   const s=slot();
   return '<section class="collection">'+heading('TAPE LIBRARY　/　'+pad(countTapes())+' OF '+pad(episodes.length),'磁带收藏')+
   '<div class="tapes">'+episodes.map(e=>{
     const t=Ledger.tape(s,e.id),arrived=Route.available(s,e.id);
     return button('listen:'+e.id,(t?'<span class="sleeve">'+reel(e.id,'library')+'</span>':'<span class="empty-reel"><b>'+e.no+'</b><span>'+(arrived?e.title:'NO SIGNAL')+'</span></span>')+
       '<span class="tape-info">'+(t?'▶　'+e.track+'　·　'+(s.watched.includes(e.id)?'再次播放':'播放磁带'):arrived?'尚未收录':'—')+'</span>','tape','style="--ink:'+(e.color||'#a09ca6')+'" '+(t?'':'disabled'));
   }).join('')+'</div><p>完整播报或为来访者下定论后收录磁带。只播摘要不会收录。</p></section>';
 }
 function quick(){
   if(!session?.ready||session.music||session.fast||session.undo)return;
   const id=session.id,prev=slot().states[id],prepared=Route.prepare(slot(),id);
   if(prepared)launch(id,false,{state:prepared,undo:prev});
 }
 function undoQuick(){
   if(!session?.ready||!session.undo)return;
   const {id,undo}=session;
   if(['on-air','archived'].includes(slot().states[id]?.radio?.phase))return;
   slot().states[id]=undo;
   if(!slot().route.fast[id].learned)delete slot().guides[id];
   delete slot().route.fast[id];
   v.store();launch(id);
 }
 function settings(){
   const toggle=(k,label,desc)=>button('toggle:'+k,'<span><strong>'+label+'</strong><small>'+desc+'</small><i>'+(prefs[k]?'开':'关')+'</i>','option','aria-pressed="'+prefs[k]+'"');
   dialog('设置',toggle('sfx','操作音效','节目台和两章工作台共用。磁带音量由播放器控制。')+toggle('lowMotion','减少动态效果','减少菜单和工作台的动效，保留原版演出。')+toggle('guide','新手引导','学过的操作不重复讲解，访谈开场仍然保留。')+
    '<label class="volume">背景音乐与电台 <input id="volume" type="range" min="0" max="100" value="'+prefs.volume+'"><output id="vol">'+prefs.volume+'%</output></label><div class="actions">'+muteButton()+button('replay','重听开场','line')+button('slots','管理存档','line')+button('dismiss','完成','solid')+'</div>');
 }
 function slotsPanel(){
   dialog('管理存档',v.slots.map((s,i)=>{
     const last=chapter(s.last);
     return button('slot:'+i,'<b>'+pad(i+1)+'</b><span><strong>'+(last?last.title+'　/　'+last.guest:s.intro?'等待来访':s.step?'开场':'空存档')+'</strong><small>'+s.logs.length+' 次播出　'+date(s.updated)+'</small></span><em>'+(i===prefs.slot?'当前':'切换')+'</em>','slot-row '+(i===prefs.slot?'chosen':''));
   }).join('')+'<p class="fine">以下操作只影响存档 '+pad(prefs.slot+1)+'。浏览器存档留在本机，移动游戏或清理浏览器前请导出备份。</p>'+
   '<div class="actions">'+button('export','导出','line')+button('import','导入','line')+button('erase','清空本档','line danger')+'</div>'+
   (v.legacy.length?'<div class="actions">'+v.legacy.map(({ch},i)=>button('legacy:'+i,'导入独立版《'+ch.title+'》','line')).join('')+'</div>':''));
 }
 function transferData(){return {format:'dead-air-station',version:cfg.version,slot:slot()}}
 function transfer(out){
   const title=out?'导出存档':'导入存档';
   dialog(title+' '+pad(prefs.slot+1),'<p class="fine">'+(out?'可以下载 JSON 文件。如果浏览器拦截下载，也可以复制下面的全部内容，保存在文本文件里。':'选择存档文件，或把之前复制的存档粘贴到下方。确认后才会替换当前存档。')+'</p><textarea spellcheck="false" aria-label="存档文本" id="transfer" '+(out?'readonly':'placeholder="粘贴存档…"')+'></textarea><div class="actions">'+
     (out?button('download','下载文件','solid')+button('copy','复制文本','line'):button('chooseFile','选择文件','solid')+button('paste','读取文本','line'))+button('slots','返回','line')+'</div><small id="transferStatus" role="status"></small>');
   if(out)$('transfer').value=JSON.stringify(transferData());
 }
 async function copyText(){
   const area=$('transfer'),status=$('transferStatus');
   area.focus();area.select();let ok=false;
   try{ok=document.execCommand('copy');if(!ok){await navigator.clipboard.writeText(area.value);ok=true}}catch{}
   status.textContent=ok?'存档已复制。':'文本已全选，按 Ctrl + C 复制。';
 }
 function download(){
   const data=transferData();
   const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='DEAD_AIR_'+pad(prefs.slot+1)+'_'+Date.now()+'.json';a.hidden=true;document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 }
 function setSlot(s){
   Route.init(s);v.slots[prefs.slot]=s;selected=s.last||episodes[0].id;v.store();draw('home');
 }
 function restore(raw,legacy=false){
   try{
     const data=Ledger.parse(raw);
     if(legacy){
       const id=data.last, original=structuredClone(slot());
       Ledger.accept(original,id,data.states[id],null,false);delete original.route.fast[id];Route.init(original);if(Ledger.latest(original,id))Route.finish(original,Ledger.latest(original,id));
       confirmBox('导入《'+chapter(id).title+'》','将替换本期的调查进度，保留其他节目和现有播出记录。','导入',()=>setSlot(original));return;
     }
     confirmBox('导入到存档 '+pad(prefs.slot+1),'将替换当前存档的全部内容。导入的存档有 '+data.logs.length+' 次播出记录。','确认导入',()=>setSlot(data));
   }catch(err){dialog('无法导入','<p>'+esc(err.message)+'</p>'+button('slots','返回存档','line'))}
 }
 $('import').addEventListener('change',async e=>{
   const f=e.target.files?.[0];e.target.value='';if(!f)return;
   try{restore(await f.text())}catch{toast('无法读取这个文件。')}
 });
 function showLetter(){
   const s=slot(),record=s.logs.findLast(r=>!s.opened.includes(r.id));if(!record)return;
   const letter=StationScenes.letters[record.guest]?.[record.kind];if(!letter)return;
   s.opened.push(record.id);v.store();
   dialog('听众来信　/　'+chapter(record.guest).title,'<div class="post"><div class="kicker">'+mail+' AFTER HOURS　/　收件箱</div><h3>'+letter[0]+'</h3><p>'+letter[1]+'</p></div><div class="actions">'+button('read:'+s.logs.indexOf(record),'查看播出稿','line')+button('dismiss','收好','solid')+'</div>');
 }
 function restart(id){
   const s=slot();if(!Route.available(s,id))return;delete s.states[id];delete s.route.fast[id];
   if(s.last===id)s.last=Object.keys(s.states).at(-1)||null;
   v.store();launch(id);
 }
 function launch(id,music=false,shortcut=null){
   const e=chapter(id),s=slot(),tape=Ledger.tape(s,id);if(!e||e.offline||(music?!tape:!Route.available(s,id)))return;
   if(session)unmount();
   const prior=!music&&s.route.fast[id];
   if(prior&&!shortcut)shortcut={state:s.states[id],undo:prior.undo,edit:!prior.choosing};
   Mixer.meter(null);StationRoom.render($('room'),false,'');
   if(music)Mixer.silence();else Mixer.dip();
   selected=id;
   const token=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
   player.hidden=false;document.body.dataset.page='player';
   player.innerHTML='<div class="transport" style="--ink:'+e.color+'">'+button('leave',back+(music?' 磁带收藏':' 节目台'),'plain','id="stationExit"')+
   '<b>'+e.no+'　/　'+(music?e.track:e.title+'　'+e.guest)+'</b>'+(cfg.demo&&!music?button(shortcut?'undoQuick':'finish',shortcut?'撤回速通':'章节速通','quick-finish','hidden title="'+(shortcut?'恢复速通前的本章进度':'补齐本章调查与推理，停在定性选择。写入当前存档。')+'"'):'')+'<span id="sync">'+(music?'接收磁带':'接入中')+'</span>'+muteButton()+button('fullscreen',expand,'plain square','aria-label="切换全屏"')+'</div><div id="loading">正在接入　·　'+e.title+'</div>';
   const frame=document.createElement('iframe');frame.title=e.title+(music?' · '+e.track:' · '+e.guest);
   frame.allow='autoplay';frame.allowFullscreen=true;
   const gate=ReceiverLoad.panel($('loading'),(music?'校对磁带与画面　':'接入录音室　')+e.title,()=>{
     if(session?.token===token)launch(id,music,shortcut);
   });
   session={id,frame,token,music,gate,seq:0,fast:!!shortcut&&!shortcut.edit,state:shortcut?.state,undo:shortcut?.undo};
   // Loading a chapter is a separate boundary. Its music is ready before the guest starts speaking.
   if(!music)session.score=Promise.all([2,3,4].map(Mixer.prepare)).then(()=>true,err=>{
     if(session?.token===token)gate.fail(err.message);
     return false;
   });
   frame.inert=true;
   frame.src=e.path+(music?'execution/index.html?ending='+tape.kind:'index.html#'+token);
   player.append(frame);
   document.title=e.title+' · '+(music?e.track:'DEAD AIR');
 }
 function unmount(){
   if(!session)return;
   session.gate.hide();session.frame.remove();session=null;player.hidden=true;player.replaceChildren();
   document.title='DEAD AIR · AFTER HOURS';
 }
 const recentPending=id=>slot().logs.some(r=>r.id===slot().route.scene?.key&&r.guest===id);
 function shortcutVisibility(x){
   const b=player.querySelector('.quick-finish');
   if(b)b.hidden=!x.ready||x.inCG||['on-air','archived'].includes(slot().states[x.id]?.radio?.phase);
 }
 let pendingAir=null;
 function monitor(x,choice){
   const title=cfg.choices[choice==='zero'?'summary':choice];
   if(!title||modal.open||pendingAir||x.inCG||x.music)return;
   const initial=1079;
   pendingAir={session:x,choice};
   Mixer.dip();
   dialog('播出前　/　返听', '<div class="air-check" style="--channel:'+chapter(x.id).color+'"><div class="air-label"><b>《'+chapter(x.id).title+'》</b><span>'+esc(title)+'</span></div>'+
     dialHTML(initial)+'<div class="actions">'+muteButton()+button('cancelAir','返回选择','line')+button('goLive','请调至 107.9','solid','id="goLive" disabled')+'</div></div>',true);
   tune(initial);$('dial').focus();
 }
 function resolveMonitor(go){
   if(!pendingAir)return;
   const {session:x,choice}=pendingAir;
   if(go&&$('dial')?.value!=='1079')return;
   pendingAir=null;
   if(modal.open)modal.close();
   if(session!==x)return;
   if(go)Mixer.silence(); // The chapter cues the score when ON AIR is visible.
   else Mixer.bgm(x.bus||4);
   x.frame.contentWindow.postMessage({channel:'air3',token:x.token,event:'monitorResult',choice,go},'*');
   x.frame.focus();
 }
 modal.addEventListener('close',()=>{if(pendingAir&&!modal.open)resolveMonitor(false)});
 function playbackEnd(x){
   if($('returnToLibrary'))return;
   const bar=document.createElement('div');
   bar.id='returnToLibrary';bar.className='tape-finished';bar.setAttribute('role','status');
   bar.innerHTML='<strong>磁带已播完</strong>'+button('listen:'+x.id,'再听一次','line')+button('leave','返回磁带收藏 '+arrow,'solid');
   player.append(bar);bar.querySelector('.solid').focus();
 }
 function leave(){
   if(!session)return;
   const {music,id}=session;unmount();if(!music&&recentPending(id)){replayLog=null;draw('after');return}draw(music?'tapes':'board');if(!music&&Ledger.latest(slot(),id)&&!slot().route.scene)showLetter();
 }
 window.addEventListener('message',async ev=>{
   const x=session,m=ev.data;
   if(!x||ev.source!==x.frame.contentWindow||!m)return;
   const s=slot(),id=x.id;
   if(x.music){
     if(m.channel!=='dead-air-chapter')return;
     if(m.event==='progress')x.gate.progress(m.n,m.total);
     if(m.event==='error')x.gate.fail(m.message);
     if(m.event==='masterMute')setMuted(m.muted);
     if(m.event==='ready'){sendMute(x);x.gate.hide();x.frame.inert=false;x.ready=true;$('sync').textContent='磁带就绪'}
     if(m.channel==='dead-air-chapter'&&m.event==='resumed')$('returnToLibrary')?.remove();
     if(m.channel==='dead-air-chapter'&&m.event==='complete'){Ledger.watched(s,id);v.store();$('sync').textContent='已完整播放';playbackEnd(x)}
     return;
   }
   if(m.channel!=='air3'||m.token!==x.token)return;
   if(m.event==='masterMute'){setMuted(m.muted);return}
   if(m.event==='hello'){
     if(!await x.score||x!==session)return;
     const learned=Object.keys(s.guides).some(other=>other!==id&&s.guides[other]);
     ev.source.postMessage({channel:'air3',token:x.token,event:'boot',id,state:x.state||s.states[id],fast:x.fast,finished:s.route.done.includes(id),guided:x.fast||!prefs.guide||learned,sfx:prefs.sfx,muted:!!prefs.muted,mutePromptSeen:!!prefs.mutePromptSeen,lowMotion:prefs.lowMotion},'*');
   }else if(m.event==='save'){
     const snapshot=JSON.parse(m.snapshot);const before=s.logs.length;
     if(x.undo&&!s.route.fast[id])s.route.fast[id]={undo:x.undo,learned:!!s.guides[id],choosing:true};
     if(['on-air','archived'].includes(snapshot.radio?.phase)){
       delete s.route.fast[id];x.fast=false;x.undo=null;
       const b=player.querySelector('.quick-finish');
       if(b?.dataset.action==='undoQuick'){
         b.dataset.action='finish';b.textContent='章节速通';b.title='补齐本章调查与推理，停在定性选择。写入当前存档。';
       }
     }
     Ledger.accept(s,id,snapshot,m.labels);
     if(s.logs.length>before)Route.queue(s,id);
     if(recentPending(id))$('stationExit').innerHTML=back+' 收台';
     shortcutVisibility(x);
     const sfx=id==='koharu'?snapshot.audio:snapshot.sound;
     if(typeof sfx==='boolean'&&prefs.sfx!==sfx){prefs.sfx=sfx;v.prefs()}
     $('sync').textContent='保存中';const seq=++x.seq;
     const ok=await v.store();if(x===session&&seq===x.seq)$('sync').textContent=ok?'存档 '+pad(prefs.slot+1)+'　·　已保存':'未能保存';
   }else if(m.event==='monitor')monitor(x,m.choice);
   else if(m.event==='music'){if(Number.isInteger(m.n)&&m.n>=0&&m.n<=5){x.bus=m.n;if(!pendingAir&&!x.inCG)Mixer.bgm(m.n)}}
   else if(m.event==='progress')x.gate.progress(m.n,m.total);
   else if(m.event==='ready'){x.ready=true;x.state=null;x.gate.hide();x.frame.inert=false;shortcutVisibility(x);x.frame.focus()}
   else if(m.event==='edit'&&s.route.fast[id]){s.route.fast[id].choosing=false;v.store()}
   else if(m.event==='transport'){x.inCG=m.visible;if(x.inCG)Mixer.silence();else if(!pendingAir)Mixer.bgm(x.bus||5);shortcutVisibility(x)}
   else if(m.event==='error'){x.gate.fail(m.message)}
   else if(m.event==='leave')leave();
   else if(m.event==='restart')restart(id);
 });
 document.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-action]');if(!b||b.disabled)return;
   sound();
   const [a,k]=b.dataset.action.split(':');
   if(a==='masterMute'){toggleMasterMute();return}
   if(modal.open&&!pendingAir&&!['toggle','legacy','export','import','copy','paste','chooseFile','download','erase','slots','settings','slot'].includes(a))modal.close();
   switch(a){
     case 'dismiss':if(pendingAir)resolveMonitor(false);break;
     case 'cancelAir':resolveMonitor(false);break;
     case 'goLive':resolveMonitor(true);break;
     case 'confirm':actionOnOK?.();break;
     case 'home':replaying=false;replayLog=null;draw('home');break;
     case 'new':enter();break;
     case 'finish':quick();break;
     case 'undoQuick':undoQuick();break;
     case 'gift':if(slot().route.gifts.includes(k)){viewGift=k;draw('souvenir')}break;
     case 'revisit':replaying=false;replayLog=slot().logs[Number(k)];sceneIndex=0;if(replayLog)draw('after');break;
     case 'tuner':draw('tuner');break;
     case 'freq':tune(+k);break;
     case 'sign':advance(false,k);break;
     case 'board':enter(true);break;
     case 'openLetter':showMail(selected);break;
     case 'unfold':if(page==='handover')draw('letter');break;
     case 'accept':if(Route.open(slot(),selected)){v.store();launch(selected)}break;
     case 'continue':launch(slot().last);break;
     case 'select':if(k!==selected&&Route.arrived(slot(),k)){selected=k;draw('board')}break;
     case 'play':launch(selected);break;
     case 'restart':{
       const id=selected;
       confirmBox('从头重玩《'+chapter(id).title+'》','将从本章来访开场重新开始，替换本章当前的调查进度。历次播出稿、磁带、纪念品和其他章节进度都会保留。','从头重玩',()=>restart(id));
       break;
     }
     case 'archive':historyIndex=slot().logs.length-1;draw('archive');break;
     case 'read':historyIndex=Number(k);draw('archive');break;
     case 'tapes':draw('tapes');break;
     case 'listen':launch(k,true);break;
     case 'leave':leave();break;
     case 'settings':settings();break;
     case 'toggle':prefs[k]=!prefs[k];v.prefs();document.documentElement.classList.toggle('reduce',prefs.lowMotion);settings();modal.querySelector('[data-action="toggle:'+k+'"]').focus();break;
     case 'slots':slotsPanel();break;
     case 'slot':prefs.slot=Number(k);v.prefs();selected=slot().last||episodes[0].id;modal.close();draw('home');break;
     case 'erase':confirmBox('清空存档 '+pad(prefs.slot+1),'这会删除本档的全部调查进度、播出稿和磁带收藏。其他两个存档不受影响。','清空本档',()=>setSlot(Ledger.empty()));break;
     case 'import':transfer(false);break;
     case 'chooseFile':$('import').click();break;
     case 'paste':restore($('transfer').value);break;
     case 'export':transfer(true);break;
     case 'copy':copyText();break;
     case 'download':download();break;
     case 'legacy':restore(v.legacy[Number(k)].raw,true);break;
     case 'replay':step=0;replaying=true;replaySign='';draw('intro');break;
     case 'skip':advance(true);break;
     case 'advance':advance();break;
     case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('这里无法使用全屏。'));break;
   }
 });
 document.addEventListener('input',e=>{if(e.target.id==='dial')tune(+e.target.value);if(e.target.id==='volume'){prefs.volume=+e.target.value;$('vol').textContent=prefs.volume+'%';Mixer.refresh();v.prefs()}});
 document.addEventListener('pointerover',ev=>{
   const btn=ev.target.closest('button');if(!btn||btn.disabled||btn.contains(ev.relatedTarget))return;
   if(btn.dataset.row)selectMenu(+btn.dataset.row);sound(true);
 });
 document.addEventListener('focusin',ev=>{if(ev.target.dataset.row)selectMenu(+ev.target.dataset.row)});
 document.addEventListener('keydown',e=>{
   if(MasterMute.open)return;
   if(pendingAir&&e.key==='Enter'&&e.target.id==='dial'){e.preventDefault();if(!$('goLive').disabled)resolveMonitor(true);return}
   if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
   if(session){if(e.key==='F2')leave();return}
   if(e.key==='Escape'&&page!=='home'){e.preventDefault();draw('home');return}
   if(e.key==='Enter'&&!e.target.closest('button')){
     const target=page==='home'?'.menu .hot':['intro','after'].includes(page)?'[data-action="advance"]':page==='handover'?'[data-action="unfold"]':page==='letter'?'[data-action="accept"]':page==='board'?'[data-action="play"],[data-action="openLetter"]':null;
     if(target){e.preventDefault();document.querySelector(target)?.click()}return;
   }
   const delta=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
   if(!delta)return;
   if(page==='home'){
     e.preventDefault();
     const buttons=[...screen.querySelectorAll('.menu button')],i=buttons.findIndex(b=>b.classList.contains('hot'));
     buttons[(i+delta+buttons.length)%buttons.length].focus();sound(true);
   }else if(page==='board'){
     e.preventDefault();const live=episodes.filter(e=>Route.arrived(slot(),e.id)),i=live.findIndex(e=>e.id===selected);
     if(live.length>1){selected=live[(i+delta+live.length)%live.length].id;draw('board');sound(true)}
   }
 });
 addEventListener('savefailure',()=>{$('warning').hidden=false});
 const gate=ReceiverLoad.panel($('stationLoad'),'正在接通录音室',()=>location.reload());
 Promise.all([v.init(),ReceiverLoad.home(gate.progress)]).then(()=>{
   selected=slot().last||episodes[0].id;gate.hide();refresh();
 }).catch(err=>gate.fail(err.message));
})();
