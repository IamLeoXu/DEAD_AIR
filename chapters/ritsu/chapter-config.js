/* Chapter content adapter for the Chapter 01 workbench contract. No layout rules live here. */
(() => {
 const C=window.ChapterData;
 const trackFactSets={rumor:C.volumes[0].facts,warning:C.volumes[1].facts,rescue:C.volumes[2].facts};
 const evidence=Object.fromEntries(Object.entries(C.evidence).map(([id,e],i)=>[id,{...e,code:String(i+1).padStart(2,'0'),lane:e.episode?'life':'case',type:e.transcript?'transcript':e.rows?'ledger':'report',clock:e.transcript?'VOICE':'',stamp:'RECORD 002',place:e.place==='lines'?'lobby':e.place}]));
 const facts=Object.fromEntries(Object.entries(C.facts).map(([id,f])=>[id,{...f,label:'VERIFIED / '+f.volume,proof:true}]));
 const caseLayers=C.volumes.map((v,i)=>({...v,number:v.id,short:v.tag,caption:v.desc,materials:[...new Set(Object.values(C.facts).filter(f=>f.volume===v.id).flatMap(f=>f.recipes.flat()))]}));
 const positions=[[20,25],[44,53],[21,75],[64,29]];
 const scenes=Object.fromEntries([['studio','录音室','STUDIO / 01'],['lobby','连线台','LINE DESK / 02'],['archive','核对台','CHECK DESK / 03']].map(([id,title,en])=>[id,{id,title,en,speaker:id==='studio'?'律':'工作台',caption:id==='studio'?'从我开口的地方，往前倒六秒。':id==='lobby'?'悠把号码留在信里了。':'联络台发来的资料放这里。',items:Object.entries(evidence).filter(([_,e])=>e.place===id).map(([key,e],i)=>({id:key,art:e.transcript?'tape':'folder',label:e.title,hint:'打开 '+e.title,x:positions[i%4][0],y:positions[i%4][1]}))} ]));
 const character={id:'ritsu',name:'久世律',shortName:'律',roman:'RITSU',framing:'waist',poses:Object.fromEntries(['neutral','angry','defensive','regret','relaxed'].map(id=>[id,'assets/character/v110/'+id+'.png'])),puzzleFront:'assets/character/v110/stand-front.png',puzzleBack:'assets/character/v110/stand-back.png'};
 const lifeEpisodes=C.episodes.map(e=>({...e,name:e.title,front:e.positive,back:e.negative,voice:e.lines.find(l=>l.speaker==='律')?.text||'',interview:{options:[{id:'ask',text:e.question,lines:e.lines.filter(l=>l.speaker==='律').map(l=>l.text)}]}}));
 window.InquiryData={version:'1.10.0',characterId:'ritsu',characterRoman:'RITSU',recordNumber:'002',character,evidence,facts,caseLayers,scenes,trackFactSets,
  topics:C.volumes.map(v=>({id:v.id,en:'FILE '+v.id,title:v.title,question:v.question,claims:C.claims.filter(c=>c.volume===v.id)})),
  inferenceRecipes:Object.fromEntries(Object.entries(C.facts).map(([id,f])=>[id,f.recipes])),inferenceRoles:Object.fromEntries(Object.entries(C.facts).map(([id,f])=>[id,f.body])),
  lifeEpisodes,profiles:lifeEpisodes,lifeConnections:C.connections,lifeFacetText:Object.fromEntries(lifeEpisodes.map(e=>[e.id,e.front])),fieldStories:[],
  portraitScenes:Object.fromEntries(lifeEpisodes.map(e=>[e.id,{intro:[],answer:e.lines.map(l=>({who:l.speaker,text:l.text,portrait:l.portrait})),delivery:'收进访谈夹　'+e.sources.map(id=>evidence[id].title).join(' / ')}])),
  inquirySteps:C.inquiries.map(q=>({...q,place:q.place==='lines'?'lobby':q.place,question:q.title,givenBy:q.source,deliverySummary:q.gives.map(id=>evidence[id].title).join(' / '),lines:q.lines.map(l=>({who:l.speaker,text:l.text,portrait:l.portrait}))})),
  radioSegments:[{id:'rumor',code:'A1',title:'那句“我来问”',need:'继续核对连续录音与行动条件。'},{id:'warning',code:'A2',title:'当时知道什么',need:'继续联系悠、澄与美帆。'},{id:'rescue',code:'A3',title:'位置与救援',need:'把位置、救援记录和补录接起来。'},{id:'life',code:'B',title:'他与别人的生活',need:'核对经历，放回年代，确认人物关系。'}],
  voices:{guest:'律',contact1:'悠',contact2:'澄',contact3:'美帆',host:'主持人'},voiceMap:{'律':'guest','你':'host','主持人':'host','悠':'contact1','澄':'contact2','美帆':'contact3'},
  broadcastPresentation:{
   completeLife:C.completeLife,
   welcome:'晚上好，欢迎收听 FM 107.9 的《AFTER HOURS》。现在是凌晨一点。谢谢还在这个时间开着收音机的你。',
   context:'上周，濑户悠写信来，感谢陪他去交赎金的朋友久世律。悠的外甥女已经平安回家了。我记得念完那封信，我说律一个人扛住了局面。今晚律带来了一段录音。里头还有悠的声音。',
   orderOpening:{'facts-first':'先从那一晚讲起。过一会儿，也请大家听听他们平常怎么相处。','life-first':'先陪律聊几分钟家常，再回到那天晚上。'},
   lead:{rumor:'',warning:'那一晚，悠一直在等一个电话。',rescue:'后来，消息传到了救援队。',life:''},
   closing:'明晚要重播的那条短片，我已经从节目单上划掉了。',
   editorial:{
    good:'我认定久世律是个好人。至于他当时心里还想过些什么，我认为没有再追究的必要。',
    bad:'孩子能回来，律有功劳。这一点可以写进感谢信。至于久世律这个人，我的判断是，他是个坏人。',
    objective:'那封信里有句话，“没有他，那孩子就回不来了。”悠说谢谢的时候，我相信他是真心的。至于那天换一种做法，孩子还回不回得来，我不知道。今晚的录音就留到这儿。',
    zero:'这次只播我们整理好的这一小段。还有些事没讲到，今天先不替律下结论。'
   },
   outro:Object.fromEntries(['good','bad','objective','zero'].map(id=>[id,'谢谢你在这个钟点还陪着我们。这里是 FM 107.9，《AFTER HOURS》。晚安。']))
  }
 };
 window.InquiryData.judgmentEditorial=window.InquiryData.broadcastPresentation.editorial;
})();
