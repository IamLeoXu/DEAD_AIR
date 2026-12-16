// These controls give directions. Only the objects in #hotspots can interview or open a source.
(() => {
  'use strict';
  const D=window.InquiryData, $=id=>document.getElementById(id), chapter2=D.characterId==='ritsu';
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const places=['studio','lobby','archive'], placeName=['录音室','连线台','核对台'];
  // A contact is available in the file that raised the question. Its reply can open the next file.
  const contacts=chapter2?{
    uncut:[0,0,'问律 · 往前倒六秒'], yuuHold:[0,1,'问悠 · 交钱后'], injuryAsk:[0,0,'问律 · 再见面'],
    lifeLead:[1,1,'问悠 · 孩子的声音'], desk:[1,2,'联系澄 · 三分钟'], trace:[1,2,'向澄查定位'],
    water:[1,1,'问美帆 · 获救时'], sent:[2,1,'与悠和澄核对地址'],
    why:[2,0,'请律听串词'], untried:[2,2,'查另一组的去向']
  }:{
    alarm:[0,1,'问奈央 · 报警时间'], keys:[0,0,'问小春 · 旧钥匙'], exit:[0,1,'问奈央 · 前门'],
    notice:[0,1,'问奈央 · 前台告示'], report:[1,0,'问小春 · 维修依据'], money:[1,0,'问小春 · 安置款'],
    return:[1,1,'问奈央 · 小春的去向'], dispatch:[2,1,'问奈央 · 报警录音'], medical:[2,2,'查首次医疗记录']
  };
  const layerId=n=>D.caseLayers[n].id;
  const letter=id=>String.fromCharCode(65+D.caseLayers.findIndex(l=>l.id===id));
  const locationName=place=>{const n=places.indexOf(place);return '0'+(n+1)+' '+placeName[n]};
  // Include contextual sources even when no inference recipe requires them.
  const extra=chapter2?[['invitation','phoneLog'],['searchMap'],[]]:[[],[],[]];
  const props=places.map(place=>D.scenes[place].items.slice());
  if(!chapter2&&!props[2].some(i=>i.id==='receipt'))
    props[2].push({id:'receipt',label:'SIGNED COPY',hint:'查看签收附页',art:'report'});
  const sources=D.caseLayers.map((l,n)=>props.map(items=>items.filter(i=>l.materials.includes(i.id)||extra[n].includes(i.id))));
  function interviews(s){
    return window.InvestigationEngine.availableSteps(s).flatMap(q=>{
      const where=contacts[q.id];if(!where)return [];
      const [n,k,label]=where,layer=layerId(n);
      if(!window.ChapterExtension.layerUnlocked(s,layer))return [];
      return [{id:q.id,key:'q-'+q.id,layer,place:places[k],label,hint:q.title,question:q.question||q.title,contact:true}];
    });
  }
  function items(s,scene){
    const n=Math.max(0,D.caseLayers.findIndex(l=>l.id===s.caseLayer));
    const k=places.findIndex(place=>scene===D.scenes[place]);
    if(k<0)return [];
    const list=sources[n][k].filter(i=>window.InvestigationEngine.canAccess(s,i.id));
    list.push(...interviews(s).filter(i=>i.layer===s.caseLayer&&i.place===places[k]));
    return list.map((item,i)=>({...item,x:list.length===1?36:(i+.5)*100/list.length,y:48}));
  }
  function unread(s){
    const found=new Set(),rows=[],received=s.inquiry.received;
    const order=D.caseLayers.map((l,n)=>n).sort((a,b)=>Number(layerId(b)===s.caseLayer)-Number(layerId(a)===s.caseLayer));
    for(const n of order){
      const layer=layerId(n);if(!window.ChapterExtension.layerUnlocked(s,layer))continue;
      sources[n].forEach((group,k)=>group.forEach(({id,label})=>{
        if(found.has(id)||s.collected.includes(id)||!window.InvestigationEngine.canAccess(s,id))return;
        found.add(id);
        const r=received[id],sender=r?.givenBy||D.evidence[id].source;
        rows.push({id,key:'s-'+id,layer,place:places[k],label,question:D.evidence[id].title,sender,order:r?.order||0});
      }));
    }
    return rows.sort((a,b)=>b.order-a.order);
  }
  function other(s,pending){
    const first=pending.find(i=>i.id===(chapter2?'cut':'call'));
    if(first)return first;
    const layers=D.caseLayers.filter(l=>window.ChapterExtension.layerUnlocked(s,l.id));
    layers.sort((a,b)=>Number(b.id===s.caseLayer)-Number(a.id===s.caseLayer));
    for(const l of layers){
      const ready=window.InferenceAssistant?.solutions?.(s,l.id)?.some(x=>!x.known);
      if(ready)return {key:'compare-'+l.id,layer:l.id,button:'buildButton',question:'已有可以互相印证的材料，去比较原件。'};
    }
    if(pending.length)return pending[0];
    return s.lifeSolved.length<6||s.lifeLinks.length<3||s.profileAdopted.length<6
      ?{key:'life',button:'profileButton',question:'人物侧写里还有经历、关系或拼图可以核实。'}
      :{key:'rundown',button:'rundownButton',question:'打开播出单，选择这次要用的材料。'};
  }
  let mode='',key='';
  function draw(s){
    const desk=$('inquiryDesk');if(!desk)return;
    const qs=interviews(s),mail=unread(s),pending=[...qs,...mail];
    qs.sort((a,b)=>Number(b.layer===s.caseLayer)-Number(a.layer===s.caseLayer));
    let list=mode==='mail'?mail:qs;
    if(mode==='ask'&&!list.length)list=[other(s,mail)];
    let index=list.findIndex(i=>i.key===key);
    if(mode&&!key&&list.length)index=0;
    const current=mode&&list[index];
    if(!current)mode=key='';else key=current.key;
    const here=current&&current.layer===s.caseLayer;
    const mark=(el,active,news=false)=>{
      if(!el)return;
      el.classList.toggle('desk-target',!!active);
      el.classList.toggle('desk-news',!!news);
    };
    document.querySelectorAll('[data-layer]').forEach(b=>{
      const layer=b.dataset.layer;
      mark(b,current&&current.layer===layer&&!here,pending.some(i=>i.layer===layer)&&layer!==s.caseLayer);
    });
    document.querySelectorAll('[data-location]').forEach(b=>{
      const place=b.dataset.location;
      mark(b,here&&current.place===place&&s.scene!==place,pending.some(i=>i.layer===s.caseLayer&&i.place===place)&&place!==s.scene);
    });
    $('hotspots').querySelectorAll('.hotspot').forEach(b=>{
      const id=b.dataset.evidence||b.dataset.inquiryStep;
      mark(b,here&&current.place===s.scene&&current.id===id);
    });
    for(const id of ['buildButton','profileButton','rundownButton'])mark($(id),current&&current.button===id&&(!current.layer||here));
    const btn=(id,text,n)=>'<button type="button" data-guide-mode="'+id+'" aria-pressed="'+(mode===id)+'"'+(id==='mail'&&!n?' disabled':'')+'>'+text+'<b>'+n+'</b></button>';
    const arrows=!!current&&list.length>1;
    const summary=current ? [current.layer?letter(current.layer)+' 卷':'',current.place?locationName(current.place):'',current.question].filter(Boolean).join('　/　')
      :(mail.length?'亮点标出尚未读过的原件。':'');
    const origin=current?.sender||current?.hint||'';
    desk.innerHTML=btn('ask','下一句问什么',qs.length||'?')+btn('mail','已收到，尚未阅读',mail.length)+
      '<div class="where" role="status" title="'+esc(origin)+'">'+esc(summary)+'</div>'+
      (arrows?'<div class="other-leads"><button type="button" data-cycle="-1" aria-label="上一条提示">‹</button><small>'+(index+1)+' / '+list.length+'</small><button type="button" data-cycle="1" aria-label="下一条提示">›</button></div>':'');
    desk.querySelectorAll('[data-guide-mode]').forEach(b=>b.onclick=()=>{
      const name=b.dataset.guideMode;mode=mode===name?'':name;key='';draw(s);
      desk.querySelector('[data-guide-mode="'+name+'"]')?.focus?.({preventScroll:true});
    });
    desk.querySelectorAll('[data-cycle]').forEach(b=>b.onclick=()=>{
      const dir=b.dataset.cycle;key=list[(index+Number(dir)+list.length)%list.length].key;draw(s);
      desk.querySelector('[data-cycle="'+dir+'"]')?.focus?.({preventScroll:true});
    });
  }
  function render(){
    const s=window.ChapterGame.getState();draw(s);
  }
  function open(){
    mode='ask';key='';render();$('inquiryDesk')?.scrollIntoView?.({block:'nearest'});
  }
  function prop(place){
    const head='<svg class="contact-prop" viewBox="0 0 108 86" aria-hidden="true" fill="none" stroke="#151321" stroke-width="3" stroke-linejoin="round">';
    const mic='<path d="M19 79l6-9h22V52h11v18h25l7 9v4H19z" fill="#8c829c"/><path d="M26 29v9a27 26 0 0 0 54 0v-9" stroke="#ddd3c8" stroke-width="5"/><rect x="35" y="4" width="36" height="50" rx="17" fill="#ded4c5"/><path d="M36 17h18m-18 7h20m-20 7h18m-18 7h14m6 11q11-3 11-14V15" stroke="#605972"/><path d="M72 73h9" stroke="currentColor" stroke-width="4"/>';
    const phone='<path d="M12 64l12-36h61l12 37v11H12z" fill="#9b92ac"/><path d="M12 65h84l-13-33H25z" fill="#d3c7c3"/><path d="M9 20Q11 4 55 5T99 20v11l-23 3-5-12-32 1-5 11-25-4Z" fill="#5d546e"/><path d="M15 18Q38 1 91 15" stroke="#bbb0bc"/><path stroke-width="4" stroke-dasharray="7 3" d="M39 40h31M37 48h34M35 56h39"/><path stroke="currentColor" stroke-width="4" d="M77 70h10"/><path d="M9 24C-5 54 11 90 35 75"/>';
    const file='<path fill="#847890" d="M14 15h29l5 6h46v54H14z"/><path fill="#e8decd" d="M26 6l60 4-3 48-60-4z"/><path d="M33 22l45 3M33 30l43 3M31 38l42 3"/><circle cx="74" cy="40" r="18" stroke-width="6" fill="#64617770"/><path d="M87 54l14 19" stroke-width="9"/><path fill="#baa7a7" d="M7 43h37l7 7h38l-4 27H14z"/><path d="M19 52h17" stroke="currentColor" stroke-width="5"/>';
    return head+(place==='studio'?mic:place==='lobby'?phone:file)+'</svg>';
  }
  function renderItems(rows,known,objectArt,openViewer){
    const zone=$('hotspots');
    zone.dataset.items=rows.length;
    zone.innerHTML=rows.map(i=>{
      const q=i.contact,mark=q?'data-inquiry-step':'data-evidence';
      const art=q?prop(i.place):objectArt(i.art,i),code=q?'ASK':D.evidence[i.id].code;
      return '<button class="hotspot '+(q?'contact':known(i.id)?'seen':'')+'" '+mark+'="'+i.id+'" style="--x:'+i.x+'%;--y:'+i.y+'%" aria-label="'+esc(i.hint)+'"><span class="hotspot-art '+(q?'desk-call':i.art)+'">'+art+'</span><span class="hotspot-name"><i>'+code+'</i>'+esc(i.label)+'</span><span class="hotspot-hint">'+esc(i.hint)+'</span></button>';
    }).join('');
    zone.querySelectorAll('[data-evidence]').forEach(b=>b.onclick=()=>openViewer(b.dataset.evidence));
    zone.querySelectorAll('[data-inquiry-step]').forEach(b=>b.onclick=()=>window.InquiryUI.ask(b.dataset.inquiryStep));
    const materials=rows.filter(i=>!i.contact);
    $('sceneCount').textContent='THIS FILE / '+materials.filter(i=>known(i.id)).length+' / '+materials.length;
  }
  function delivered(ids){
    const s=window.ChapterGame.getState(),first=unread(s).find(i=>ids.includes(i.id));
    if(first){mode='mail';key=first.key;draw(s)}
  }
  window.CaseDesk={items,renderItems,render,open,delivered,unread,interviews,locationName,letter};
})();
