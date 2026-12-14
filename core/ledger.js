// The station accepts a programme only after the last line has gone out.
(() => {
  'use strict';
  const ids=AirConfig.episodes.map(e=>e.id), live=ids.filter(id=>!AirConfig.episodes.find(e=>e.id===id).offline);
  const valid=k=>Object.hasOwn(AirConfig.choices,k);
  const empty=()=>({schema:3,intro:false,step:0,last:null,updated:0,states:{},logs:[],watched:[],opened:[],guides:{},titles:{}});
  const unique=xs=>[...new Set(xs||[])];
  const list=xs=>Array.isArray(xs)?xs.filter(x=>typeof x==='string'):[];
  function broadcasts(id,s,existing){
    const first=id==='koharu';
    const all=first?s.radio?.history:s.archives;
    return (all||[]).filter(r=>!existing.has(id+'/'+r?.id)&&(first?r?.snapshot&&r.judgment?.validated!==false:r?.aired===true)).map(r=>{
      const a=r.snapshot||{}, key=r.choice||r.kind, kind=key==='zero'?'summary':key;
      const cuts=list(a.queued).flatMap(t=>list(a.cuts?.[t]));
      const used=first?cuts:list(r.facts).map(x=>'fact:'+x).concat(list(r.episodes).map(x=>'event:'+x),list(r.connections).map(x=>'link:'+x));
      const facts=first?list(a.facts):list(r.verified||r.facts);
      const episodes=first?list(a.lifeSolved):list(r.solved||r.episodes);
      const relations=first?list(a.lifeLinks):list(r.allLinks||r.connections);
      const known=facts.filter(x=>!['profileSketch','profileComplete'].includes(x)).map(x=>'fact:'+x).concat(episodes.map(x=>'event:'+x),relations.map(x=>'link:'+x));
      const script=(r.programme||r.script||a.script||[]).map(p=>({head:String(p.title||p.speaker||''),body:String(p.body||p.text||'')}));
      return {id:id+'/'+r.id,guest:id,kind,order:first?a.order:r.order,
        time:Date.parse(r.created)||parseInt(String(r.id).split('-')[0],36)||Date.now(),
        read:list(first?a.collected:r.read),used:unique(used),omitted:unique(known.filter(i=>!used.includes(i))),script};
    }).filter(r=>valid(r.kind)&&r.script.length);
  }
  function accept(slot,id,s,titles,announce=true){
    if(!live.includes(id)||!s?.started)return;
    slot.states[id]=s;slot.last=id;slot.intro=true;
    if(titles)slot.titles[id]=titles;
    const g=s.onboarding, t=s.guide;
    if(g?.complete||g?.enabled===false||t?.home||t?.skipped)slot.guides[id]=true;
    const existing=new Set(slot.logs.map(r=>r.id));
    for(const record of broadcasts(id,s,existing)){
      if(existing.has(record.id))continue;
      record.time=announce?Date.now():Math.min(Date.now(),record.time);
      slot.logs.push(record);
      existing.add(record.id);
      if(!announce)slot.opened.push(record.id);
    }
    slot.campaign=result(slot);
    if(s.cgWatched||s.archives?.some(r=>r.aired&&r.watched))watched(slot,id);
  }
  const latest=(slot,id)=>slot.logs.findLast(r=>r.guest===id);
  const tape=(slot,id)=>slot.logs.findLast(r=>r.guest===id&&r.kind!=='summary');
  const watched=(slot,id)=>{if(tape(slot,id)&&!slot.watched.includes(id))slot.watched.push(id)};
  function result(slot){
    const current=ids.map(id=>latest(slot,id));
    const defined=current.filter(r=>['good','bad'].includes(r?.kind)).length;
    const objective=current.filter(r=>r?.kind==='objective').length;
    const ready=defined+objective===ids.length;
    return {defined,objective,ready,level:!ready?null:defined===0?'none':defined===ids.length?'high':'mixed'};
  }
  function verifyState(id,s){
    const arrays=(...fields)=>fields.every(f=>Array.isArray(s?.[f]));
    if(!live.includes(id)||!s?.started||!arrays('facts','attempts'))return false;
    if(id==='koharu')return /^2\.(0|1)\.\d+$/.test(s.version)&&arrays('collected','lifeSolved')&&!!s.radio;
    return s.schema===1&&arrays('received','read','episodes','connections','archives')&&Array.isArray(s.draft?.a)&&s.guide&&s.puzzle;
  }
  function parse(raw){
    const data=JSON.parse(raw,(k,v)=>{
      if(['constructor','prototype','__proto__'].includes(k)||typeof v==='string'&&/<\s*(?:[a-z]|!|\/)/i.test(v))throw Error('存档内有无法识别的字段。');
      return v;
    });
    if(data?.format==='dead-air-station'&&data.slot?.schema===3){
      const s=data.slot;
      if(!s.states||!s.titles||!s.guides||![s.logs,s.watched,s.opened].every(Array.isArray)||
         !Object.entries(s.states).every(([k,v])=>verifyState(k,v))||s.last&&!live.includes(s.last)||
         !s.logs.every(r=>live.includes(r.guest)&&valid(r.kind)&&[r.read,r.script,r.used,r.omitted].every(Array.isArray)))throw Error('存档结构不完整。');
      s.campaign=result(s);
      s.step=Math.max(0,Math.min(6,Math.trunc(s.step)||0));
      return s;
    }
    const id=live.find(k=>verifyState(k,data));
    if(!id)throw Error('请选择整合版存档，或包含完整进度的章节存档。调查笔记无法还原现场。');
    const converted=empty();accept(converted,id,data,null,false);return converted;
  }
  window.Ledger={empty,latest,tape,watched,result,accept,parse,verifyState};
})();

