(function(){
  'use strict';const G=window.ChapterGame,D=window.InquiryData,E=window.InvestigationEngine,$=id=>document.getElementById(id),state=()=>G.getState();
  function ask(id){
    const step=D.inquirySteps.find(item=>item.id===id),s=state();if(!E.available(step,s))return;
    G.playConversation(step.lines,{resumeKey:'inquiry/'+step.id,module:'inquiry',label:'INTERVIEW / '+step.title,portrait:'neutral',endText:'收下材料 / 回到工作台 →',after:()=>{
      // A cancelled scene has no callback. Repeated callbacks and callbacks from a previous game do not deliver again.
      if(s!==state()||E.delivered(s,step.id))return;
      const order=Math.max(0,...Object.values(s.inquiry.received).map(receipt=>Number.isFinite(receipt?.order)?receipt.order:0))+1;
      s.inquiry.done=[...new Set([...s.inquiry.done,step.id])];
      for(const evidence of step.gives)if(!s.inquiry.received[evidence])s.inquiry.received[evidence]={step:step.id,from:step.title,givenBy:step.givenBy||'本次采访的提供者',summary:step.deliverySummary||'材料在这段采访中交到台内。',order};
      G.save();G.render();window.CaseDesk.delivered(step.gives);
    }});
  }
  function speaker(line,flow){const key=/小春/.test(line.who)?'koharu':/奈央/.test(line.who)?'nao':/纱纪/.test(line.who)?'saki':/母亲/.test(line.who)?'mother':/主持/.test(line.who)?'host':'record';$('conversation').dataset.speaker=key;const session=$('conversationSession');if(session){session.hidden=flow.module!=='inquiry'&&flow.module!=='portrait';session.querySelectorAll('[data-voice]').forEach(node=>node.classList.toggle('active',node.dataset.voice===key));}if($('signalSpeaker')){$('signalSpeaker').textContent={nao:'奈央',saki:'纱纪',mother:'小春的母亲'}[key]||line.who;$('signalRoute').textContent=({nao:'LINE 02',saki:'LINE 03',mother:'LINE 04'}[key]||'STUDIO A')+' / CONNECTED';}}
  const {render,open}=window.CaseDesk;
  window.InquiryUI={render,ask,open,speaker};render();
})();
