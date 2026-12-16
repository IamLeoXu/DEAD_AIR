(function(){
  'use strict';const G=window.ChapterGame,D=window.InquiryData,E=window.InvestigationEngine,$=id=>document.getElementById(id),state=()=>G.getState();
  function ask(id){
    const step=D.inquirySteps.find(q=>q.id===id);
    if(step&&E.available(step,state()))G.playConversation(step.lines,{module:'inquiry',label:'INTERVIEW / '+step.title});
  }
  function speaker(line,flow){const key=D.voiceMap[line.who]||'record';$('conversation').dataset.speaker=key;const session=$('conversationSession');session.hidden=!['inquiry','portrait'].includes(flow.module);session.querySelectorAll('[data-voice]').forEach(node=>node.classList.toggle('active',node.dataset.voice===key));$('signalSpeaker').textContent=D.voices[key]||line.who;$('signalRoute').textContent=({contact1:'LINE 02',contact2:'LINE 03',contact3:'LINE 04'}[key]||'STUDIO A')+' / CONNECTED';}
  const {render,open}=window.CaseDesk;
  window.InquiryUI={render,ask,open,speaker};render();
})();
