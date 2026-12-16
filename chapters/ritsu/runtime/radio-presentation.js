/* Actual Chapter01 radio.js/chapter.js functions with chapter data and lifecycle callbacks. */
window.createChapterRadioPresentation=function(A){
 'use strict';const G=window.ChapterGame,D=window.InquiryData,P=window.Programme,$=id=>document.getElementById(id),state=G.getState,rs=()=>state().radio,esc=A.esc;
 let sceneMode='intro',previewMode='rundown',previewStamp='';
 const archived=()=>rs().phase==='archived',sound=A.sound,finishTransmission=A.finishTransmission,continueReporting=A.continueReporting,launchCG=()=>A.playCG();
  function segmentFacts(id){return P.selected(state(),id).filter(item=>item.kind==='fact').map(item=>item.id);}
  function segmentReady(id){return P.choices(state(),id).length>0;}
  function segmentText(id,choice){const s=state();if(id==='life')return choice==='objective'?P.bodyBoth(s):P.body(s,id);return P.selected(s,id).map(item=>D.broadcastFacts?.[item.id]||item.body).join(' ');}
  function ordered(){return rs().order==='life-first'?['life','rumor','warning','rescue']:['rumor','warning','rescue','life'];}
  function segments(choice){
    const ids=ordered().filter(id=>P.active(state()).includes(id)),hasLife=ids.includes('life'),hasCase=ids.some(id=>id!=='life');
    return ids.map((id,index)=>{let body=segmentText(id,choice);
      const presentation=D.broadcastPresentation||{},lead=presentation.lead?.[id]||'';
      if(lead)body=lead+' '+body;
      if(hasLife&&hasCase){
        if(rs().order==='life-first'&&id!=='life'&&ids.slice(0,index).every(key=>key==='life'))body="现在，我们回到他们去交赎金的那一晚。"+body;
        else if(rs().order!=='life-first'&&id==='life')body="换带子的时候，我们也聊了些别的。"+body;
      }
      return {id,title:D.radioSegments.find(item=>item.id===id).title,body};
    });
  }
  function makeIdent(){
    const presentation=D.broadcastPresentation||{},ids=P.active(state()),both=ids.includes('life')&&ids.some(id=>id!=='life');
    const opening=both?(presentation.orderOpening?.[rs().order]||''):"接下来是今晚录下的一段。";
    return {id:'ident',title:'01:00 / AFTER HOURS',body:[presentation.welcome,presentation.context,opening].filter(Boolean).join(' ')};
  }
  function fingerprint(){return JSON.stringify([rs().scope,rs().order,rs().lifeQuote,rs().queued,P.allCuts(state()),P.portraitSide(state()),segments(),window.InquiryEngine.verdictStatus(state()).objective.ready?P.bodyBoth(state()):'']);}
  function hasSelected(){return segments().length>0;}
  function showScene(kind){sceneMode=kind;$('radioScene').hidden=false;$('app').inert=true;$('titleScreen').inert=true;document.body.classList.add('radio-scene-open');}
  function hideScene(){ $('radioScene').hidden=true;$('app').inert=false;$('titleScreen').inert=false;document.body.classList.remove('radio-scene-open'); }
  function openScript(){
    previewMode='rundown';previewStamp=fingerprint();const locked=archived(),items=locked&&rs().airScript?.length?rs().airScript:[makeIdent(),...segments()],presentation=D.broadcastPresentation||{};
    $('radioScriptBody').innerHTML=items.map((item,i)=>'<article>'+(item.title?'<span>'+String(i+1).padStart(2,'0')+' / '+esc(item.title)+'</span>':'')+'<p>'+esc(item.body)+'</p></article>').join('')+(!locked?'<article><span>节目收束</span><p>'+esc(presentation.closing||'')+'</p></article><p class="radio-script-last">最后一句尚未选择。检查页可以返回继续核实，也可选择定性或完整客观播报。</p>':'')+(!locked&&window.InquiryEngine.verdictStatus(state()).objective.ready?'<article class="objective-preview"><h3>完整客观播报预览 / 自动保留人物两面</h3><p>'+esc(P.bodyBoth(state()))+'</p><p>'+esc(presentation.editorial?.objective||D.judgmentEditorial.objective)+'</p><p>'+esc(presentation.outro?.objective||'')+'</p></article>':'');
    $('radioScriptConfirm').textContent=locked?'返回本期记录 →':'确认这份编排 / 返回播出单 →';G.openDialog('radioScript');sound('cue');
  }
  D.broadcastPresentation.reviews={
  "good": {
    "leads": [
      [
        "usedLocation",
        "救援队从南六的西侧检修门进去，找到了孩子。那扇门的位置，是律问出来的。从他说“我来问”，到对方开口，一分二十二秒。"
      ],
      [
        "alive",
        "悠在车里放了一段录音。孩子说，奶油的，不要草莓。直到今晚，律复述那句话的时候，连她在哪儿停了一下都记得。"
      ],
      [
        "deadline",
        "拍下那张照片的时候，水快漫到低台上了。两分钟以后，孩子才被抱出来。律当时并不知道那里的水有多深。"
      ],
      [
        "",
        "悠接到要他去交赎金的电话，找了久世律。那天晚上，律一直陪他到孩子被找到。"
      ]
    ],
    "next": "律原本只要陪悠把钱送到。余下的事交给别人去办，即使孩子没能回来，也很难有人责怪他。这个退路，他一次也没给自己留。"
  },
  "bad": {
    "leads": [
      [
        "motive",
        "律说，对方终于不再顶嘴的时候，他有几秒钟觉得痛快。那几秒，地址还没问出来。孩子也还在原处。"
      ],
      [
        "injury",
        "右腕粉碎性骨折。两次手术以后，三根手指仍然动不了。律记得，刚拦住那个人的时候，他的两只手都还好好的。"
      ],
      [
        "order",
        "悠叫他停手。四秒以后，律回了一句“你倒是说句话啊”。我问过他。悠刚刚说的那句话，他听见了。"
      ],
      [
        "restrained",
        "十点十四分，人已经被按住了。十点十八分，律说“我来问”。这中间有四分钟。说他是一时失手，时间上讲不过去。"
      ],
      [
        "",
        "上星期我说，律一个人扛住了局面。把录音往前倒六秒，能听到悠还在说话。那时悠已经有了自己的主意。"
      ]
    ],
    "next": "悠是孩子的舅舅。连他那声“停”都没有分量。律一旦认定自己有理由动手，什么时候停，就只剩他自己说了算。"
  }
};
  function airScript(choice){
    return [makeIdent(),...segments(choice),...P.editorialPages(state(),choice)];
  }
  function renderTransmission(){
    const r=rs(),script=r.airScript,index=Math.min(r.transmitIndex,script.length-1),item=script[index];$('radioScene').dataset.kind='broadcast';$('radioSceneStatus').textContent='ON AIR / 本期播出转录';$('radioSceneSkip').hidden=true;
    $('radioStoryTime').textContent='01:00';$('radioStoryTag').textContent=!item.title?'':index===script.length-1?'THE LAST SENTENCE / YOUR SIGNATURE':'PROGRAMME / '+(r.order==='life-first'?'先人后事':'先事后人');$('radioStoryTitle').textContent=item.title;$('radioStoryBody').innerHTML='<p class="radio-on-air-copy">'+esc(item.body)+'</p>';$('radioStoryActions').innerHTML='';$('radioStoryFeedback').textContent="导播：红灯已亮。这一版的口播稿与引用原件将同步锁入档案。";$('radioStoryCount').textContent=String(index+1).padStart(2,'0')+' / '+String(script.length).padStart(2,'0');$('radioStoryNext').disabled=false;$('radioStoryNext').textContent=index===script.length-1?'播出结束 / 切回录音室 →':'播出下一段 →';
    $('radioStoryArt').innerHTML='<div class="radio-air-sign"><i></i><span>ON AIR</span><b>AFTER HOURS</b><small>FM 107.9 / RECORD 002</small></div><div class="radio-air-progress">'+script.map((part,i)=>'<span class="'+(i<=index?'played':'')+'">'+esc(part.id==='life'?'B':part.id==='editorial'?(i===script.length-1?'END':'MIC'):part.id==='ident'?'ID':D.radioSegments.find(segment=>segment.id===part.id).code)+'</span>').join('')+'</div>';
    $('radioStoryNext').onclick=()=>{if(r.transmitIndex<script.length-1){r.transmitIndex++;G.save();renderTransmission();}else finishTransmission();};
    $('radioStoryNext').focus({preventScroll:true});window.Onboarding?.refresh();
  }
  function prepareEnding(s){
    $('ending').querySelector('.dialog-bar>span').textContent='FINAL MIX / BROADCAST REVIEW';
    $('ending').classList.toggle('is-result',!!s.ending);
    $('ending').querySelector('.ending-art img').src=s.ending==='bad'?D.character.poses.regret:D.character.poses.neutral;
    $('ending').querySelector('h2').innerHTML=s.ending==='zero'?'材料不足，<br>这期只播摘要。':s.ending==='objective'?'两面都已留下，<br>这次不替他定性。':s.ending?'这盒共同录音，<br>留下了谁的声音？':'本期播什么，<br>最后一句怎么说？';
    $('ending').querySelector('.ending-copy>.eyebrow').textContent=s.ending?'OFF AIR / PERSONAL ARCHIVE':'THE NEXT QUESTION';
    $('endingFacts').hidden=!!s.ending;
    $('ending').querySelector('.ending-context').hidden=!!s.ending;
    const snapshot=s.radio.phase==='archived'?s.radio.editorialSnapshot:null,source=snapshot||s,chosen=window.Programme.usedFacts(source),events=window.Programme.usedEvents(source),links=window.Programme.usedLinks(source);
    $('endingFacts').innerHTML=chosen.map(id=>'<div class="ending-fact"><button data-verdict-source="'+id+'">'+esc(D.facts[id].title)+' ↗</button><small>本期已采用的推论</small></div>').join('')+events.map(id=>'<div class="ending-fact">'+esc(D.lifeEpisodes.find(e=>e.id===id).name)+'<small>B / 已采用经历</small></div>').join('')+links.map(id=>'<div class="ending-fact">人物推断：'+esc(D.lifeConnections.find(l=>l.id===id).title)+'<small>B / 已采用人物关系</small></div>').join('');
    $('endingFacts').querySelectorAll('[data-verdict-source]').forEach(button=>button.onclick=()=>G.openViewer(button.dataset.verdictSource));
    const status=window.InquiryEngine.verdictStatus(s);
    $('verdictChains').hidden=!!s.ending;
    const assessment=status.assessment;$('verdictAssessment').hidden=!!s.ending;$('endingDecisionNotice').hidden=!!s.ending;
    $('verdictAssessment').innerHTML=assessment?'<h3>本期采用材料的综合判断</h3><p>正面分量 '+assessment.positive+' · 反面分量 '+assessment.negative+'。A 轨案件材料为主，B 轨整体侧写补充人物理解，同一主题不重复堆分。</p><p>'+(!assessment.minimum?'目前材料还不足以作人物定性。':status.good.ready&&status.bad.ready?'两方面都有充分材料，好人和坏人两项均可选择。':status.good.ready?'本期采用的材料偏向正面。':status.bad.ready?'本期采用的材料偏向反面。':'还缺能支撑某一面判断的材料。')+'</p>'+(assessment.complete?'<p class="all-checked">完整客观播报的调查与采用条件均已满足。</p>':'<details><summary>完整客观播报还缺什么？</summary><ul>'+assessment.missing.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul></details>'):'';
    $('verdictChains').innerHTML=['bad','good','objective'].map(id=>'<section class="verdict-chain '+(status[id].ready?'ready':'')+'"><h3>'+(id==='bad'?'坏人 / 综合依据':id==='good'?'好人 / 综合依据':'客观 / 完整性检查')+'</h3>'+status[id].steps.map(step=>'<p class="'+(step.ok?'linked':'missing')+'"><b>'+(step.ok?'●':'○')+' '+step.title+'</b><span>'+esc(step.text)+'</span></p>').join('')+'</section>').join('');
    for(const id of ['good','bad','objective']){$('endingOptions').querySelector('[data-ending="'+id+'"]').disabled=!status[id].ready||!!window.Onboarding?.mustReturnBeforeEnding();}
    const summaryButton=$('endingOptions').querySelector('[data-ending="zero"]');summaryButton.disabled=!!window.Onboarding?.mustReturnBeforeEnding()||!!assessment?.complete;summaryButton.querySelector('span').textContent=assessment?.complete?'本期材料已完整采用，请选择完整客观播报或人物定性。':'调查或本期采用范围仍不完整。选此项会仅播现有摘要并结束本期，不是完整客观结局。';
    if(!$('endingLibraryActions')){const actions=document.createElement('div');actions.id='endingLibraryActions';actions.className='ending-library-actions';actions.innerHTML='<button id="changeProgrammeCuts" class="secondary-button">更换本期 PGM 采用内容 ↗</button>';$('verdictChains').after(actions);$('changeProgrammeCuts').onclick=()=>{G.closeDialog('ending');window.Radio.openRundown();};}$('endingLibraryActions').hidden=!!s.ending;
    $('ending').querySelector('.ending-context').textContent='本页只列本期实际采用的推论、经历与关系。已经知道但没有接入的内容仍在素材库，更换后重新 CUE 即可，不用重做。';
  }
  function renderEndingResult(s){
    const unlocked=window.InquiryEngine.cgUnlocked(s),zero=s.ending==='zero';
    $('endingResult').innerHTML='<span>'+(zero?'ENDING 00 / DEAD AIR':s.ending==='good'?'ENDING 01 / A GOOD PERSON':s.ending==='objective'?'ENDING 03 / BOTH SIDES':'ENDING 02 / A BAD PERSON')+'</span><p>'+esc(s.radio.airScript?.at(-1)?.body||'这一期没有形成足以定性的论证。')+'</p>'+(zero?'<p>红灯熄灭。这版摘要已归档；还可以继续调查或重新编排。</p>':'<div id="endingTape" class="ending-tape-display" role="img" aria-label="从开场开始录制的共同节目磁带"></div><p class="ending-tape-caption">他的声音留在带子里。你决定留下的内容，都保存在这版录音中。</p><button id="endingPlay" class="ink-button ending-cg-entry"><span>播放结局 CG<small>HIS TAPE / 02:49 · GLASS IN MY TEETH</small></span><span class="tape-play-icon" aria-hidden="true">▶</span></button>')+'<button id="endingUncut" class="secondary-button">'+(zero?'继续取材 / 保留现有调查':'回到台内 / 翻阅原件')+'</button>';
    if(s.radio.audienceNote){const audience=document.createElement('p');audience.className='audience-note';audience.textContent=s.radio.audienceNote;$('endingResult').append(audience);}
    const arrogance=window.InquiryEngine.arroganceStatus?.(s);if(arrogance){const record=document.createElement('p');record.id='arroganceRecord';record.className='arrogance-record';record.textContent=s.ending==='objective'?'本人物已完成全收集客观播报：没有给他下好坏定义。':s.ending==='zero'?'本期只留下未完成的摘要，不计作完整客观结局。':'本人物已被定性。这次给整个人命名的选择已留在记录里。';$('endingResult').append(record);}
    if(!zero)new window.CharacterCassette($('endingTape'),'ending-record',{decal:'assets/tape-mark.svg'}).update(.35);
    if(s.radio.phase==='archived'){const reedit=document.createElement('button');reedit.id='endingReedit';reedit.className='secondary-button';reedit.textContent='用现有素材重新编排一版 / 不清调查 ↗';reedit.onclick=()=>window.Radio.newDraft();$('endingResult').append(reedit);}
    if($('endingPlay')){$('endingPlay').disabled=!unlocked;$('endingPlay').onclick=()=>launchCG(false);}
    $('endingUncut').onclick=continueReporting;
  }
 return {airScript,segments,makeIdent,fingerprint,
 openScript,confirmScript(){if(!archived()&&previewStamp===fingerprint())A.confirmCue();G.closeDialog('radioScript');A.renderRundown();},
 transmit(){showScene('air');renderTransmission();A.render();sound('air');},
 finishScene:hideScene,prepareEnding(){prepareEnding(state());},renderEndingResult(){renderEndingResult(state());},
 busy:()=>!$('radioScene').hidden&&$('radioScene').dataset.kind==='broadcast'};
};
