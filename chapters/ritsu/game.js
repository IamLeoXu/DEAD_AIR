(() => {
 'use strict';
 const ID={introScreen:'radioScene',introSkip:'radioSceneSkip',introTag:'radioStoryTag',introTitle:'radioStoryTitle',introBody:'radioStoryBody',introOrder:'radioStoryActions',introCount:'radioStoryCount',introNext:'radioStoryNext',archiveDialog:'recordDialog',confirmCue:'radioScriptConfirm'};
 const D=window.Chapter02Data,E=window.Chapter02Engine,$=id=>document.getElementById(ID[id]||id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let state=E.initial(),saveProblem=false;try{const saved=Station.read();if(E.validate(saved))state=E.resumeStory(saved);}catch{saveProblem=true;}
 Station.prepare(state);
 let claim='',slots=[],debugOpen=false,lifeMode='inquiry',selectedPiece='',profileFeedback={},connectionFeedback={},puzzleMessage='',toastTimer,guideAction=null,viewedRecord=null,sfx;
 const titles={good:'我认定他是个好人',bad:'我认定他是个坏人',objective:'完整客观播报 / 不定好坏',summary:'材料不足 / 只播现有摘要'};
 const places={studio:['STUDIO / 01','录音室'],lines:['ON THE LINE / 02','连线台'],archive:['CHECK DESK / 03','核对台']};
 let ui=null,bridge=null,presentation=null,playingRecord=null;
 const currentRecord=()=>state.archives.find(r=>r.id===state.activeRecord);
 function save(){if(bridge)bridge.sync();try{Station.save(state);}catch{if(!saveProblem){saveProblem=true;toast('浏览器没有保存成功。可以从笔记导出调查记录；当前页面仍可继续。');}}}
 function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4200);}
 function tick(){if(!state.sound)return;try{sfx ||= new (window.AudioContext||window.webkitAudioContext)();if(sfx.state==='suspended')sfx.resume();const osc=sfx.createOscillator(),g=sfx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(620,sfx.currentTime);osc.frequency.exponentialRampToValueAtTime(230,sfx.currentTime+.035);g.gain.setValueAtTime(.018,sfx.currentTime);g.gain.exponentialRampToValueAtTime(.001,sfx.currentTime+.05);osc.connect(g).connect(sfx.destination);osc.start();osc.stop(sfx.currentTime+.055);}catch{}}
 function open(id){if(!$(id).open)$(id).showModal();}
 function close(id){if($(id).open)$(id).close();}
 function afterMutation(){if(state.draft.b==='all'&&!E.profileComplete(state)){state.draft.b='';state.draft.cue=null;}save();render();}
 function setLocation(place){place=place==='lobby'?'lines':place;if(!places[place]||place===state.location)return;state.location=place;save();sceneFlash();render();}
 function sceneFlash(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const node=$('transitionFlash');node.classList.remove('active');void node.offsetWidth;node.classList.add('active');}
 function render(){if(!ui)return;ui.render();if($('builder').open)ui.renderBuilder();}
 function renderRadio(){const r=state.radio||{},label=r.phase==='on-air'?'ON AIR':r.phase==='archived'?'ARCHIVED':state.talk?'REC':'OFF AIR';$('app').dataset.broadcast=label.toLowerCase().replace(' ','-');document.querySelector('.header-actions .off-air').innerHTML='<i></i>'+label;$('rundownButton').disabled=!state.facts.length;$('rundownButton').setAttribute('aria-disabled',String(!state.facts.length));$('rundownEntryHint').hidden=true;$('rundownCount').textContent=(window.Programme?.active(bridge.getState()).length||0)+' TRACKS';$('broadcastStatus').textContent=label;$('broadcastTask').textContent=state.facts.length?'可以继续核实，也可以整理本期':'先核实第一项事实';$('broadcastNote').textContent=E.nextStep(state);$('previewCG').textContent='重播已解锁 CG ↗';$('previewCG').hidden=!state.archives.some(r=>r.kind!=='summary'&&r.aired!==false);if($('rundownDialog').open)ui.renderRundown();}
 function start(){if(state.started){open('helpDialog');$('restartConfirm').hidden=false;return;}state.started=true;state.intro=0;save();$('titleScreen').hidden=true;renderIntro();}
 function resume(){if(!state.started)return;$('titleScreen').hidden=true;if(state.intro<D.intro.length)renderIntro();else{$('introScreen').hidden=true;render();if(state.radio?.phase==='on-air'&&currentRecord())presentation.transmit();else if(state.talk)renderTalk();else if(state.radio?.phase==='archived'&&currentRecord())showEndingRecord();}}
 function renderIntro(){$('radioScene').dataset.kind='guest';$('radioSceneSkip').hidden=false;$('radioSceneSkip').textContent='熟悉操作 / 跳过教学';$('radioStoryNext').onclick=null;if(state.intro>=D.intro.length){finishIntro();return;}$('radioScene').hidden=false;$('app').inert=true;$('titleScreen').inert=true;const row=D.intro[state.intro];$('radioStoryTag').textContent=row.tag;$('radioStoryTitle').textContent=row.title;$('radioStoryBody').innerHTML=row.body.map(t=>'<p>'+esc(t)+'</p>').join('')+(row.lines||[]).map(l=>'<p class="radio-dialogue"><b>'+esc(l.speaker)+'：</b>'+esc(l.text)+'</p>').join('');$('radioStoryActions').innerHTML=row.choice?'<div class="rundown-order">'+[['facts-first','A → B','先听那晚的经过'],['life-first','B → A','先认识这个人']].map(([id,title,text])=>'<button data-intro-order="'+id+'" class="'+(state.draft.order===id?'active':'')+'"><b>'+title+'</b><span>'+text+'</span></button>').join('')+'</div>':'';$('radioStoryCount').textContent=String(state.intro+1).padStart(2,'0')+' / 05';$('radioStoryNext').textContent=state.intro===D.intro.length-1?'进入录音室 →':'继续 →';$('radioStoryArt').innerHTML='<img class="radio-guest" src="assets/character/v110/neutral.png" alt="久世律的来访剪影"><span>STUDIO A / VISITOR WAITING</span>';}
 function finishIntro(){state.intro=D.intro.length;$('introScreen').hidden=true;$('app').inert=false;$('titleScreen').inert=false;afterMutation();toast('先打开八秒的公开片段。原件架上的小亮点表示还没读过。');}
 function read(id){ui.openViewer(id);}
 function talk(lines,effect={},label='INTERVIEW / OFF AIR',note=''){state.talk={lines,index:0,effect,label,note};save();renderTalk();}
 function renderTalk(){const t=state.talk;if(!t)return;const pose=bridge.mood(t);$('conversation').dataset.module=t.effect?.inquiry?'inquiry':t.effect?.life?'portrait':t.effect?.sealed?'ending':'conversation';$('conversation').dataset.result=t.effect?.fact?'supported':'';ui.renderConversation({...t,lines:t.lines.map(l=>({who:l.speaker,text:l.text,portrait:l.portrait})),portrait:pose,module:t.effect?.inquiry?'inquiry':t.effect?.life?'portrait':'conversation',endText:'记录 / 回到工作台 →',choices:t.socialMenu?()=>D.social.filter(x=>state.facts.length>=x.min).map(x=>({text:x.title+(state.social.includes(x.id)?' ✓':''),action:()=>talk(x.lines,{social:x.id},'BETWEEN TAKES / 闲聊')})):null});open('conversation');}
 function finishTalk(){const {effect}=state.talk;state.talk=null;close('conversation');let firstFact=false;
  if(effect.inquiry){state.inquiries=[...new Set([...state.inquiries,effect.inquiry])];E.receive(state,effect.gives||[]);toast('收到：'+(effect.gives||[]).map(id=>D.evidence[id].title).join('、')+'。请打开阅读。');}
  if(effect.fact){firstFact=state.facts.length===0;E.recordFact(state,effect.fact);const current=D.volumes.find(v=>v.id===state.volume);if(current.facts.every(id=>state.facts.includes(id))){const next=D.volumes[D.volumes.indexOf(current)+1];if(next&&E.volumeOpen(state,next.id))state.volume=next.id;}toast('已核实：'+D.facts[effect.fact].title);}
  if(effect.life){state.lifeAsked=[...new Set([...state.lifeAsked,effect.life])];E.receive(state,effect.gives);}
  if(effect.social)state.social=[...new Set([...state.social,effect.social])];
  afterMutation();if(bridge&&(!effect.sealed))bridge.afterTalk(effect);if(effect.sealed){showEndingRecord();return;}
  if(firstFact&&!state.guide.home){showGuide('主页上，还有这些可以用。','<p><b>上方“下一句问什么”</b>推进案件，问完才取得相关原件。</p><p><b>和律谈谈</b>聊录音之外的事；<b>P 人物侧写</b>核对人生经历、拼年代、接关系；<b>N 笔记</b>列出真实缺项。</p><p><b>绿色比较原件</b>用来追问；<b>红色播出单</b>决定本期采用什么。现在都可以用，不必逐个点开。</p><p>推理里有<b>一键推理</b>；后面也能把已核实结论作为来源，组合出更深一层的说法。已推过的会标记 ✓。</p>',()=>{state.guide.home=true;state.guide.depth=true;save();});}
 }
 function nextTalk(){if(!state.talk)return;if(state.talk.index<state.talk.lines.length-1){state.talk.index++;save();renderTalk();}else finishTalk();}
 function showGuide(title,body,callback){$('guideTitle').textContent=title;$('guideBody').innerHTML=body;guideAction=callback;open('guideDialog');}
 function ask(id){const q=D.inquiries.find(q=>q.id===id);if(!q||!E.inquiryOpen(state,q))return;talk(q.lines,{inquiry:id,gives:q.gives},'FOLLOW THE SOURCE / '+places[q.place][1]);}
 function openBuilder(){if(!state.started)return;const f=bridge.getState();if(f.builder.topic!==state.volume)state.builder={topic:state.volume,claim:null,selected:[],source:'evidence'};renderBuilder();open('builder');}
 function sourceTitle(id){return D.evidence[id]?.title||D.facts[id]?.title||id;}
 function builderSources(){const inVolume=new Set(D.facts?Object.values(D.facts).filter(f=>f.volume===state.volume).flatMap(f=>f.recipes.flat()):[]);return [...state.read.filter(id=>!D.evidence[id]?.episode&&inVolume.has(id)),...state.facts.filter(id=>inVolume.has(id))];}
 function renderBuilder(){ui.renderBuilder();}
 function submit(){const b=bridge.getState().builder,result=E.evaluate(state,b.claim,b.selected);state.attempts.push({claim:b.claim,sources:[...b.selected],materials:[...b.selected],kind:result.kind,result:result.kind,note:result.note,fact:result.fact});if(result.kind==='already'){toast('这项推论已经核实，可以继续参与组合。');save();return;}if(result.kind==='incomplete'&&!result.lines){toast(result.note);save();return;}close('builder');talk([...(result.lines||[{speaker:'律',text:result.note}]),...(result.note?[{speaker:'调查笔记',text:result.note}]:[])],result.kind==='supported'?{fact:result.fact}:{},result.kind==='supported'?'VERIFIED / 录下追问':result.kind==='incomplete'?'NOT YET / 补齐来源':'CHECK AGAIN / 重新核对');}
 function openProfile(){window.LifeUI.open();}
 function renderProfile(){window.LifeUI?.refresh();}
 function lifeAsk(id){const ep=D.episodes.find(ep=>ep.id===id);if(!ep||!E.episodeOpen(state,ep))return;talk(ep.lines,state.lifeAsked.includes(id)?{}:{life:id,gives:ep.sources},'BETWEEN PEOPLE / '+ep.title);}
 function renderSocial(){talk([{speaker:'律',text:'先歇一会儿？你想聊什么。'}],{},'BETWEEN TAKES / 和律谈谈');state.talk.socialMenu=true;save();renderTalk();}
 function renderNotebook(){ui.openNotebook();}
 function openRundown(){if(!state.facts.length){toast('先核实一项事实，播出单就会由灰色变为红色。');return;}renderRundown();open('rundownDialog');}
 function renderRundown(){ui.renderRundown();}
 function cue(){if(!state.draft.a.length)return;presentation.openScript();}
 function prepare(){if(state.radio?.phase==='archived'&&currentRecord()){showEndingRecord();return;}bridge.sync();if(state.draft.cue!==E.signature(state)){toast('先 CUE 预听当前编排。');return;}state.ending=null;$('endingResult').hidden=true;$('endingOptions').hidden=false;presentation.prepareEnding();close('rundownDialog');open('ending');}

 function returnMaterials(){close('ending');state.guide.return=true;afterMutation();toast('已返回材料。继续询问、推理或侧写；真正准备结束时，再从红色播出单进入。');}
 function seal(kind){
  const full=E.caseComplete(state)&&E.profileComplete(state);if(!state.guide.return&&!state.guide.skipped&&!full)return;
  try{bridge.sync();const choice=kind==='summary'?'zero':kind,programme=presentation.airScript(choice),record=E.seal(state,kind);
   record.programme=programme.map(p=>({...p}));record.script=programme.map(p=>({speaker:'主持人',text:p.body}));record.aired=false;record.verified=[...state.facts];record.read=[...state.read];record.solved=[...state.episodes];record.allLinks=[...state.connections];record.characterId='ritsu';record.episodes=[...(state.draft.events||[])];record.connections=[...(state.draft.links||[])];
   state.ending=choice;state.radio.airScript=programme;state.radio.transmitIndex=0;state.radio.airedEnding=choice;state.radio.editorialSnapshot=window.Programme.freeze(bridge.getState(),choice,programme);state.radio.phase='on-air';close('ending');save();presentation.transmit();
  }catch(err){toast(err.message);}
 }
 function finishBroadcast(){const record=currentRecord();if(!record)return;record.aired=true;state.radio.phase='archived';state.radio.audienceNote=listener(record);presentation.finishScene();save();render();talk(D.endingReplies[record.kind],{sealed:record.id},'OFF AIR / THE SAME TAPE');}
 function showEndingRecord(){const record=currentRecord();if(!record)return;state.ending=record.kind==='summary'?'zero':record.kind;state.radio.airScript=record.programme||record.script.map((l,i)=>({id:i===0?'ident':i===record.script.length-1?'editorial':'record-'+i,title:'封存节目 / '+(i+1),body:l.text}));state.radio.phase='archived';presentation.prepareEnding();$('endingOptions').hidden=true;$('endingResult').hidden=false;$('verdictAssessment').hidden=true;$('ending').querySelector('.dialog-bar>span').textContent='AFTER HOURS / ARCHIVED BROADCAST';$('ending').querySelector('h2').textContent='这一版，已经播出。';presentation.renderEndingResult();open('ending');}

 function playCG(id){if(state.archives.find(r=>r.id===id)?.kind==='summary')return;document.querySelectorAll('dialog[open]').forEach(node=>node.close());playingRecord=id;$('app').inert=true;document.body.classList.add('watching-cg');const r=state.archives.find(r=>r.id===id);if(!r)return;close('archiveDialog');$('cgScreen').hidden=false;$('cgStatus').textContent='GLASS IN MY TEETH / '+titles[r.kind];$('cgFrame').src='execution/index.html?ending='+encodeURIComponent(r.kind)+'&record='+encodeURIComponent(id);}
 function exitCG(){$('app').inert=false;document.body.classList.remove('watching-cg');$('cgFrame').src='about:blank';$('cgScreen').hidden=true;render();if(playingRecord===state.activeRecord&&currentRecord())showEndingRecord();playingRecord=null;}
 function listener(r){if(r.order==='life-first')return r.kind==='objective'?'“我先听你们讲乐队的事。后来悠喊停，我一下就听出是那个送线的。”':'“听到后半段才想起来，他就是上礼拜那八秒里的人啊。”';return r.kind==='objective'?'“后来一直在想，澄打回来那通电话，要是接起来了呢？”':'“我还记得上礼拜你念的那封信。今天才知道他舅舅也在。”';}
 function renderArchive(){
  const lines=['DEAD AIR / 临界','当前调查记录','',...state.facts.flatMap(id=>[D.facts[id].title,D.facts[id].body,'']),'人物经历：',...D.episodes.filter(e=>state.episodes.includes(e.id)).map(e=>e.age+'岁 / '+e.title),'','仍待核查：',...bridge.pending(),'','已封存的节目：'];
  for(const r of state.archives){lines.push('',new Date(r.created).toLocaleString('zh-CN')+' / '+titles[r.kind],r.order==='life-first'?'B → A':'A → B',r.aired===false?'播出尚未完成':'已播出');for(const part of r.programme||r.script.map((l,i)=>({title:'口播段落 / '+(i+1),body:l.text})))lines.push(part.title,part.body,'');}
  if(state.attempts.length){lines.push('提出过的说法：');for(const a of state.attempts)lines.push(D.claims.find(c=>c.id===a.claim)?.text||a.claim,(a.materials||a.sources||[]).map(sourceTitle).join(' ＋ '),a.note||'','');}
  $('recordText').value=lines.join('\n');$('recordCopyStatus').textContent='可以选中文字保存。';
 }
 async function copyRecord(){try{await navigator.clipboard.writeText($('recordText').value);$('recordCopyStatus').textContent='记录已复制。';}catch{$('recordText').focus();$('recordText').select();$('recordCopyStatus').textContent=document.execCommand('copy')?'记录已复制。':'文字已选中，可按 Ctrl+C 复制。';}}

 function download(text,name){const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function exportCurrent(){download(JSON.stringify({chapter:2,title:D.title,version:D.version,read:state.read,facts:state.facts.map(id=>D.facts[id]),episodes:state.episodes,connections:state.connections,puzzle:state.puzzle,puzzleChecked:state.puzzleChecked,attempts:state.attempts,archives:state.archives},null,2),'DEAD_AIR_CH02_调查记录.json');}
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b||b.disabled)return;tick();
  if(b.id==='radioStoryNext'&&presentation?.busy())return;if(['endingPlay','endingUncut','endingReedit'].includes(b.id))return;
  if(b.id==='returnToMaterials'){returnMaterials();return;}if(b.dataset.close){close(b.dataset.close);return;}if(ev.composedPath().includes($('profileDialog'))&&b.id!=='lifeHintButton')return;if(ev.composedPath().includes($('builder'))&&(b.dataset.claim||b.dataset.select||b.dataset.slot!==undefined||b.dataset.source||b.dataset.topic||b.dataset.infer||b.dataset.material||b.dataset.adoptFact||b.dataset.inspect))return;
  if(b.dataset.location){setLocation(b.dataset.location);return;}if(b.dataset.go){setLocation(b.dataset.go);return;}
  if(b.dataset.volume){state.volume=b.dataset.volume;claim='';slots=[];afterMutation();return;}
  if(b.dataset.inquiry){ask(b.dataset.inquiry);return;}if(b.dataset.read){read(b.dataset.read);return;}
  if(b.dataset.introOrder){state.draft.order=state.radio.order=b.dataset.introOrder;save();renderIntro();return;}
  if(b.dataset.buildVolume){state.volume=b.dataset.buildVolume;claim='';slots=[];afterMutation();return;}
  if(b.dataset.claim){claim=b.dataset.claim;renderBuilder();return;}
  if(b.dataset.select){const id=b.dataset.select;if(slots.includes(id))slots=slots.filter(v=>v!==id);else if(slots.length<3)slots.push(id);else toast('最多三份来源。点已有来源可以取回。');renderBuilder();return;}
  if(b.dataset.peek){const id=b.dataset.peek;if(D.evidence[id])read(id);else showGuide('已核实推论',`<p><b>${esc(D.facts[id].title)}</b></p><p>${esc(D.facts[id].body)}</p>`,null);return;}
  if(b.dataset.slot!==undefined){slots.splice(Number(b.dataset.slot),1);renderBuilder();return;}
  if(b.dataset.recipe!==undefined){const r=E.availableRecipes(state,state.volume)[Number(b.dataset.recipe)];if(r){claim=r.fact;slots=[...r.recipe];renderBuilder();}return;}
  if(b.dataset.lifeMode){lifeMode=b.dataset.lifeMode;renderProfile();return;}if(b.dataset.lifeAsk){lifeAsk(b.dataset.lifeAsk);return;}
  if(b.dataset.lifeAnswer){const[id,a]=b.dataset.lifeAnswer.split(':'),r=E.verifyEpisode(state,id,a);profileFeedback[id]=r.message;afterMutation();if(r.ok)toast('✓ 经历已核对：'+D.episodes.find(e=>e.id===id).title);return;}
  if(b.dataset.piece){selectedPiece=selectedPiece===b.dataset.piece?'':b.dataset.piece;renderProfile();return;}
  if(b.dataset.age){if(selectedPiece){for(const age of Object.keys(state.puzzle))if(state.puzzle[age]===selectedPiece)delete state.puzzle[age];state.puzzle[b.dataset.age]=selectedPiece;selectedPiece='';state.puzzleChecked=false;}else if(state.puzzle[b.dataset.age]){selectedPiece=state.puzzle[b.dataset.age];delete state.puzzle[b.dataset.age];state.puzzleChecked=false;}puzzleMessage='';afterMutation();return;}
  if(b.dataset.connection){const[id,a]=b.dataset.connection.split(':'),r=E.verifyConnection(state,id,a);connectionFeedback[id]=r.message;afterMutation();if(r.ok)toast('✓ 关系已核对');return;}
  if(b.dataset.social){const t=D.social.find(t=>t.id===b.dataset.social);close('socialDialog');talk(t.lines,{social:t.id},'BETWEEN TAKES / 闲聊');return;}
  if(b.dataset.adopt){E.toggleA(state,b.dataset.adopt);afterMutation();return;}
  if(b.dataset.portraitMode){if(E.setB(state,b.dataset.portraitMode))afterMutation();return;}
  if(b.dataset.order){state.draft.order=b.dataset.order;state.draft.cue=null;afterMutation();return;}
  if(b.dataset.ending){seal(b.dataset.ending==='zero'?'summary':b.dataset.ending);return;}
  if(b.dataset.record){renderArchive(b.dataset.record);return;}if(b.dataset.cg){playCG(b.dataset.cg);return;}
  if(b.dataset.exportArchive){const r=state.archives.find(r=>r.id===b.dataset.exportArchive);download(JSON.stringify(r,null,2),'AFTER_HOURS_CH02_'+r.kind+'.json');return;}
  switch(Object.keys(ID).find(k=>ID[k]===b.id)||b.id){
   case 'startButton':start();break;case 'resumeButton':resume();break;case 'introNext':state.intro++;save();renderIntro();break;case 'introSkip':state.guide.skipped=true;finishIntro();break;
   case 'brandHome':if(state.started){save();$('titleScreen').hidden=false;}break;
   case 'audioToggle':state.sound=!state.sound;afterMutation();break;case 'helpButton':open('helpDialog');break;
   case 'conversationNext':nextTalk();break;case 'conversationPrev':if(state.talk?.index){state.talk.index--;save();renderTalk();}break;
   case 'buildButton':openBuilder();break;case 'clearSlots':state.builder.selected=[];renderBuilder();break;case 'debugInference':break;case 'submitArgument':submit();break;
   case 'profileButton':case 'lifeLane':openProfile();break;case 'talkPerson':renderSocial();break;
   case 'checkProfile':puzzleMessage=E.checkPuzzle(state)?'✓ 六段年代已确认。可以翻面，也可以继续连接人物关系。':'年代与来源尚未对应。未核对的经历不能算入完成。';afterMutation();break;
   case 'flipProfile':state.profileSide=state.profileSide==='front'?'back':'front';afterMutation();break;
   case 'notebookButton':renderNotebook();open('notebook');break;case 'exportRecord':exportCurrent();break;
   case 'rundownButton':openRundown();break;case 'adoptAllA':E.setAMode(state,'all');afterMutation();break;case 'rundownRead':cue();break;
   case 'confirmCue':presentation.confirmScript();break;
   case 'rundownArm':prepare();break;case 'returnToMaterials':returnMaterials();break;
   case 'previewCG':{const record=[...state.archives].reverse().find(r=>r.kind!=='summary'&&r.aired!==false);if(record){close('helpDialog');playCG(record.id);}break;}case 'saveRecord':case 'archiveEntry':renderArchive();open('archiveDialog');break;case 'copyRecord':copyRecord();break;case 'exitCG':exitCG();break;
   case 'newDraft':newDraft();break;
   case 'lifeHintButton':case 'nextHint':case 'hintButton':$('hintTitle').textContent='当前取材提示';$('hintText').textContent=b.id==='lifeHintButton'?window.LifeUI.hint()[1].join(' '):E.nextStep(state);open('hintDialog');break;
   case 'guideNext':close('guideDialog');if(guideAction){const cb=guideAction;guideAction=null;cb();}break;
   case 'restartButton':$('restartConfirm').hidden=false;break;case 'cancelRestart':$('restartConfirm').hidden=true;break;
   case 'confirmRestart':{const archives=state.archives;state=E.initial();state.archives=archives;claim='';slots=[];lifeMode='inquiry';for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();$('restartConfirm').hidden=true;save();render();$('titleScreen').hidden=false;break;}
  }
 });
 document.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.ctrlKey||ev.metaKey||/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName))return;
  if(ev.key==='Enter'&&state.talk){ev.preventDefault();nextTalk();return;}
  if(ev.key==='Escape')return;
  if([...document.querySelectorAll('dialog')].some(d=>d.open)||!$('titleScreen').hidden||!$('introScreen').hidden||!$('cgScreen').hidden)return;
  const key=ev.key.toLowerCase(),actions={b:openBuilder,p:openProfile,n:()=>{renderNotebook();open('notebook');},r:openRundown,h:()=>{$('hintTitle').textContent='当前取材提示';$('hintText').textContent=E.nextStep(state);open('hintDialog');},'1':()=>setLocation('studio'),'2':()=>setLocation('lines'),'3':()=>setLocation('archive')};if(actions[key]){ev.preventDefault();actions[key]();}
 });
 $('conversation').addEventListener('cancel',ev=>{ev.preventDefault();toast('请把这段话听完，或用上一句重看；读完才会取得原件。');});
 $('guideDialog').addEventListener('cancel',ev=>{ev.preventDefault();});
 window.addEventListener('message',ev=>{if(ev.source!==$('cgFrame').contentWindow||!(ev.data?.type==='dead-air-ch02-ended'||ev.data?.channel==='dead-air-chapter'&&ev.data.event==='complete'))return;const r=state.archives.find(r=>r.id===(ev.data.record||playingRecord||state.activeRecord));if(r){r.watched=true;save();$('cgStatus').textContent='END OF TAPE / 已完整播放';}});
 window.addEventListener('beforeunload',save);
 bridge=window.createChapterStateAdapter({state:()=>state,esc,switchScene:setLocation,newDraft,save:()=>{try{Station.save(state);}catch{}},render,open,close,notify:toast,sound:tick,builder:renderBuilder,radio:renderRadio,rundown:openRundown,viewer:id=>ui.openViewer(id),talk,submit,debug:()=>debugOpen,script:()=>E.script(state)});
 ui=window.createChapterWorkbench({state:bridge.getState,esc,G:bridge.G,progress:bridge.progress,save,notify:toast,sound:tick,open,close,rundown:openRundown,pending:bridge.pending,signature:()=>E.signature(state),ready:()=>state.radio?.phase==='archived'||!!state.draft.a.length&&state.draft.cue===E.signature(state),newDraft:()=>{bridge.newDraft();state.ending=null;renderRundown();}});
 presentation=window.createChapterRadioPresentation({esc,sound:tick,render,renderRundown,confirmCue(){state.draft.cue=E.signature(state);save();},finishTransmission:finishBroadcast,continueReporting(){if(currentRecord()?.kind==='summary'){bridge.newDraft();state.ending=null;}close('ending');save();render();},playCG(){playCG(state.activeRecord);}});
 function newDraft(){bridge.newDraft();state.ending=null;close('recordDialog');close('ending');afterMutation();openRundown();}
 $('brandHome').onclick=e=>{e.preventDefault();open('helpDialog');};
 window.Chapter02Game={getState:()=>JSON.parse(JSON.stringify(state)),exportRecord:exportCurrent};
 render();if(saveProblem)toast('存档无法读取，已开启新的本期调查。其他章节不受影响。');
})();
