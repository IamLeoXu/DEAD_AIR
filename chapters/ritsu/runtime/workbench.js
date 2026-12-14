/* Reused from CHAPTER01 game.js and radio.js; chapter data and callbacks are injected. */
window.createChapterWorkbench=function(A){
 'use strict';const D=window.InquiryData,$=id=>document.getElementById(id),esc=A.esc,G=A.G;let state=A.state(),flow=null,currentViewer=null;
 const P=window.Programme,allClaims=D.topics.flatMap(t=>t.claims),labels={supported:'SUPPORTED',incomplete:'KEEP LOOKING',overreach:'BEYOND THE RECORD',contradicted:'CHECK YOUR CLAIM'};
 const known=id=>state.collected.includes(id)||state.facts.includes(id),owned=()=>[...state.collected.filter(id=>D.evidence[id]?.lane!=='life'),...state.facts],progress=A.progress,save=A.save,notify=A.notify,sound=A.sound,openDialog=A.open,closeDialog=A.close,openEnding=A.rundown;
 const materialTitle=id=>(D.evidence[id]||D.facts[id])?.title||id;
 const unresolvedQuestions=()=>A.pending();
 const rs=()=>state.radio,archived=()=>state.radio.phase==='archived',fingerprint=A.signature,hasSelected=()=>P.active(state).length>0,ready=A.ready,newDraft=A.newDraft,segmentReady=id=>P.choices(state,id).length>0;
 const segments=()=>P.active(state).map(id=>({id,body:P.body(state,id)}));
  function objectArt(kind,item={}) {
    if(kind==='photo') return '<div class="object-photo"><img src="assets/keys.webp" alt="转发照片中的钥匙"><small>SHARED / 11.17</small></div>';
    if(kind==='keys') return '<img src="assets/keys.webp" alt="旧钥匙">';
    if(kind==='letter') return '<img src="assets/envelope.webp" alt="旧信封">';
    if(kind==='tape') return '<div class="object-tape"><img src="assets/tape-mark.svg" alt=""><span>RITSU / TRANSCRIPT</span></div>';
    if(kind==='video') return '<div class="object-video"><b>'+(item.id==='returnVideo'?'22:15':'22:07')+'</b><small>'+(item.id==='returnVideo'?'RETURN':'ENTRY')+' / 11.16</small></div>';
    if(kind==='folder') return '<div class="object-folder"><span>AH / 002</span><small>RECORD COPY</small></div>';
    const text={ledger:'RETURN',notice:'NOTICE',report:'REPORT'}[kind]||'RECORD';
    return '<div class="object-paper '+esc(kind)+'"><b>'+text+'</b><i></i><i></i><i></i></div>';
  }
  function render() {
    const p=progress(), scene=D.scenes[state.scene], second=p.first || p.second;
    $('app').dataset.scene=state.scene; $('app').dataset.phase=second?'second':'first';
    $('phaseNumber').textContent=second?'02':'01';
    $('phaseEyebrow').textContent=second?'WHAT THEY WERE TOLD':'A DOOR THAT WASN\'T LOCKED';
    $('phaseQuestion').textContent=p.second?'你已经知道了什么？':second?'他们知道的，是什么？':'她把人锁住了吗？';
    $('phaseHint').textContent=p.first&&p.second?'这一小段的事实已能归档。你也可以继续核查其他解释。':second?'能出入，与知道危险，是同一回事吗？':'查看物件，组合材料，向律提出一个有根据的说法。';
    $('roundOne').className=p.first?'done':'current';$('roundTwo').className=p.second?'done':second?'current':'';
    $('sceneCode').textContent=scene.en; $('sceneTitle').textContent=scene.title;
    $('sceneTypeset').innerHTML={studio:'AFTER<br>HOURS.',lobby:'THEY<br>LEFT.',archive:'ON THE<br>RECORD.'}[state.scene];
    $('captionSpeaker').textContent=scene.speaker;
    $('sceneCaption').textContent=state.scene==='studio'&&state.studioQuote?state.studioQuote:scene.caption;
    $('portrait').src=window.ChapterExtension?.portrait(state)||'execution/assets/character/details/held-letter.png';
    $('portrait').alt=D.character.name+'的角色剪影';
    const sceneItems=window.ChapterExtension?.sceneItems(state,scene)||scene.items.filter(item=>D.caseLayers.find(layer=>layer.id===state.caseLayer).materials.includes(item.id));
    $('hotspots').innerHTML=sceneItems.map(item=>'<button class="hotspot '+(known(item.id)?'seen':'')+'" data-evidence="'+item.id+'" style="--x:'+item.x+'%;--y:'+item.y+'%" aria-label="'+esc(item.hint)+'"><span class="hotspot-art '+item.art+'">'+objectArt(item.art,item)+'</span><span class="hotspot-name"><i>'+D.evidence[item.id].code+'</i>'+item.label+'</span><span class="hotspot-hint">'+esc(item.hint)+'</span></button>').join('');
    $('hotspots').querySelectorAll('[data-evidence]').forEach(button=>button.addEventListener('click',()=>openViewer(button.dataset.evidence)));
    document.querySelectorAll('[data-location]').forEach(button=>{const active=button.dataset.location===state.scene;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','location');else button.removeAttribute('aria-current');});
    $('sceneCount').textContent='THIS FILE / '+sceneItems.filter(item=>known(item.id)).length+' / '+sceneItems.length;
    $('noteCount').textContent=state.facts.length+' FACT'+(state.facts.length===1?'':'S');
    $('audioToggle').textContent=state.audio?'SOUND ON':'SOUND OFF';$('audioToggle').setAttribute('aria-pressed',String(state.audio));
    $('resumeButton').hidden=!state.started;
    window.ChapterExtension?.render(state);
    window.Radio?.render();window.InquiryUI?.render();window.Onboarding?.refresh();
  }
  function collect(id) {
    if(D.evidence[id]&&window.InvestigationEngine&&!window.InvestigationEngine.canAccess(state,id))return false;
    if(D.evidence[id]&&!state.collected.includes(id)){state.collected.push(id);window.ChapterExtension?.onCollect(state,id);window.Radio?.onCollect(id);save();render();return true;}return false;
  }
  function documentVisual(item,id) {
    if(item.type==='transcript') return '<div class="clip-visual">'+objectArt('tape')+'<b>'+(item.lane==='life'?'VOICE':id==='snippet'?'00:09':item.clock||'VOICE')+'</b><span>TRANSCRIPT / TEXT COPY</span></div>';
    if(item.image) return '<img src="'+item.image+'" alt="'+esc(item.title)+'">'+(item.type==='video'?'<span class="timecode">'+esc(item.timecode||'RECORD COPY')+'</span>':'')+'<span class="visual-caption">'+esc(item.label)+'<br>AFTER HOURS / RECORD COPY</span>';
    return '<div class="document-art"><span class="doc-art-label">AFTER HOURS / 002</span><strong>'+esc(({ledger:'RETURN<br>LOG.',notice:'PLEASE<br>WAIT.',report:'STOP<br>USE.',receipt:'SIGNED<br>COPY.'})[item.type]||'ON THE<br>RECORD.').replace(/&lt;br&gt;/g,'<br>')+'</strong><div class="doc-art-line"></div><div class="doc-art-line"></div><div class="doc-art-line"></div><span class="doc-art-stamp">'+(item.type==='receipt'?'11.13 / 18:20':item.type==='ledger'?'RETURNED':item.type==='notice'?'11.14':'FILE COPY')+'</span></div>';
  }
  function openViewer(id) {
    if(!D.evidence[id]&&!D.facts[id]) return;
    if(window.InvestigationEngine&&!window.InvestigationEngine.canAccess(state,id)){notify('还没取得这份材料，先沿当前问题继续询问。');return;}
    if(D.evidence[id]?.lane==='life'&&!state.portraitRead.includes(id)){state.portraitRead.push(id);save();}
    const newly=collect(id), fact=D.facts[id];
    currentViewer=id;
    const item=fact?{...fact,code:'F',label:fact.label,type:'report',source:'你的调查笔记 / 已核实推论',lead:fact.title,paragraphs:[fact.body],note:'这是一项由已有材料核实的推论。它可以继续参与组合，但不是新增的外部证物。'}:D.evidence[id];
    let content='<div class="exhibit-visual '+item.type+'"><span class="exhibit-number">'+item.code+'</span>'+documentVisual(item,id)+'</div><article class="exhibit-copy"><span class="eyebrow">'+esc(item.label)+'</span><h2>'+esc(item.title)+'</h2><p class="exhibit-source">'+esc(item.source)+'</p><p class="exhibit-lead">'+esc(item.lead)+'</p>';
    if(item.transcript) content+='<div class="transcript-lines">'+item.transcript.map(([who,text])=>'<div class="transcript-line"><span>'+esc(who)+'</span><p>'+esc(text)+'</p></div>').join('')+'</div>';
    content+=(item.paragraphs||[]).map(text=>'<p>'+esc(text)+'</p>').join('');
    if(item.rows) content+='<table class="record-table"><tbody>'+item.rows.map(([key,value])=>'<tr><th scope="row">'+esc(key)+'</th><td>'+esc(value)+'</td></tr>').join('')+'</tbody></table>';
    if(item.note) content+='<div class="exhibit-note">'+esc(item.note)+'</div>';
    if(item.followUps?.length)content+='<nav class="source-attachments" aria-label="随附材料"><span>FILE ATTACHMENTS / 随附材料</span>'+item.followUps.map(link=>'<button data-follow-up="'+link.id+'">'+esc(link.label)+' <b>↗</b></button>').join('')+'</nav>';
    if(fact&&fact.proof!==false){const proof=window.Programme.proof(state,id);content+='<section class="proof-chain"><b>推论依据与用途</b><p>'+esc(D.inferenceRoles[id]||'可进入本期论证')+'</p>'+proof.map(key=>'<button data-proof-source="'+key+'">'+esc(materialTitle(key))+' ↗</button>').join('')+'<button id="proofToPGM" class="proof-use">采用这条推论到 PGM ＋</button></section>';}
    content+='</article>';
    $('viewerContent').innerHTML=content;$('viewerContent').scrollTop=0;
    $('viewerContent').querySelectorAll('[data-follow-up]').forEach(button=>button.onclick=()=>openViewer(button.dataset.followUp));
    $('viewerContent').querySelectorAll('[data-proof-source]').forEach(button=>button.onclick=()=>openViewer(button.dataset.proofSource));if($('proofToPGM'))$('proofToPGM').onclick=()=>window.Radio.useFact(id);
    $('viewerLabel').textContent=(fact?'INFERENCE':item.lane==='life'?'LIFE SOURCE':'EVIDENCE')+' / '+item.code+' / '+item.label;
    $('viewerSaved').innerHTML='<i></i>'+(fact?'VERIFIED / YOUR INFERENCE':item.lane==='life'?'SAVED TO THE LIFE FILE':newly?'ADDED TO CASE FILE':'IN YOUR CASE FILE');
    $('companionButton').hidden=!item.companion;
    if(item.companion){$('companionButton').textContent=id==='report'?'TURN PAGE / 签收附页 ↗':'BACK TO REPORT ↗';$('companionButton').onclick=()=>{sound('paper');openViewer(item.companion);};}
    if($('builder').open) renderBuilder();
    openDialog('viewer');sound('paper');window.Onboarding?.event('viewer-open',{id});
  }
  function renderBuilder() {
    const b=state.builder;
    const topic=D.topics.find(t=>t.id===b.topic)||D.topics[0],layer=D.caseLayers.find(item=>item.id===topic.id);
    b.source=['facts','mixed'].includes(b.source)?b.source:'evidence';
    const inLayer=id=>layer.materials.includes(id)||layer.facts.includes(id);
    b.selected=b.selected.filter(id=>known(id)&&inLayer(id)).slice(0,3);
    const materials=owned().filter(id=>inLayer(id)&&(b.source==='mixed'?true:b.source==='facts'?!!D.facts[id]:!!D.evidence[id]));
    $('materialCount').textContent=String(materials.length).padStart(2,'0');
    $('materialTabs').innerHTML=[['evidence','原始材料'],['facts','已核实推论'],['mixed','全部材料']].map(([id,label])=>'<button data-source="'+id+'" aria-pressed="'+(b.source===id)+'" class="'+(b.source===id?'active':'')+'">'+label+' <small>'+owned().filter(key=>inLayer(key)&&(id==='mixed'?true:id==='facts'?!!D.facts[key]:!!D.evidence[key])).length+'</small></button>').join('');
    $('materialTabs').querySelectorAll('[data-source]').forEach(button=>button.onclick=()=>{b.source=button.dataset.source;renderBuilder();});
    $('poolScope').textContent='FILE '+String.fromCharCode(65+D.caseLayers.indexOf(layer))+' / '+layer.title+' · 仅显示本卷';
    $('evidencePool').innerHTML=materials.length?materials.map(id=>{
      const item=D.evidence[id]||D.facts[id],inference=!!D.facts[id],selected=b.selected.includes(id);
      return '<div class="material-card '+(inference?'inference ':'')+(selected?'selected':'')+'" draggable="true" data-material="'+id+'"><button class="material-select" data-select="'+id+'" aria-pressed="'+selected+'" aria-label="'+(selected?'移除：':'放入：')+esc(item.title)+'"><span>'+(inference?'VERIFIED INFERENCE':'EVIDENCE / '+item.code)+'</span><strong>'+esc(item.short||item.title)+'</strong><small>'+esc(item.label)+'</small></button><button class="material-inspect" data-inspect="'+id+'" aria-label="重看：'+esc(item.title)+'">↗</button>'+(inference?'<div class="material-pgm"><span>'+esc(D.inferenceRoles[id]||'可进入本期论证')+'</span><button data-adopt-fact="'+id+'" type="button">采用到 PGM ＋</button></div>':'')+'</div>';
    }).join(''):'<p class="pool-empty">'+(b.source==='facts'?'本卷尚无已核实推论。<br>先使用原始材料。':'本卷还没有收集材料。<br>回到场景，查看这一层的物件。')+'</p>';
    $('evidencePool').querySelectorAll('[data-select]').forEach(button=>button.onclick=()=>selectMaterial(button.dataset.select));
    $('evidencePool').querySelectorAll('[data-adopt-fact]').forEach(button=>button.onclick=()=>window.Radio.useFact(button.dataset.adoptFact));
    $('evidencePool').querySelectorAll('[data-inspect]').forEach(button=>button.onclick=()=>openViewer(button.dataset.inspect));
    $('evidencePool').querySelectorAll('[data-material]').forEach(card=>card.ondragstart=event=>{event.dataTransfer.setData('text/plain',card.dataset.material);event.dataTransfer.effectAllowed='copy';});
    $('topicTabs').innerHTML=D.topics.map(topic=>'<button role="tab" aria-selected="'+(topic.id===b.topic)+'" class="'+(topic.id===b.topic?'active':'')+'" data-topic="'+topic.id+'" '+(window.ChapterExtension&&!window.ChapterExtension.layerUnlocked(state,topic.id)?'disabled':'')+'><span>'+topic.en+'</span>'+topic.title+'</button>').join('');
    $('topicTabs').querySelectorAll('[data-topic]').forEach(button=>button.onclick=()=>{b.topic=state.caseLayer=button.dataset.topic;b.claim=null;b.selected=[];b.source='evidence';save();render();renderBuilder();});
    if($('builderQuestion'))$('builderQuestion').textContent=topic.question;
    $('claimOptions').innerHTML=(window.InvestigationEngine?window.InvestigationEngine.visibleClaims(state,topic.id):topic.claims).map(claim=>{
      const done=state.facts.includes(claim.id),tried=!done&&state.attempts.some(attempt=>attempt.claim===claim.id);
      return '<button class="claim-option '+(claim.id===b.claim?'selected ':'')+(done?'verified':tried?'tried':'')+'" data-claim="'+claim.id+'" data-verified="'+done+'" aria-pressed="'+(claim.id===b.claim)+'">'+(done?'<span class="claim-progress verified-label">✓ 已核实 · 可复用</span>':tried?'<span class="claim-progress tried-label">已尝试 · 尚未成立</span>':'')+'<span>'+esc(claim.text)+'</span></button>';
    }).join('');
    if(!$('claimOptions').children.length)$('claimOptions').innerHTML='<p class="empty-note">先沿采访中的问题取得材料，这里才有可核对的说法。</p>';
    $('claimOptions').querySelectorAll('[data-claim]').forEach(button=>button.onclick=()=>{b.claim=button.dataset.claim;if((D.inferenceRecipes[b.claim]||[]).some(recipe=>recipe.some(id=>D.facts[id])))b.source='mixed';renderBuilder();});
    const recipes=D.inferenceRecipes[b.claim]||[],deep=recipes.some(recipe=>recipe.some(id=>D.facts[id]));
    $('claimRole').classList.toggle('deep',deep);$('claimRole').textContent=deep?'深层推论：选择下面任意一组。带 ✓ 的来源已经核实；推论和原件可一起使用。':b.claim?(state.facts.includes(b.claim)?'这项推论已经核实，可再次组合或选入播出单。':D.inferenceRoles[b.claim]||'选取能支持这句话的材料。'):'';
    $('claimRecipes').hidden=!deep;$('claimRecipes').innerHTML=deep?recipes.map(recipe=>'<p>'+recipe.map(id=>'<span class="'+(known(id)?'known':'missing')+'">'+(known(id)?'✓ ':'○ ')+esc(materialTitle(id))+'</span>').join(' ＋ ')+'</p>').join(''):'';
    $('evidenceSlots').innerHTML=[0,1,2].map(index=>{const id=b.selected[index];return '<button class="evidence-slot '+(id?'filled':'empty')+'" data-slot="'+index+'" aria-label="'+(id?'移除：'+esc(materialTitle(id)):'第 '+(index+1)+' 个证据位')+'">'+(id?'<span>'+String(index+1).padStart(2,'0')+' / '+(D.facts[id]?'INFERENCE':'EVIDENCE')+'</span><strong>'+esc(materialTitle(id))+'</strong>':'<span>来源位 '+(index+1)+' / 可留空</span>')+'</button>';}).join('');
    $('evidenceSlots').querySelectorAll('[data-slot]').forEach(slot=>{
      slot.onclick=()=>{const i=Number(slot.dataset.slot);if(b.selected[i]){b.selected.splice(i,1);renderBuilder();}else notify('从左侧选一份材料，或将它拖进来。');};
      slot.ondragover=event=>{event.preventDefault();slot.classList.add('drop-target');};
      slot.ondragleave=()=>slot.classList.remove('drop-target');
      slot.ondrop=event=>{event.preventDefault();slot.classList.remove('drop-target');const id=event.dataTransfer.getData('text/plain');if(!known(id))return;const oldIndex=b.selected.indexOf(id),i=Number(slot.dataset.slot);if(oldIndex>=0)b.selected.splice(oldIndex,1);if(i<b.selected.length)b.selected[i]=id;else if(b.selected.length<3)b.selected.push(id);renderBuilder();};
    });
    $('submitArgument').disabled=!b.claim||!b.selected.length;
    const chosen=topic.claims.find(c=>c.id===b.claim);
    $('submitHint').textContent=!chosen?'先选择一个明确、可以核实的说法。':(chosen.check||'放入能支持这句话的材料。')+' 已选 '+b.selected.length+' 份。';
    window.Radio?.decorateBuilder();window.InferenceAssistant?.render();window.Onboarding?.refresh();
  }
  function selectMaterial(id) {
    if(!known(id)) return;
    const selected=state.builder.selected,index=selected.indexOf(id);
    if(index>=0) selected.splice(index,1);else if(selected.length<3) selected.push(id);else {notify('一次最多三份材料，先取下一份。');return;}
    sound('paper');renderBuilder();
  }
  function renderConversation() {
    if(!flow) return;
    const line=flow.lines[flow.index];$('conversationLabel').textContent=flow.label||'INTERVIEW / OFF AIR';$('conversationSpeaker').textContent=line.who;$('conversationText').textContent=line.text;
    window.InquiryUI?.speaker(line,flow);
    $('conversationPortrait').src=window.ChapterExtension?.portrait(state,{...flow,portrait:line.portrait||flow.portrait})||'execution/assets/character/details/calm-empty-hands.png';
    $('conversationPortrait').dataset.framing=D.character.framing==='waist'?'waist':'';
    const tape=line.visual==='tape',remote=['contact1','contact2','contact3'].includes($('conversation').dataset.speaker);$('conversation').classList.toggle('is-tape',tape);$('conversation').classList.toggle('is-signal',remote&&!tape);
    $('conversationTape').hidden=!tape;$('conversationPortrait').hidden=tape||remote;$('conversationSignal').hidden=tape||!remote;
    if(tape&&!$('conversationTape').firstElementChild)new window.CharacterCassette($('conversationTape'),'handoff',{decal:'assets/tape-mark.svg'}).update(.35);
    $('conversationCounter').textContent=String(flow.index+1).padStart(2,'0')+' / '+String(flow.lines.length).padStart(2,'0');
    $('conversationPrev').disabled=flow.index===0&&!flow.parent;
    $('conversationChoices').innerHTML='';$('conversationNext').hidden=false;
    const atEnd=flow.index===flow.lines.length-1,choices=atEnd&&flow.choices?flow.choices():null;
    if(choices&&choices.length){$('conversationNext').hidden=true;choices.forEach(choice=>{const button=document.createElement('button');button.textContent=choice.text;button.onclick=()=>{const previous=flow;choice.action();if(flow&&flow!==previous&&!flow.parent&&!flow.review){flow.parent=previous;renderConversation();}};$('conversationChoices').append(button);});}
    $('conversationNext').textContent=atEnd?(flow.endText||'返回调查 →'):'下一页 →';window.Onboarding?.refresh();
  }
  function openNotebook() {
    const p=progress();let html='<div class="notebook-body">';
    if(!state.facts.length)html+='<p class="empty-note">还没有核实一项完整说法。<br>场景里的材料已经可以打开，记录台在右下角。</p>';
    html+=D.caseLayers.map(layer=>{const ids=state.facts.filter(id=>layer.facts.includes(id));return '<details class="case-note-group" '+(state.caseLayer===layer.id?'open':'')+'><summary>'+layer.number+' / '+layer.title+' <span>'+ids.length+' 项已核实</span></summary>'+ids.map(id=>{const fact=D.facts[id],attempt=state.attempts.find(a=>a.fact===id&&a.result==='supported');return '<article class="fact-note"><span>'+fact.label+'</span><h3>'+esc(fact.title)+'</h3><p>'+esc(fact.body)+'</p>'+(attempt?'<small>依据：'+attempt.materials.filter(id=>D.evidence[id]||D.facts[id]).map(id=>esc(materialTitle(id))).join(' ＋ ')+'</small>':'')+'</article>';}).join('')+'</details>';}).join('');
    html+='<div class="life-note-summary"><b>HIS LIFE / 人物侧写</b><p>已重建 '+state.lifeSolved.length+' 段完整经历、'+state.lifeFacets.length+' 块片段，核对 '+state.lifeLinks.length+' 条关系。关系理解不直接替代案件原件。</p><button id="notebookLife" class="secondary-button">打开人物侧写与拼图 ↗</button></div>';
    const pending=unresolvedQuestions();html+='<details class="unresolved"><summary>STILL OPEN / 尚待核查 · '+pending.length+'</summary>'+(pending.length?pending.map(text=>'<p>'+esc(text)+'</p>').join(''):'<p class="all-checked">当前已出现的问题均已核实。可以继续整理本期播出的材料。</p>')+'</details>';
    if(p.ready)html+='<button class="finish-case" id="finishCase">MAKE YOUR JUDGMENT <small>进入最后评价 →</small></button>';
    if(state.attempts.length){html+='<h3 class="attempts-title">YOUR QUESTIONS / 最近的质询</h3>'+state.attempts.slice(-6).reverse().map(attempt=>{const claim=allClaims.find(c=>c.id===attempt.claim);return '<article class="attempt-note"><span>'+esc((labels[attempt.result]||'RECORDED').split(' / ')[0])+'</span><p>'+esc(claim.text)+'</p><p>'+esc(attempt.note||'')+'</p></article>';}).join('');}
    html+='</div>';$('notebookContent').innerHTML=html;if($('finishCase')){$('finishCase').textContent='PREPARE THE BROADCAST / 整理本期播出单 →';$('finishCase').onclick=()=>{closeDialog('notebook');openEnding();};}$('notebookLife').onclick=()=>{closeDialog('notebook');window.LifeUI.open();};openDialog('notebook');
  }
  function cutPicker(segment,library,keep,locked,expanded){
    if(!library.length)return '';
    const row=item=>'<div class="cut-row '+(!item.eligible?'needs-portrait':'')+'"><label><input type="checkbox" data-pgm-cut="'+item.key+'" data-pgm-track="'+segment.id+'" '+(keep.includes(item.key)?'checked ':'')+(locked||!item.eligible?'disabled':'')+'><span><b>'+esc(item.title)+'</b><small>'+esc(item.role)+(item.sources.length?' · 依据：'+esc(item.sources.map(P.title).join(' ＋ ')):'')+'</small></span></label></div>';
    let content;
    if(segment.id==='life'){
      const links=library.filter(item=>item.kind==='link'),events=library.filter(item=>item.kind==='event');
      content='<p class="life-task-split"><b>这里选播哪一种人物解读。</b><br>拼图确认过的经历可以反复选用。勾选一条解读，相关两段一起成为依据。</p>'+links.map(item=>'<div class="cut-row relation-cut '+(!item.eligible?'needs-portrait':'')+'"><label><input type="checkbox" data-pgm-cut="'+item.key+'" data-pgm-track="life" '+(keep.includes(item.key)?'checked ':'')+(locked||!item.eligible?'disabled':'')+'><span><b>'+esc(item.title.replace('人物推断 / ',''))+'</b><small>'+esc(item.body)+'</small></span></label><div class="chain-evidence">'+item.pair.map(id=>'<span>↳ '+esc(library.find(e=>e.key==='event:'+id)?.title||id)+'</span>').join('')+'</div>'+(item.eligible?'<button class="text-button" data-use-chain="'+item.id+'" '+(locked?'disabled':'')+'>本期采用这条侧写 →</button>':'<small>在人物拼图放好这两段，确认年代。</small>')+'</div>').join('')+(!links.length?'<p class="empty-note">尚未核实人物关系。可以继续人物取材与拼图，也可以只播已有片段。</p>':'')+'<details class="cut-fragments"><summary>按经历选择本期内容 ↓</summary><p class="life-task-split">勾选经历后，已经核实的相关关系会随两段依据一起采用。取消某段经历，也会取下依赖它的关系；调查记录始终保留。</p>'+events.map(row).join('')+'</details>';
    }else content=library.map(row).join('');
    return '<details class="cut-library" data-cut-picker="'+segment.id+'" '+(expanded?'open':'')+'><summary>素材库 · '+(segment.id==='life'?'人物解读与散段摘要':library.length+' 条已核实推论')+' · 已选 '+keep.length+' 项 <span>展开更换 ↓</span></summary><div class="cut-library-items">'+content+'</div>'+(!locked&&library.some(item=>!item.eligible)?'<button class="secondary-button" data-confirm-portrait>人物拼图 / 确认相应片段 →</button>':'')+'</details>';
  }
  function renderRundown(){
    const fragmentsOpen=!!document.querySelector('.cut-fragments[open]');
    const s=state,r=rs(),locked=archived(),source=locked?(r.editorialSnapshot||s):s,openTracks=new Set([...document.querySelectorAll('[data-cut-picker][open]')].map(el=>el.dataset.cutPicker)),scroll=$('rundownDialog').querySelector('.rundown-scroll'),scrollTop=scroll.scrollTop;
    $('rundownSegments').innerHTML=D.radioSegments.map(segment=>{
      const recorded=locked?r.airScript?.find(part=>part.id===segment.id):null,library=P.library(source,segment.id),eligible=library.filter(item=>item.eligible),keep=P.keys(source,segment.id),available=locked?!!recorded:eligible.length>0,queued=locked?!!recorded:r.queued.includes(segment.id);
      const picker=cutPicker(segment,library,keep,locked,openTracks.has(segment.id));
      const text=locked?(recorded?.body||'本期未采用此轨。原件仍在台内。'):keep.length?P.body(s,segment.id):available?'展开素材库，选择已经得到的推论或人物片段。更换只需重新 CUE，不必重推或重访。':segment.need;
      return '<article class="rundown-card '+(available?'available':'waiting')+(queued?' queued':'')+'"><span class="rundown-code">'+segment.code+'</span><div class="rundown-card-copy"><h3>'+esc(segment.title)+'</h3><p>'+esc(text)+'</p><small>'+(queued?(keep.length?'PGM / 采用 '+keep.length+' 条':'PGM / 尚未选择内容'):available?'LIBRARY / 可反复取用':'SOURCE / 继续调查或确认侧写')+'</small>'+picker+'</div><button data-queue="'+segment.id+'" '+(locked?'disabled':'')+'>'+(queued?'断开本轨':available?'接入 PGM ＋':'去取材 ↗')+'</button></article>';
    }).join('');
    const fragments=document.querySelector('.cut-fragments');if(fragments)fragments.open=fragmentsOpen;
    $('rundownSegments').querySelectorAll('[data-queue]').forEach(button=>button.onclick=()=>{
      const id=button.dataset.queue;if(!segmentReady(id)){G.closeDialog('rundownDialog');if(id==='life')window.LifeUI.open('portrait');else window.ChapterExtension.setLayer(({rumor:'A',warning:'B',rescue:'C'})[id]);return;}
      if(!P.connect(s,id)){G.notify('先在本轨素材库中勾选要采用的内容。');return;}G.save();G.sound('click');render();
    });
    $('rundownSegments').querySelectorAll('[data-pgm-cut]').forEach(input=>input.onchange=()=>{P.toggle(s,input.dataset.pgmTrack,input.dataset.pgmCut,input.checked);if(input.checked&&!r.queued.includes(input.dataset.pgmTrack))r.queued.push(input.dataset.pgmTrack);if(!P.keys(s,input.dataset.pgmTrack).length)r.queued=r.queued.filter(id=>id!==input.dataset.pgmTrack);G.save();renderRundown();});
    $('rundownSegments').querySelectorAll('[data-use-chain]').forEach(button=>button.onclick=()=>{if(P.useRelation(s,button.dataset.useChain)){G.save();G.sound('paper');renderRundown();}});
    $('rundownSegments').querySelectorAll('[data-confirm-portrait]').forEach(button=>button.onclick=()=>{G.closeDialog('rundownDialog');window.LifeUI.open('portrait');});
    const orderedSource=P.active(source),hasBoth=orderedSource.includes('life')&&orderedSource.some(id=>id!=='life');const orderNote=document.querySelector('.rundown-order-note');if(orderNote)orderNote.textContent=hasBoth?'先后会改变开场、衔接和留言的切入点，综合判断仍使用同一批材料。':'采用案件和人物两类内容后，可以选择先事后人或先人后事。';
    $('rundownOrder').querySelectorAll('[data-radio-order]').forEach(button=>{button.classList.toggle('active',button.dataset.radioOrder===r.order);button.disabled=locked||!hasBoth;button.onclick=()=>{r.order=button.dataset.radioOrder;r.previewed='';G.save();renderRundown();};});
    document.querySelectorAll('[name="scope"]').forEach(input=>{input.checked=input.value===r.scope;input.disabled=locked;input.onchange=()=>{r.scope=input.value;r.previewed='';G.save();renderRundown();};});
    const pieces=P.selected(source,'life').filter(item=>item.kind==='event'&&(source.lifeSolved||[]).includes(item.id));
    if(pieces.length&&!pieces.some(item=>item.id===r.lifeQuote))r.lifeQuote=pieces[0].id;
    $('rundownRead').disabled=locked?!r.airScript?.length:!hasSelected();$('rundownArm').disabled=!ready();$('rundownArm').textContent=locked?'回到本期结尾 →':'检查材料与结论 / 还未播出 ↗';
    $('rundownNewDraft').hidden=!locked;$('rundownNewDraft').onclick=newDraft;
    $('rundownReadyNote').textContent=locked?'这一版已封存。可以用同一素材库另编一版；之前的记录和磁带解锁会保留。':!hasSelected()?'选择已有素材，再接入至少一轨。推论、补访和人物关系都会保留，不需要重做。':r.previewed!==fingerprint()?'本期采用 '+segments().length+' 轨。更换内容后重新 CUE 核对；不需要重录已核实的内容。':'CUE 已确认。本次定性只使用本期真正选入的推论与人物链。';
    renderPortraitReading(source,locked);$('rundownCount').textContent=segments().length+' TRACKS';scroll.scrollTop=scrollTop;window.Onboarding?.refresh();
  }
  function renderPortraitReading(source,locked){
    let node=$('portraitJudgment');if(!node){node=document.createElement('section');node.id='portraitJudgment';node.className='portrait-reading';$('rundownSegments').after(node);}
    if(locked){
      const modes=new Set(P.usedEvents(source).map(id=>P.reading(source,id)));
      const summary=!modes.size?'本期未采用人物侧写。':source.portraitPresentation==='both'||modes.size===1&&modes.has('both')?'本期人物侧写已保留正反两面。':modes.size>1?'本期按封存时的读法播出，具体内容保留在原稿中。':'本期人物侧写采用'+(modes.has('back')?'整体反面':'整体正面')+'。';
      node.innerHTML='<h3>B / 本期人物侧写</h3><p class="archived-portrait-reading">'+summary+'</p>';return;
    }
    const selection=P.allAdopted(source)?'all':P.portraitSide(source),canAdopt=P.fullPortraitReady(source)&&P.tracks.some(track=>P.choices(source,track).length);
    node.innerHTML='<h3>B / 整体人物侧写</h3><p>选择本期采用的整体读法。A 轨中实际选用的案件材料仍会一起形成播出依据。</p><div class="global-portrait-choice" role="group" aria-label="本期整体呈现方式">'+[['front','整体正面'],['back','整体反面']].map(([value,text])=>'<button type="button" data-portrait-reading="'+value+'" class="'+(selection===value?'active':'')+'" aria-pressed="'+(selection===value)+'">'+text+'</button>').join('')+'<button id="adoptCompleteProgramme" type="button" class="adopt-all-option '+(selection==='all'?'active':'')+'" aria-pressed="'+(selection==='all')+'" '+(!canAdopt?'disabled':'')+'>采用全部已核实材料<small>选入全部可用材料，人物侧写两面都说</small></button></div><p class="complete-adoption-note">'+(P.fullPortraitReady(source)?'人物侧写已完整。完成案件调查并完整选入后，可选择完整客观播报。':'先完成六段经历的核对、确认六块拼图年代，连齐三条人物关系。当前可继续手动选择已知材料。')+'</p>';
    node.querySelectorAll('[data-portrait-reading]').forEach(button=>button.onclick=()=>{P.setPortraitSide(state,button.dataset.portraitReading);G.save();renderRundown();});
    $('adoptCompleteProgramme').onclick=()=>{if(!P.adoptComplete(state))return;G.save();renderRundown();G.notify('已选择采用全部已核实材料，人物侧写保留两面。');};
  }
 return {render(){state=A.state();render();},openViewer(id){state=A.state();openViewer(id);},renderBuilder(){state=A.state();renderBuilder();},renderConversation(next){state=A.state();flow=next;renderConversation();},openNotebook(){state=A.state();openNotebook();},renderRundown(){state=A.state();renderRundown();}};
};
