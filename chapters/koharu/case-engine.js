(function (root) {
  'use strict';
  const has = (items,...ids) => ids.every(id => items.has(id));
  const reply = (kind, lines, note, fact = null) => ({kind,lines,note,fact});
  function evaluate(claim, materialIds) {
    const ids = [...new Set(materialIds)];
    if (!ids.length) return reply('incomplete',["你想核对哪一份？指给我看，我把原件找出来。"],'选取与你的说法有关的材料。');
    if (ids.length > 3) return reply('incomplete',["没关系，我们一件一件对清楚。"],'一次最多提交三份材料。');
    const m = new Set(ids.filter(id=>id!==claim));
    if(!m.size) return reply('incomplete',["这条结论已经记录在案。若要重新核验，请回到支撑它的原始材料。"],"不能用一条结论循环论证它自己；但已核实的推论可以作为基石，继续推导深层问题。");
    const old = has(m,'keys','ledger') || m.has('oldKeys');
    const exit = m.has('entry') || m.has('freeExit');
    const after = has(m,'call','rescue') || m.has('afterCall');
    const knew = has(m,'report','receipt') || m.has('knowledge');
    const gap = has(m,'report','notice') || m.has('noticeGap');
    const withheld = has(m,'knowledge','notice') || has(m,'noticeGap','receipt') || has(m,'knowledge','noticeGap');
    switch (claim) {
      case 'oldKeys':
        if(old) return reply('supported',["那是他们夏天搬走时交回来的。塑料牌上的字是他们自己写的，我想着以后或许用得上，就一直收在盒子里。","这串早就开不了现在的门锁了。你不能拿一串废钥匙，说我当晚把住客全锁在楼里。"],'实物编号与退住日期相符。这项结论只针对这串钥匙。','oldKeys');
        if(m.has('photo') && !m.has('keys')) return reply('incomplete',["光看网上的照片哪看得清是谁的？你可以把前台那串翻过来，背面全写着房号。"],'照片未注明钥匙归属，尚不能确认这一说法。');
        return reply('incomplete',["你递过来的这些，能跟钥匙背面的房号和退住日期对上吗？"],'需要核实钥匙的身份与交回记录，外观或一张纸各自都不够。');
      case 'freeExit':
        if(exit) return reply('supported',["那天晚上奈央是自己出门的，她包里本来就揣着自己的门钥匙。","……不过我知道，你接下来肯定还是要问，既然门没锁，她为什么又愿意留在楼里。"],"该记录仅能证实一名现住客在特定时段的出入，不能推及整晚所有人的行动。",'freeExit');
        if(old) return reply('incomplete',["那四个人八九月份就搬走了。你现在查的，不是出事当晚住在楼里的人吗？"],"旧住客的退住还钥记录，无法独立证明事故当晚现住客的出入状况。");
        return reply('incomplete',['谁？什么时候？如果要说有人离开，得看那一晚的记录。'],'当前材料尚不能确认当晚具体的出入行为。');
      case 'locked':
        if(exit || old) return reply('contradicted',["你刚才拿出来的那份记录，不就已经说明白那是另一回事了吗？",'先弄清这是谁的钥匙，或者那个人是怎么出去的。'],'提交材料与“收走所有现住客钥匙”的说法冲突。');
        if(m.has('snippet')) return reply('overreach',["我是喊过“别走”，可那跟锁门有什么关系？你听过电话那头另一个人说的话吗？"],'一句没有上下文的话不能独立证明收走钥匙或锁人。');
        return reply('overreach',["照片里是拍了一串钥匙，可凭什么直接算成当晚所有住客的钥匙？","你可以尽管查。但别替一张没写日期的照片，把后面的故事全编出来。"],'目前材料只能说明她持有一串钥匙，无法支持这项指控。');
      case 'afterCall':
        if(after) return reply('supported',["对，我是在求安置站的值班员先别交班转接。还有三个人，大晚上根本没地方落脚。","你们节目能把完整通话一起放出来吗？这几天我听那九秒掐头去尾的录音，已经快听吐了。"],'通话登记晚于救援受理；原件确认受话人及上下文。','afterCall');
        if(m.has('call')) return reply('incomplete',["安置站的通话登记就在这儿。你还要拿它跟当晚哪一条时间线对？"],'通话时间已知，还缺能独立定位事故先后的记录。');
        return reply('incomplete',["网上切出来的那九秒把时间和对方声音全掐掉了。完整原件都在通话档案里。"],'需要核实原通话和事件时间，不能只用切片推断。');
      case 'beforeCall':
        if(after) return reply('contradicted',["你把两个时间点并排再看一遍。我打这通电话的时候，连廊已经塌了。"],'通话登记与救援记录明确反对“事故前”这一说法。');
        return reply('overreach',["“事故前”三个字是转发的人自己配的。你查到这通电话到底是几点打的了吗？"],'发布者的配字不是已核实的通话时间。');
      case 'innocent':
        return reply('overreach',after ? ["那段录音根本就是被人故意截歪的。","……可那份评估报告，确实是我亲笔签收的。"] : ["通话记录你还没核对完呢，怎么直接跳到别的事情上定我的罪了？"],'澄清一项指控，不足以免除另一项行为的责任。');
      case 'knowledge':
        if(knew) return reply('supported',["我看过了。签收回执上的名字，是我自己签的。","那两天我还在四处压维修队的报价……我真以为只要撑过这三天就能周转过来。"],'报告编号、交付内容与签收时间一致。','knowledge');
        if(m.has('report')) return reply('incomplete',["我交给你的这份就是原件。你要核对我是哪天拿到的，往后翻一页就是签收单。"],'报告的出具日期，不自动等于当事人接收日期。');
        return reply('incomplete',["你现在想核实的，是那份停宿报告到底有没有送到我手里，对吧？"],'核实她接收的具体版本与时间。');
      case 'noticeGap':
        if(gap) return reply('supported',["告示是我手写的。我写了近期维修，写了让大家放轻脚步、再等三天。","……报告里要求立即停止住宿那一段，我没往外写。"],'对照确认两份文本存在关键差异；她何时收到原件仍可继续核对。','noticeGap');
        return reply('incomplete',["你要拿哪两份对照？贴在前台给住客看的那张，照片也在档案里。"],'需要同时比较原要求与实际告示。');
      case 'withheld':
        if(!m.has('knowledge')&&!m.has('noticeGap'))return reply('incomplete',['先分清我收到过什么，或者两张告知差在哪里，再把结论接到新材料上。'],"此项深层推论必须建立在已核实结论之上：请先确立“已收到完整停宿要求”或“两份告知存在差异”，再搭配另一份原件组合，不能直接用三份原始材料跳过中间核对。");
        if(withheld) return reply('supported',["评估报告我从头到尾都看了。但我没有把原件贴给她们。","你要问为什么……因为那张纸一贴出来，大家当晚就会收拾箱子走人。","以前每次资金差点缺口，我熬一熬全补过去了。这次我也想着，先瞒三天把楼保住再说……"],'确认了知悉与告知之间的差异；这不等于证明她希望伤害发生。','withheld');
        if(gap) return reply('incomplete',["两份写得确实不一样。但你得先确认，我当时签收的究竟是哪一版。"],'告示有省略，但还需要确认她收到完整要求的事实。');
        if(knew) return reply('incomplete',["停宿报告我确实签收了。你现在要核对的，是住客实际看到的那张告示，对吧？"],'收到报告与向住客告知，是两个需要分别核实的事实。');
        return reply('incomplete',["你说我签收的那份，和你说住客没看到的那张，具体是哪两份材料？"],'需要把原要求、签收与实际告知连成证据链。');
      case 'completeInfo':
        if(gap || withheld) return reply('contradicted',["前台那张告示里确实没有停宿要求。你刚才看照片不也看见了吗？"],'两份文本存在关键差异，不能认定完整告知。');
        if(knew || m.has('receipt')) return reply('overreach',["回执是我签的字。可住客到底知不知情，不能直接拿我的签名顶替。"],'她收到报告，不能独立证明住客也得到了完整信息。');
        return reply('incomplete',["你看过奈央拍的那张前台告示照片了吗？"],'需要核实住客实际获得的信息。');
      case 'intent':
        return reply('overreach',["我没把完整报告拿给她们看，这件事我认，不赖别人。","可我从来没想过要让谁受伤！你摊在桌上的这些单据，哪一张写着我是故意的？"],'危险信息的隐瞒与希望事故发生，不是同一个已证实的结论。');
      default:
        return reply('incomplete',['你具体想问哪一句？'],'先选择一个明确的说法。');
    }
  }
  function milestones(facts) {
    const set = new Set(facts);
    return {first: ['oldKeys','freeExit','afterCall'].some(id=>set.has(id)), second:set.has('withheld')};
  }
  root.InquiryEngine = {evaluate,milestones};
})(typeof window !== 'undefined' ? window : globalThis);
