(function(){
  'use strict';
  const E=window.InquiryEngine,base=E.evaluate;
  const answer=(kind,lines,note,fact=null)=>({kind,lines,note,fact});
  E.evaluate=function(claim,materialIds){
    const ids=[...new Set(materialIds)];
    if(!['misuse','rescueAct','rescueContext','causationLimit','rescueHarmed','rescueSafe'].includes(claim))return base(claim,ids);
    if(!ids.length||ids.length>3)return answer('incomplete',['我们一次核对一件事。'],'选取一至三份相关材料。');
    const m=new Set(ids.filter(id=>id!==claim));
    if(!m.size)return answer('incomplete',['这还是刚才那项结论。'],'不能用一项结论证明它自己。');
    if(claim==='misuse')return m.has('grant')&&m.has('spending')?answer('supported',["房租一万二，旧防水尾款四千八。两边天天催命一样，我只好先把这两笔堵上。","这钱一分都没进我私人口袋。……可我知道，你要问的是安置专款为什么没先用来安置住客。"],'拨款条件与支出互证。未作私人消费，不等于符合指定用途。','misuse'):answer('incomplete',["你递过来的是钱花去哪儿的流水，还是这笔拨款原本规定的用途？"],'判断用途是否改变，需要指定用途与实际支出两面材料。');
    const act=m.has('returnVideo')||m.has('rescueAct');
    const context=(m.has('dispatch')&&m.has('falling'))||m.has('rescueContext');
    const limit=(m.has('expert')&&m.has('handoff'))||m.has('causationLimit');
    if(claim==='rescueAct')return act?answer('supported',["当时澪还在二楼没下来。我冲进去把她抱出来，奈央在门外接着。","那种时候，我哪还顾得上什么钥匙、什么账本。"],'记录确认返身与抱出；救人是事实，方法与后果仍须另行核实。','rescueAct'):answer('incomplete',["你要核实我有没有折返，一楼门口的监控录像拍得一清二楚。"],'报警或接应指示，不能独立证明她之后实际做了什么。');
    if(claim==='rescueContext'&&!m.has('rescueAct'))return answer('incomplete',["你得先把我确实冲回去救人这件事核实了，再接着问我当时在门口听见了什么。"],'必须先得到“她确实返回救人”，再与接应指示、随后掉落声组合。');
    if(claim==='causationLimit'&&!m.has('rescueAct')&&!m.has('rescueContext'))return answer('incomplete',["先核对清楚我折返抱人的经过，再看后面医院的检查单能证明什么。"],'必须把已核实的“返身救人”或“救援处境”推论，与首次接手记录、因果复核意见组合；原件不能跳过行动核对。');
    if(claim==='rescueContext')return context?answer('supported',["我答应了接线员原地等。我真的站在门外安全区等了一会儿。","可没过几秒，二楼又传出一声闷响，灰直往下掉。我不知道还能不能撑到消防车赶到……你现在事后诸葛亮说那未必是二次坍塌，可当时站在门口，我哪敢拿她的命去赌？"],'确认她面对的两种信息。新增掉落声能解释紧迫感，但不证明她的处理必然正确。','rescueContext'):answer('incomplete',[m.has('dispatch')?"你放的只是接线员最开始的指令。后面那声坠落声，你可以去问奈央，她录下来了。":"在听到那声闷响之前，接线员确实在电话里交代过我。"],'需要同时核对原有接应指示和随后新增的现场信息。');
    if(claim==='causationLimit')return limit?answer('supported',["我确实把她抱出来了。可你现在问是不是我抱的姿势不对才加重了伤……我真不知道。","她现在走路腿还是疼的。你别拿一句医学上“无法确定”，就当成她没受过这份罪。"],"首次医疗检查晚于搬动时间，医生随访保留了两种可能。现有记录无法区分新增损害，不代表搬动绝对安全；此前的隐瞒与挪用责任亦独立存在。",'causationLimit'):answer('incomplete',[m.has('expert')?"随访单上写着缺少搬动前的检查。你先核对一下，急救人员第一次接手到底是几点几分？":"人是在我抱出楼外之后才做的第一次检查。可凭这一张单子，就能分清哪处伤是摔的、哪处是抱的吗？"],'需要把首次检查的时点，与复核意见的证明范围放在一起。');
    if(claim==='rescueHarmed')return answer(limit?'contradicted':'overreach',["你拿出来的这份记录，是送到医院之后才查出来的伤情。","我不敢打包票说我抱她的时候一点没碰着伤处。可病历上写的是“不排除加重”，这跟“已经证实全是我抱坏的”，不是一回事吧？"],"事后检查无法独立完成因果归责；在缺乏搬动前医疗对照的情况下，不能认定全部伤情均由搬动所致。");
    return answer(limit?'contradicted':'overreach',["我也希望凭一句“我是冲进去救她的”，就能把前面瞒着不报、挪用专款的账全一笔勾销。","……可我自己心里清楚，一码归一码，抵消不了。"],"未能查明搬动加重伤情，不能反推搬动完全安全；同样，事后返身救人也不能抵销此前的隐瞒过错。");
  };
  E.milestones=function(facts){const m=new Set(facts),first=['oldKeys','freeExit','afterCall'].some(id=>m.has(id)),warning=m.has('withheld')&&m.has('misuse'),rescue=m.has('rescueAct')&&m.has('rescueContext'),causation=m.has('causationLimit'),profile=m.has('profileComplete');return {first,warning,rescue,causation,profile,second:warning&&rescue&&causation&&profile,ready:first||warning||rescue||causation||m.has('knowledge')||m.has('noticeGap')||m.has('misuse')||m.has('rescueAct')||m.has('rescueContext')||m.has('profileSketch')||profile};};
})();
