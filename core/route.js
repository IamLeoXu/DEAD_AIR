// Invitation -> opened letter -> episode -> first air -> a night off -> next letter.
(() => {
 'use strict';
 const ids=AirConfig.episodes.filter(e=>!e.offline).map(e=>e.id);
 function init(s){
   if(!s.route){
     const known=ids.filter(id=>s.states[id]||Ledger.latest(s,id));
     const aired=ids.filter(id=>Ledger.latest(s,id));
     s.route={read:known,gifts:aired,done:[...aired],scene:null,sign:'',snapshots:{}};
     if(!s.intro)s.step=0;
   }
   const r=s.route;
   r.read=ids.filter(k=>r.read?.includes(k)||s.states[k]||Ledger.latest(s,k));
   r.done=ids.filter(k=>r.done?.includes(k)&&Ledger.latest(s,k));
   r.gifts=ids.filter(k=>(r.gifts?.includes(k)||r.done.includes(k))&&Ledger.latest(s,k));
   r.snapshots ||= {};
   r.fast=Object.fromEntries(ids.filter(id=>s.states[id]&&Ledger.verifyState(id,r.fast?.[id]?.undo)
     &&!['on-air','archived'].includes(s.states[id].radio?.phase)).map(id=>[id,r.fast[id]]));
   // v3.1 had a separate request subplot. Do not apply its page numbers to the new shift.
   if(r.edition!==32){
     r.sign='';s.step=0;if(r.scene)r.scene.i=0;
     r.edition=32;
   }
   if(!s.intro&&(!Number.isInteger(s.step)||s.step<0||s.step>=Shift.intro(r).length))s.step=0;
   if(r.scene){
     const rec=s.logs.find(l=>l.id===r.scene.key);
     if(rec?.guest==='koharu'&&r.scene.i===3)r.scene.i=2; // 3.2 presented the incoming mail on this page.
     if(rec&&(!Number.isInteger(r.scene.i)||r.scene.i<0||r.scene.i>=Shift.interlude(r,rec).length))r.scene.i=0;
   }
   if(r.scene&&!s.logs.some(l=>l.id===r.scene.key))r.scene=null;
   return r;
 }
 function arrived(s,id){
   const index=ids.indexOf(id);
   return index>=0&&s.intro&&(s.route.read.includes(id)||index===0||s.route.done.includes(ids[index-1]));
 }
 const available=(s,id)=>arrived(s,id)&&s.route.read.includes(id);
 const fresh=s=>ids.find(id=>arrived(s,id)&&!s.route.read.includes(id));
 function open(s,id){if(!arrived(s,id))return false;if(!s.route.read.includes(id))s.route.read.push(id);return true}
 function queue(s,id){
   const r=s.route,rec=Ledger.latest(s,id);if(!rec||r.done.includes(id))return;
   if(!r.scene||r.scene.key!==rec.id)r.scene={key:rec.id,i:0};
 }
 function finish(s,rec){
   const r=s.route,id=rec.guest;
   if(!r.gifts.includes(id))r.gifts.push(id);
   if(!r.done.includes(id))r.done.push(id);
   if(!s.opened.includes(rec.id))s.opened.push(rec.id);
   r.snapshots[id]=rec.id;r.scene=null;
 }
 // Build the next frame from this player's unfinished episode. Never synthesise a recording.
 function prepare(s,id){
   const prev=s.states[id],data=window.Investigations?.[id];
   if(!AirConfig.demo||!available(s,id)||!prev?.started||!data||['on-air','archived'].includes(prev.radio?.phase))return;
   const next=structuredClone(prev), progress=structuredClone(data);
   for(const key of ['attempts','lifeAttempts']){
     const old=next[key]||[];
     progress[key]=old.concat(progress[key].filter(a=>!old.some(b=>b.result==='supported'&&(b.fact||b.id)===(a.fact||a.id))));
   }
   progress.profileViews=[...new Set([...(next.profileViews||[]),...progress.profileViews])];
   Object.assign(next,progress);
   delete next.interview;
   next.ending=null;
   const k=id==='koharu',order=next.draft?.order||next.radio?.order||'facts-first';
   next.radio={...next.radio,order,phase:k?'off-air':'preparing',introDone:true,
     queued:[],cuts:{},portraitSelection:null,previewed:'',airScript:[],transmitIndex:0,
     airedEnding:null,editorialSnapshot:null,audienceNote:''};
   if(k){
     next.scene='studio';
     Object.assign(next.radio,{tutorial:'done',prologueStep:3,firstFact:next.radio.firstFact||'afterCall'});
   }else{
     next.location='studio';next.talk=null;next.activeRecord=null;
     next.draft={order,a:[],aMode:'manual',b:'',cue:null};
   }
   return next;
 }
 window.Route={ids,init,arrived,available,fresh,open,queue,finish,prepare};
})();


