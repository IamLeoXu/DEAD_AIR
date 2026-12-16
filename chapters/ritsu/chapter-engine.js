(function(root){
 'use strict';
 const D=root.ChapterData||root.Chapter02Data,unique=a=>[...new Set(a)],has=(a,v)=>a.includes(v);
 const E={};
 E.initial=()=>({schema:1,storyEdition:D.version,started:false,intro:0,location:'studio',volume:'A',received:['invitation','cut'],read:[],facts:[],inquiries:[],episodes:[],connections:[],lifeAsked:[],puzzle:{},puzzleChecked:false,profileSide:'front',social:[],draft:{a:[],aMode:'manual',b:'',order:'facts-first',cue:null},archives:[],activeRecord:null,guide:{home:false,depth:false,return:false},talk:null,sound:true,attempts:[]});
 // The second puzzle slot used to be age 21. Move the actual piece, even if it is misplaced.
 E.resumeStory=s=>{
  if(s.storyEdition===D.version)return s;
  const slots=s.puzzle||{};
  if(Object.hasOwn(slots,21)){
   if(!Object.hasOwn(slots,18))slots[18]=slots[21];
   delete slots[21];
  }
  // A sealed or on-air script is a snapshot. Only an unsealed draft needs a new listen.
  if(!s.radio||s.radio.phase==='preparing'){s.draft.cue=null;if(s.radio)s.radio.previewed='';}
  s.storyEdition=D.version;
  return s;
 };
 E.visibleClaims=(s,volume)=>D.claims.filter(c=>c.volume===volume&&(has(s.facts,c.id)||has(s.read,c.revealAfter)));
 E.openQuestion=(s,id)=>has(s.facts,id)?D.facts[id].title:D.questions[id][0];
 E.volumeOpen=(s,id)=>id==='A'||(id==='B'?D.volumes[0].facts.every(f=>has(s.facts,f)):D.volumes.slice(0,2).every(v=>v.facts.every(f=>has(s.facts,f))));
 E.inquiryOpen=(s,q)=>!has(s.inquiries,q.id)&&(q.requires||[]).every(id=>has(s.facts,id))&&(q.read||[]).every(id=>has(s.read,id));
 E.sourceReady=(s,id)=>D.evidence[id]?has(s.read,id):!!D.facts[id]&&has(s.facts,id);
 E.receive=(s,ids)=>{s.received=unique([...s.received,...ids.filter(id=>D.evidence[id])]);};
 E.read=(s,id)=>{if(!has(s.received,id))return false;s.read=unique([...s.read,id]);return true;};
 E.availableRecipes=(s,volume)=>Object.values(D.facts).filter(f=>f.volume===volume).flatMap(f=>f.recipes.filter(r=>r.every(id=>E.sourceReady(s,id))).map(recipe=>({fact:f.id,recipe,done:has(s.facts,f.id)})));
 E.evaluate=(s,claim,ids)=>{
  const c=D.claims.find(c=>c.id===claim);if(!c)return {kind:'incomplete',note:'先选择你要问的那句话。'};
  if(!E.volumeOpen(s,c.volume))return {kind:'incomplete',note:'先核实前一卷的经过。'};
  const sources=unique(ids||[]);if(!sources.length||sources.length>3)return {kind:'incomplete',note:'选一至三份已经读过的原件或推论。'};
  if(sources.some(id=>!E.sourceReady(s,id)))return {kind:'incomplete',note:'收到不等于读过。先打开这份原件，再把它放进追问。'};
  if(sources.includes(claim))return {kind:'incomplete',note:'这一句不能拿自己证明自己。换成来源，或支持它的另一项推论。'};
  if(c.wrong)return {kind:has(s.facts,c.wrong)||sources.some(id=>(D.facts[c.wrong].recipes.flat()).includes(id))?'contradicted':'overreach',note:'这句话超出了目前材料能支持的范围。',lines:c.reply};
  const f=D.facts[claim],recipe=f.recipes.find(r=>r.every(id=>sources.includes(id)));
  if(!recipe){const best=f.recipes.map(r=>({r,n:r.filter(id=>sources.includes(id)).length})).sort((a,b)=>b.n-a.n)[0];return {kind:'incomplete',note:best.n?'这份来源只接上了一部分。还需要另一头的记录。':'这些来源还没有接上这句话。看看题目在问哪个人、哪一个时点。',lines:[{speaker:'律',text:best.n?'先别跳。我给你的这张纸上，还没有你后半句。':'你要问的是这件事？那几份纸，好像还没说到这里。'}]};}
  return {kind:has(s.facts,claim)?'already':'supported',fact:claim,note:f.body,lines:f.reply};
 };
 E.recordFact=(s,id)=>{if(!D.facts[id]||has(s.facts,id))return false;s.facts.push(id);if(s.draft.aMode==='all'){s.draft.a=[...s.facts];s.draft.cue=null;}return true;};
 E.episodeOpen=(s,ep)=>s.facts.length>=ep.min;
 E.verifyEpisode=(s,id,answer)=>{const ep=D.episodes.find(e=>e.id===id);if(!ep||!ep.sources.every(v=>has(s.read,v)))return {ok:false,message:'先听完这段访谈，再读完两份来源。'};if(answer!==ep.answer)return {ok:false,message:'再比较来源。这个解释抹掉了其中一件真实发生的事。'};s.episodes=unique([...s.episodes,id]);return {ok:true,message:'经历已核对，可以放入年代拼图。'};};
 E.checkPuzzle=s=>{const correct=D.episodes.every(ep=>s.puzzle[ep.age]===ep.id&&has(s.episodes,ep.id));s.puzzleChecked=correct;return correct;};
 E.verifyConnection=(s,id,answer)=>{const c=D.connections.find(c=>c.id===id);if(!c||!c.pair.every(v=>has(s.episodes,v)))return {ok:false,message:'先核对连线两端的经历。'};if(answer!==c.answer)return {ok:false,message:'这条连线还没有同时容下两段经历。'};s.connections=unique([...s.connections,id]);return {ok:true,message:c.note};};
 E.caseComplete=s=>D.core.every(id=>has(s.facts,id))&&Object.keys(D.evidence).filter(id=>!D.evidence[id].episode).every(id=>has(s.read,id));
 E.profileComplete=s=>D.episodes.every(ep=>has(s.episodes,ep.id))&&s.puzzleChecked&&D.connections.every(c=>has(s.connections,c.id));
 E.setAMode=(s,mode)=>{s.draft.aMode=mode;s.draft.a=mode==='all'?[...s.facts]:s.draft.a;s.draft.cue=null;};
 E.toggleA=(s,id)=>{if(!has(s.facts,id))return;s.draft.aMode='manual';s.draft.a=has(s.draft.a,id)?s.draft.a.filter(f=>f!==id):[...s.draft.a,id];s.draft.cue=null;};
 E.setB=(s,mode)=>{if(mode==='all'&&!E.profileComplete(s))return false;if(!s.episodes.length)return false;s.draft.b=mode;s.draft.events=[...s.episodes];s.draft.links=[...s.connections];s.draft.cue=null;return true;};
 E.assessment=s=>{
  const chosen=s.draft.a.filter(id=>has(s.facts,id)),b=s.draft.b==='all'&&!E.profileComplete(s)?'':s.draft.b,events=s.draft.events||s.episodes,links=s.draft.links||s.connections,formal=chosen.length>=2&&events.length>=2&&links.length>=1&&!!b;
  let positive=chosen.reduce((n,id)=>n+D.facts[id].positive,0),negative=chosen.reduce((n,id)=>n+D.facts[id].negative,0);
  if(b==='positive'||b==='all')positive+=2;if(b==='negative'||b==='all')negative+=2;
  const full=E.caseComplete(s)&&E.profileComplete(s)&&D.core.every(id=>chosen.includes(id))&&D.episodes.every(e=>events.includes(e.id))&&D.connections.every(c=>links.includes(c.id))&&b==='all';
  return {positive,negative,formal,good:formal&&positive>=3,bad:formal&&negative>=3,objective:full,summary:chosen.length>0&&!full,missingCase:D.core.filter(id=>!chosen.includes(id)),missingOriginals:Object.keys(D.evidence).filter(id=>!D.evidence[id].episode&&!has(s.read,id)),missingEpisodes:D.episodes.filter(ep=>!has(s.episodes,ep.id)).map(ep=>ep.id)};
 };
 E.signature=s=>JSON.stringify({a:[...s.draft.a].sort(),b:s.draft.b,order:s.draft.order,episodes:[...(s.draft.events||s.episodes)].sort(),links:[...(s.draft.links||s.connections)].sort(),profileComplete:E.profileComplete(s)});
 E.script=s=>{
  const lines=[{speaker:'你',text:'晚上好，这里是 FM 107.9，《AFTER HOURS》。我是今晚的主持人。谢谢还在听的各位。'},{speaker:'你',text:'上周读信时，我说久世律一个人扛住了局面。今晚，律带来了他和孩子舅舅一起去交赎金时的录音。'}];
  const facts=s.draft.a.filter(id=>has(s.facts,id)).map(id=>({speaker:'你',text:D.facts[id].body}));
  const life=E.assessment(s).objective?[{speaker:'你',text:D.completeLife}]:s.draft.b?(s.draft.events||s.episodes).flatMap(id=>{const ep=D.episodes.find(e=>e.id===id);return [{speaker:'你',text:s.draft.b==='positive'?ep.positive:s.draft.b==='negative'?ep.negative:ep.both}];}):[];
  if(s.draft.order==='life-first'){lines.push({speaker:'你',text:'我们先陪律聊几句家常。'},...life,{speaker:'你',text:'现在，把录音倒回他们交赎金的那一晚。'},...facts);}else{lines.push({speaker:'你',text:'先核对那一晚发生了什么，再听他怎样生活到今天。'},...facts);if(life.length)lines.push({speaker:'你',text:'换带子的时候，我们也聊了些别的。'},...life);}
  lines.push({speaker:'你',text:'明晚要重播的那条短片，我已经从节目单上划掉了。'});return lines;
 };
 E.canSeal=(s,kind)=>!!E.assessment(s)[kind]&&s.draft.cue===E.signature(s);
 E.endingText={good:'在这些事实之后，我仍认定久世律是个好人。',bad:'在这些事实之后，我认定久世律是个坏人。',objective:'悠说谢谢的时候，我相信他是真心的。至于那天换一种做法，孩子还回不回得来，我不知道。',summary:'本期只播出已经选入的摘要。它没有完整呈现这次调查，我们不把它当作一份完整的结论。'};
 E.seal=(s,kind)=>{if(!E.canSeal(s,kind))throw Error('编排未预听，或材料还不支持这句收尾。');const record={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),chapter:2,version:D.version,title:D.title,guest:D.guest,created:new Date().toISOString(),kind,defined:kind==='good'||kind==='bad',complete:kind==='objective',facts:[...s.draft.a],episodes:[...s.episodes],connections:[...s.connections],portrait:s.draft.b,order:s.draft.order,script:[...E.script(s),{speaker:'你',text:E.endingText[kind]},{speaker:'你',text:'谢谢律、悠、美帆和澄，也谢谢愿意听到这里的你。这里是《AFTER HOURS》。今晚的录音，到这里。'}],watched:false};s.archives.push(record);s.activeRecord=record.id;return record;};
 E.nextStep=s=>{
  if(!s.read.includes('cut'))return '先打开“八秒的公开片段”。它是律来访的起点。';
  const qs=D.inquiries.filter(q=>E.inquiryOpen(s,q));if(qs.length){const q=qs[0],place={studio:'录音室',lines:'连线台',archive:'核对台'}[q.place];return '下一步去'+place+'。'+q.title+(/[。？]$/.test(q.title)?'':'。');}
  const unread=s.received.filter(id=>!has(s.read,id));if(unread.length)return '先打开刚收到的“'+D.evidence[unread[0]].title+'”。收到不算读过。';
  for(const v of D.volumes)if(E.volumeOpen(s,v.id)){const recipes=E.availableRecipes(s,v.id).filter(r=>!r.done);if(recipes.length)return '在 '+v.id+' 卷比较原件。'+E.openQuestion(s,recipes[0].fact);}
  if(!E.profileComplete(s))return 'P 人物侧写还有经历、年代拼图或关系连线未完成。每段的来源和进度写在卡片上。';
  return '调查已齐。打开红色播出单，采用案件与人物材料，CUE 预听后准备播出。';
 };
 E.validate=s=>s&&s.schema===1&&Array.isArray(s.received)&&Array.isArray(s.facts)&&Array.isArray(s.archives)&&s.draft&&Array.isArray(s.draft.a)&&s.guide;
 root.ChapterEngine=E;root.Chapter02Engine=E;
})(typeof window!=='undefined'?window:globalThis);
