(function(root){
 'use strict';
 const say=(speaker,text)=>({speaker,text});
 const R=(text,portrait)=>portrait?{speaker:'律',text,portrait}:say('律',text),H=text=>say('你',text),Y=text=>say('悠',text),S=text=>say('澄',text),M=text=>say('美帆',text);
 const D={version:'1.10.0',chapter:2,title:'临界',guest:'久世律',storage:'dead-air-chapter02-v1',core:['author','restrained','injury','order','alive','otherRoute','deadline','knowledge','usedLocation','motive','counterfactual','separate']};
 D.volumes=[
  {id:'A',tag:'SIX SECONDS',title:'往前倒六秒',question:'短片从“我来问”开始。前面还说了什么？',desc:'听一遍律带来的原录音，再问悠那时两人在做什么。',facts:['author','restrained','injury','order']},
  {id:'B',tag:'ON HOLD',title:'等一个回电',question:'悠在等谁的电话？',desc:'找到电话两头的人，问清他们当时各自知道多少。',facts:['alive','otherRoute','deadline','knowledge']},
  {id:'C',tag:'SECOND TAKE',title:'再放一遍',question:'对一对悠发出的地址。还有一句，律想重听。',desc:'救援队去的是哪扇门？听完回信，再录一遍那晚的事。',facts:['usedLocation','motive','counterfactual','separate']}
 ];
 D.intro=[
  {tag:'00:46 / BEFORE THE RED LIGHT',title:'“一个人扛住了局面。”',body:[
   '这是你上星期念完信，自己接的一句。印在重播稿上，紧挨着悠的署名。乍一看，倒像是悠写的。',
   '今天傍晚，律在电话里请你把那段短片留着。他想和你一起听。',
   '前台打来内线。'
  ],lines:[R('你好，久世律。前台说你还没吃饭。'),H('啊？'),R('我在楼下买三明治。你吃不吃蛋？')]},
  {tag:'00:53 / A VISITOR',title:'他早到了七分钟。',body:[
   '一个鸡蛋三明治放在了你那份重播稿上。律把蓝色工具包搁在椅子旁，腾出手扶了扶你的话筒。'
  ],lines:[R('底下少了个垫片。你们谁缠的胶带？'),H('我。'),R('……倒也能用。'),H('三明治多少钱？'),R('给杯水就行。常温的，谢谢。')]},
  {tag:'OFF AIR / PLAYBACK',title:'“你把电话打通。我来问。”',body:[
   '八秒放完，音乐一起，镜头切到了救援车。律没看屏幕，一直盯着你推音乐的那只手。'
  ],lines:[R('麻烦你，音乐关一下。'),H('这儿就剪断了。后面还有话？'),R('有。悠在叫我。'),H('他叫你干吗？'),R('……叫我停手。','regret')]},
  {tag:'A / B · OPENING ORDER',title:'先从哪儿讲起？',body:[
   '“我想让你听完。听完你要还想做这期，我跟你一块儿录。”\n你们说好，孩子的名字和原声都不播。',
   'A 面录那一晚的经过，B 面录律自己的故事。播出前还能调换顺序。'
  ],choice:'order'},
  {tag:'LOCAL MONITOR / NOT ON AIR',title:'试音之前',body:[
   '律从包里掏出一支旧录音笔。一小截蓝胶带贴在录音键旁边。'
  ],lines:[H('这支录音笔有些年头了吧？'),R('嗯。我十八岁那年给女朋友录了首吉他曲，就用它。'),R('别按播放，先选文件。'),H('那首还在？'),R('……选最底下那个。'),R('对了，短片里我开口的地方，你往前倒六秒。')]}
 ];
 D.evidence={
  invitation:{title:'上一期的感谢词',label:'LAST PROGRAMME',place:'studio',source:'节目邮箱 / 濑户悠的来信与上期播出稿',lead:'“没有他，那孩子就回不来了。”',paragraphs:['“我外甥女已经回家了。昨天去看她，带了两块蛋糕。第二块本来是我自己的。”','“替我们谢谢那晚赶去泵房的各位。还有久世律，那天陪我去送赎金的朋友。没有他，那孩子就回不来了。”','这封信是为孩子康复和添置救援器材募款写的。上期节目里，你说律“一个人扛住了局面”。'],rows:[['来信人','濑户悠'],['本期来访者','久世律']]},
  cut:{title:'八秒的公开片段',label:'SHARED AUDIO',place:'studio',source:'电台留存 / 募款短片',lead:'“你把电话打通。我来问。”',transcript:[['律','你把电话打通。我来问。'],['剪辑','音乐起，画面切到救援车。']],paragraphs:['律带来了那晚的录音笔，想让你从这句话前六秒开始听。']},
  full:{title:'录音笔里的那一段',label:'CONTINUOUS RECORD',place:'studio',source:'律的录音笔 / 连续录音节选',lead:'短片从第二句开始。',rows:[['22:14:38','两人拦住取钱的人'],['22:18:46','律说“我来问”'],['22:20:08','有人说出门的位置']],transcript:[['悠 · 22:18:40','先别动他。我再打一遍，澄在找。'],['律 · 22:18:46','你把电话打通。我来问。'],['悠 · 22:19:02','律，停。你听见没有？'],['律 · 22:19:06','你倒是说句话啊。'],['接头人 · 22:20:08','南六……西边检修门。不是北边。'],['悠 · 22:20:14','够了，松开。地址我记下了。']],paragraphs:['原文件从交钱前就一直开着。这里摘录了听得清的几句，姓名和联系方式已隐去。']},
  holdNote:{title:'悠当晚发出的消息',label:'MESSAGE / 22:14',place:'lines',source:'濑户悠 / 发给接警联络人的保留消息',lead:'“人抓住了。他跑不了。”',paragraphs:['“我跟律都在。麻烦你们过来接一下。孩子还没找到。”','附图里，接头人已经被按住。照片和消息在同一分钟发出。'],rows:[['发出','22:14:51'],['送达','22:14:53'],['附件说明','未发现武器；等待接手']]},
  phoneLog:{title:'电话里说的“三分钟”',label:'CALLBACK LOG',place:'lines',source:'悠的电话记录 / 澄授权核对',lead:'“给我三分钟，我拿到回报就拨回来。”',transcript:[['澄 · 22:16:10','两个地方都在查。给我三分钟，我拿到回报就拨回来。'],['悠','好。我等你。']],rows:[['回拨开始','22:19:34'],['未接原因','现场通话与争执；随后重拨'],['去电人','杉原澄 / 搜寻联络台']]},
  injuryBill:{title:'交给律的医疗费用页',label:'MEDICAL EXCERPT',place:'studio',source:'双方核对赔偿时共享的诊疗摘页 / 律自带',lead:'腕部骨折，后续仍有感觉异常。',paragraphs:['接头人的初次检查记录为腕部骨折。后续复诊仍记有麻木与握力下降。','律付了一部分钱。复诊那一栏，下一次的日期已经约好了。'],rows:[['当日诊断','腕部骨折'],['后续复诊','感觉异常，继续随访'],['律的确认','“这笔是我的。我没说不认。”']]},
  ransom:{title:'22:06的通话转录',label:'RANSOM CALL',place:'lines',source:'孩子母亲美帆保留的通话 / 授权隐名转录',lead:'孩子回答了那天只有母亲知道的问题。',transcript:[['美帆','下午答应你的是什么？'],['孩子','奶油的。不要草莓。'],['接头人','她还在。你们别再拖。']],paragraphs:['那天下午，美帆答应回家给女儿带一块蛋糕。这事只有她们俩知道。','通话之后到救出之前，家属没有再与孩子直接说上话。']},
  messageStamp:{title:'通话接收与转发时间',label:'DELIVERY TIMES',place:'lines',source:'美帆与悠的消息副本',lead:'律在动手前，已经听过这段通话。',rows:[['22:06:02','家属接到通话'],['22:08:21','转发给悠'],['22:09:03','悠在律身边播放'],['22:18:46','律接过问话']],paragraphs:['悠与律分别确认转发时间。两人的陈述与消息时间一致。']},
  dispatch:{title:'澄的联络台记录',label:'SEARCH DESK',place:'archive',source:'杉原澄 / 搜寻联络记录的授权摘录',lead:'一条路线在问位置，另一条路线也在找。',rows:[['22:16','两处旧泵房被列入排查'],['22:19','设备位置回报尚未完成'],['22:24','回报缩小到南岸区域'],['22:27','另一组拿到旧设施钥匙']],paragraphs:['澄负责联系家属、接警人员和泵房值班员。22:16 通话时，定位还没有回来。','旧图上有两个六号。值班员另附了一张标好方向的图。']},
  searchMap:{title:'两处旧泵房的标注图',label:'TWO POSSIBLE SITES',place:'archive',source:'设施值守提供的标注副本 / 澄转交',lead:'南六与北六都保留旧入口。',rows:[['南六','西侧检修门；当晚确有积水'],['北六','另有一道旧门；不与南六相通'],['从联络点出发','抵达两处需要不同路线']],paragraphs:['接头人后来给出的“南六，西边检修门”，排除了另一处入口。','值班员在两条路的岔口画了个圈。走错路，要一直退回到这里。']},
  cellTrace:{title:'迟到的设备回报',label:'LOCATION RETURN',place:'archive',source:'搜寻联络台 / 与家属共享的结果摘要',lead:'能缩小区域，不能直接指到那扇门。',rows:[['提出查询','22:13'],['回报可用','22:24'],['范围','南岸设施区；仍含多个入口'],['准确门位','未取得']],paragraphs:['图上沿南岸圈了一大片。光是南六这一边就有好几扇门。']},
  waterPhoto:{title:'积水位置与拍摄时间',label:'WATER LINE',place:'lines',source:'救援人员交给家属的现场照片说明 / 美帆转交',lead:'水已经进了下层。',rows:[['照片时间','22:30'],['位置','南六旧泵房下层'],['画面说明','水位接近低台；现场仍在进水']],paragraphs:['美帆不提供孩子的照片，只给出设施与水位的说明。','照片上的水快碰到低台边沿，墙根还在往里渗水。']},
  rescueNote:{title:'救援接回记录',label:'RESCUE / 22:32',place:'lines',source:'美帆保留的接回时间页与救援队说明',lead:'22:32，孩子被带离下层。',rows:[['22:20','联络台转来入口位置'],['22:29','救援人员到达入口'],['22:32','带离下层'],['检查','低体温、脱水；继续治疗']],paragraphs:['带队人写下的入口是“南六旧泵房，西侧检修门”。']},
  coordinates:{title:'悠发出去的地址',label:'THE LOCATION SENT',place:'lines',source:'悠与澄双方保存的同一条消息',lead:'“南六。西边检修门。带撬门工具。”',rows:[['发送','22:20:25'],['接收','22:20:26'],['后续','澄转给到场救援人员']],paragraphs:['两边手机里都留着这条消息。澄在转给救援队时，照抄了悠写的那三个短句。']},
  admission:{title:'补录的后半句',label:'RITSU / NEW TAKE',place:'studio',source:'本次访谈 / 律听过后留下的版本',lead:'“我一直在等他点头。”',transcript:[['你','录音里那句“你倒是说句话啊”，你冲谁说的？'],['律','悠。那时候他举着手，一直拦在我跟前。'],['律','我还在想，都十一年了，怎么连你也……'],['律','取钱那人后来不跟我顶嘴了。有那么几秒，我挺痛快的。'],['你','那会儿你已经知道孩子在哪儿了？'],['律','还没。']],paragraphs:['律听完，把最后的停顿也留了下来。']},
  searchStop:{title:'没有走完的另一条路线',label:'SEARCH REASSIGNED',place:'archive',source:'澄补交的派遣变更与设施值守回条',lead:'拿到具体门位后，原排查被改派。',rows:[['22:24','区域回报可用'],['22:27','另一组取得钥匙'],['随后','按已知位置转向南六'],['未发生','对两个入口按原计划逐一搜索']],paragraphs:['两处入口的排查表上，北六一栏一直空着。值班员把原来的排查单和改派回条一起发给了澄。']},
  medicalWindow:{title:'关于“还剩几分钟”的回信',label:'FOLLOW-UP LETTER',place:'lines',source:'美帆向救援队询问后保留的回信',lead:'“您问，要是再晚几分钟呢？”',paragraphs:['救援队确认当晚存在进水与失温风险，但无法从救出后的体征，精确给出再延误若干分钟就必然死亡的时点。','回信末尾附了一句问候，问孩子最近吃得下饭了没有。']}
 };
 D.inquiries=[
  {id:'uncut',place:'studio',title:'从短片前六秒开始放',source:'律 · 随身的录音笔',requires:[],read:['cut'],gives:['full'],lines:[
   H('悠让你停手。那会儿你在干什么？'),R('我在打那个来收钱的人。','regret'),H('钱已经给他了？'),R('给了。孩子在哪儿，他一个字都不肯说。'),R('我当时想，他再不开口，我们上哪儿找她去？','defensive'),
   H('这支笔从什么时候开始录的？'),R('出门就开着。悠怕万一报了个地址，谁也没记住。'),
   H('怎么有三个文件都叫“返场”？'),R('我们头一回演出。音箱坏了，鼓手一个人敲了五分钟，就等悠从后门把那卷蓝线递进来。','relaxed'),
   R('……就这条。你把耳机戴上，左边那声有点轻。')
  ]},
  {id:'yuuHold',place:'lines',title:'打给悠，问交完钱以后发生了什么',source:'濑户悠 · 上期来信人',requires:[],read:['full'],gives:['holdNote','phoneLog'],lines:[
   Y('喂，律？我那只车灯你带来没？'),R('带了。你先跟人家打个招呼。','relaxed'),
   Y('啊，接通了？……晚上好。'),H('晚上好。上周的信是我念的。有件事想跟你对一下。'),
   H('你喊他停手那会儿，收钱的人还在跑吗？'),
   Y('早不跑了。钱一到手他就想溜，我们俩把他按住了。我还腾了只手给接警那边发消息。'),
   R('你说要再打个电话，是给他们？'),Y('给澄。你等我找找……有了，消息跟通话记录一块儿发给你们。')
  ]},
  {id:'injuryAsk',place:'studio',title:'问律，后来有没有再见过那个人',source:'律 · 录音室',requires:['restrained'],gives:['injuryBill'],lines:[
   H('后来你还见过收钱那个人吗？'),R('见过。谈赔偿。','defensive'),
   H('伤在哪儿？'),R('手腕，骨折。上回复诊还说麻，拧瓶盖都费劲。'),
   R('单子我带了。你要是问我赔了钱是不是就算了……'),H('我想问能不能看一眼。'),
   R('……行。我又抢答了。名字我挡住了。','regret')
  ]},
  {id:'lifeLead',place:'lines',title:'那晚最后一次听到孩子说话，是什么时候？',source:'悠 · 经孩子的母亲美帆同意',requires:['injury','order'],gives:['ransom','messageStamp'],lines:[
   Y('我姐接的。后来我把电话里那几句放给律听，车都没熄火。'),
   R('“奶油的。不要草莓。”'),Y('对。'),H('你还记得这么清楚？'),
   R('她说完以后，后面像是有个什么声音。我们把车关了，又放了好几遍。','regret'),
   Y('连空调都关了。也没听出来在哪儿。'),
   Y('我姐说能给你们看文字。等下，时间也截给你。')
  ]},
  {id:'desk',place:'archive',title:'接通杉原澄，那三分钟在等什么？',source:'杉原澄 · 悠当晚联系的搜寻联络人',requires:['alive'],read:['phoneLog'],gives:['dispatch','searchMap'],lines:[
   H('澄，当时你跟悠说，给你三分钟。'),S('嗯，三分钟我再打给他。后来那通没接起来。'),
   H('那时查到哪儿了？'),S('手头有张老图。我问值班的，六号泵房怎么走。他问我，哪个六号？'),
   R('……那会儿你怎么没说有两个？'),S('我跟悠说了有两个地方。南边一个，北边一个。你们看图吧，我连那晚的记录一起发。')
  ]},
  {id:'trace',place:'archive',title:'问澄，等的定位后来到了吗？',source:'澄 · 联络台的查询回报',requires:[],read:['dispatch'],gives:['cellTrace'],lines:[
   S('到了，十点二十四。就在这页。'),H('这整个圈都是？'),S('嗯。北边可以不去了。要说具体进哪扇门，还得一扇一扇看。'),
   R('知道在南边你倒是早说啊。','defensive'),S('我十点二十四才看到，律。'),R('……对。','regret')
  ]},
  {id:'water',place:'lines',title:'问美帆，孩子接回来时怎么样',source:'美帆 · 女孩的母亲',requires:['alive'],gives:['waterPhoto','rescueNote'],lines:[
   H('上周的节目，孩子也听了？'),M('在家听的。她听完还问我，妈妈，舅舅那天没去吗？'),
   R('……悠，你没跟我说。','regret'),Y('她还小。跟她说那些干吗。'),
   M('他那天回来手一直抖，钥匙都插不进去。后来写信倒好，自己的事一个字没写。'),
   H('孩子现在怎么样？'),M('有精神嫌药苦了。刚抱出来那会儿，冻得话都说不全。'),
   M('救援队给了我一页接回记录，还有张拍水位的照片。照片里有孩子，我把底下那段说明抄给你吧。')
  ]},
  {id:'sent',place:'lines',title:'跟悠和澄核对那条地址',source:'悠与澄 · 两部手机里的同一条消息',requires:['knowledge','deadline'],gives:['coordinates'],lines:[
   Y('南六。西边检修门。带撬门工具。你那边也是三句吧？'),
   S('对。二十六秒收到，我原样转给队里了。'),H('悠这边是二十五秒。'),
   Y('打到“西”我按错了两回。手抖得厉害。'),
   R('我就在你旁边。','regret'),Y('嗯，你还把手机亮度给我调高了。')
  ]},
  {id:'why',place:'studio',title:'请律听一遍你写的串词',source:'律 · 录音室',requires:['usedLocation'],gives:['admission'],lines:[
   H('我试着念一段。你听听。'),H('“悠叫他停手。律又催了收钱的人一句，你倒是说句话啊。”'),
   R('等下。后半句。','defensive'),H('我听错了？'),R('字没错。我是冲悠说的。'),
   H('可他刚跟你说完话。'),R('对啊。翻来覆去就一个“停”。','defensive'),
   H('那你想听他说什么？'),R('……“行，听你的。”','regret'),
   R('我抬头看他。他手还举在那儿。就点一下头，有那么难吗。','regret'),R('录音还开着吗？后面这点也录上。','regret')
  ]},
  {id:'untried',place:'archive',title:'查另一组最后去了哪儿',source:'澄 · 搜寻联络台',requires:['usedLocation'],gives:['searchStop','medicalWindow'],lines:[
   S('找到了。北六这格是空的。'),H('没去？'),S('门都问出来了，当然先往那儿赶。'),
   H('如果照原计划走呢？'),S('那得先说好往哪边走。你现在看着这张图，肯定先挑南边。'),
   S('美帆也问过，还能不能再晚几分钟。她托我把救援队的回信转给你。')
  ]}
 ];
 const fact=(id,volume,title,body,positive,negative,recipes,reply)=>({id,volume,title,body,positive,negative,recipes,reply});
 D.facts={
  author:fact('author','A','短片剪掉了悠让律等一等的那句话','上周播出的“我来问”，前面还有一句。悠说，“先别动他。我再打一遍，澄在找。”',1,1,[['cut','full']],[
   H('你给剪片子的那份，从哪儿开始的？'),R('从头。悠在车里咳嗽那两声都有。'),H('成片呢？'),R('上礼拜才听见。店里来了个客人，非放给我听。')
  ]),
  restrained:fact('restrained','A','动手问地址前，人已经被按住了','十点十四分，悠发出一条消息，“人抓住了。他跑不了。”快四分钟后，律才说要自己问。',0,2,[['holdNote','full']],[
   H('中间差了快四分钟。你们就在那儿等？'),Y('嗯。律问了我好几次，手机开声音没有。'),R('你有回听演出，开了静音，两天没关。','defensive'),Y('十年前的事你倒是记得清楚。')
  ]),
  injury:fact('injury','A','问话时造成的腕伤至今没好','收钱的人在这次逼问中手腕骨折。复诊时，手还在发麻，握力也没有恢复。',0,2,[['injuryBill','full']],[
   H('我得跟你确认一下。伤是拦他的时候弄的，还是后来问地址的时候？'),R('后来。','regret'),R('拦住他的时候，他两只手都好好的。','regret')
  ]),
  order:fact('order','A','悠叫停时，律听见了','律说，他听见了悠喊停。他还是接着问了下去。',0,1,[['author','restrained']],[
   H('悠，信里为什么没写这一段？'),Y('那封信是给孩子筹钱的。我怕大家看完光顾着吵架。'),
   R('你当时要是跟我说一声……'),Y('我说了。'),R('我是说你写信的时候。','defensive'),
   Y('哦。'),R('……那天晚上你喊我，我听见了。','regret')
  ]),
  alive:fact('alive','B','交钱前，律就听过孩子的声音','十点零六分，女孩的母亲美帆在电话里问女儿，下午约好了什么。“奶油的。不要草莓。”三分钟后，悠在车里把这段放给了律听。',2,0,[['ransom','messageStamp']],[
   H('她说的是蛋糕？'),Y('嗯。你给她买带草莓的，她拿小勺一个个挖出来。'),R('搁我碟子里。','relaxed')
  ]),
  otherRoute:fact('otherRoute','B','说好三分钟后回电，搜寻还在继续','十点十六分，负责联络的杉原澄答应三分钟后回电话。当时南北各有一处泵房要查，定位还没回来。',0,1,[['dispatch','cellTrace'],['phoneLog','cellTrace']],[
   H('要是十点十九分那通电话接起来，你会跟悠说什么？'),S('我想问他，听没听见有人说南边还是北边。'),Y('我还当你那会儿已经找着了。')
  ]),
  deadline:fact('deadline','B','人救出来前两分钟，水还在涨','救援人员拍下水位时，水快漫到低台上了。两分钟后孩子被抱出来，已经出现了低体温和脱水。',1,0,[['waterPhoto','rescueNote']],[
   H('这张照片，律，你当时看过吗？'),R('第二天才看到。'),M('他看了半天，问我那台子有多高。'),R('她那么小。','regret')
  ]),
  knowledge:fact('knowledge','B','律知道有人在找，没等到回电就动了手','律听过孩子的声音，也知道澄还在找。他怕再等下去，哪怕只多等几分钟，孩子也会出事。',1,1,[['alive','otherRoute','deadline']],[
   H('你说“我来问”，到澄回电话，中间还差四十八秒。'),
   R('四十八秒。','defensive'),H('你想过再等——'),
   R('四十八秒是你现在掐着表算出来的！','angry'),R('等四十八秒，然后呢？她要是还没找着，我再等多久？！','angry'),
   Y('律。'),R('你就一点都不急吗？！','angry'),Y('那是我外甥女，律。'),
   R('……对不起。','regret'),R('麻烦把我刚才打断的那句再问一遍。','regret'),
   H('你想过再等等吗？'),R('想过。我不敢。','regret')
  ]),
  usedLocation:fact('usedLocation','C','救援队走的是接头人说的那扇门','十点二十分，接头人说出“南六，西边检修门”。十七秒后，悠发出地址。救援队就是从那里进去的。',2,0,[['full','coordinates','rescueNote']],[
   Y('这儿别写“家属提供地址”。我就是把地址发出去的那个。'),H('你想怎么写？'),Y('谁问出来的就写谁。'),R('……悠。','regret'),Y('干吗？'),R('没事。')
  ]),
  motive:fact('motive','C','“你倒是说句话啊”是律对悠说的','“你倒是说句话啊。”我起初以为律在催接头人。律说，那句话是对悠说的。他想听一句“行，听你的”。那个收钱的人不再顶嘴时，地址还没问出来。律说，有那么几秒，他觉得痛快。',0,2,[['admission','full']],[
   H('你说痛快。那一段要是播出去，可能有人听到这儿就关了。'),
   R('我知道。','regret'),H('要重录吗？'),R('我要是再说一遍，准得给自己挑个好听的词。','regret'),R('就这遍吧。')
  ]),
  counterfactual:fact('counterfactual','C','另一组改了道，原来的路线没走完','另一组拿到钥匙时，地址已经有了。两处入口原本要挨个查，后来人手都往南六去。再晚几分钟会怎样，救援队也给不了确切的答复。',0,0,[['searchStop','medicalWindow','otherRoute']],[
   H('你看这句。“再等下去，她肯定就没命了。”'),R('我说的？'),H('嗯。'),R('……把肯定划了吧。','regret'),R('我现在想起来，还是怕。','regret')
  ]),
  separate:fact('separate','C','悠写信道谢，也确实叫过律停手','悠后来给我们写了感谢信。今晚他还说，要是回到那一刻，他照样会拦。',1,1,[['injury','motive','counterfactual']],[
   H('悠，信里那句谢谢，你还想留吗？'),Y('留啊。'),Y('我会谢你，也会拦你。一直都是。'),
   R('我以前觉得这两句互相打架。','regret'),Y('是你一听后一句，就把前一句当没听过。'),
   R('……散场别走。你车灯我修好了。','relaxed'),Y('多开一会儿再试。上回你也说修好了。')
  ])
 };
 D.claims=D.volumes.flatMap(v=>v.facts.map(id=>({id,volume:v.id,text:D.facts[id].title}))).concat([
  {id:'onlyThreat',volume:'A',text:'手腕是在拦人逃跑时伤的',wrong:'injury',reply:[R('拦他那阵没受伤。你往后听。')]},
  {id:'friendOrdered',volume:'A',text:'悠让律接手逼问',wrong:'order',reply:[Y('把音量拧大点。头一个字是“先”，后面是“别动他”。')]},
  {id:'certainDeath',volume:'B',text:'当时已经知道再等三分钟孩子就会死',wrong:'deadline',reply:[R('那会儿我是真怕。三分钟是澄说的，她说的是回电话。')]},
  {id:'certainRescue',volume:'B',text:'照原来的找法，肯定来得及',wrong:'otherRoute',reply:[R('你凭什么说一定？我们等的时候，你在哪儿？','angry'),Y('律。人家在问记录。'),R('……好。你问的是当时知道什么，我又在问你站哪边。','regret'),S('我那时连门在哪儿都不知道。你别替我答应。')]},
  {id:'noRescueMotive',volume:'C',text:'律一心只想出气，根本没想过救人',wrong:'motive',reply:[Y('我也气他。可他真的把声音翻了一遍又一遍，找那扇门。那不是演给你看的。')]},
  {id:'savedMeansClean',volume:'C',text:'能救到孩子的办法只有这一种',wrong:'counterfactual',reply:[R('这句我以前会接。现在先别替我接。我们没把另一条路走完。')]}
 ]);
 // Pending questions describe the gap in the tape. The proposed answers appear after the relevant source is read.
 D.questions={
  author:['短片的上一句是什么？','full'], restrained:['那时收钱的人还跑得了吗？','holdNote'],
  injury:['收钱的人后来怎么样了？','injuryBill'], order:['两个人隔得那么近，律听清了吗？','holdNote'],
  alive:['家里最后一次听到孩子说话是几点？','ransom'], otherRoute:['澄那通电话在等什么？','dispatch'],
  deadline:['救援人员进门时看见了什么？','waterPhoto'], knowledge:['律接过问话时，已经知道多少？','rescueNote'],
  usedLocation:['发出去的地址和救援记录对得上吗？','coordinates'], motive:['有一句串词还要和律对一遍。','admission'],
  counterfactual:['原先的排查后来怎样了？','searchStop'], separate:['写信的人还想留哪几句？','admission']
 };
 for(const c of D.claims)c.revealAfter=c.id==='friendOrdered'?'full':D.questions[c.wrong||c.id][1];
 D.episodes=[
  {id:'band',age:16,title:'返场',tag:'SOUND CHECK',sources:['lifeBand','lifeBandVoice'],min:0,question:'为什么节目单上有两次“再来一遍”？',answer:'work',
   options:[['obey','大伙儿都得听律的，没人敢笑他。'],['work','律修好了音箱，也带着全队起错了拍。'],['always','演出顺利，说明他从来没出过错。']],
   positive:'十六岁那场演出，吉他音箱哑了。律蹲在台边修，悠提着一卷蓝线从后门跑了进来。',
   negative:'十六岁那次返场，律把拍子数错了。他数得太响，连鼓手都跟着他错。',
   both:'十六岁那场演出，吉他音箱哑了。律蹲在台边修，悠提着一卷蓝线从后门跑了进来。好容易出了声，律又把拍子数错了。全乐队跟着一起错。',
   lines:[H('你跟悠什么时候认识的？'),R('十六。他翻后门进来看我们演出。','relaxed'),Y('你叫我送线。前门要买票。'),R('对，蓝的那卷。我那把吉他往音箱上一插，半点声都没有。'),H('后来修好了？'),Y('修好了。他手一抬，给大家数拍。你听这个。'),R('……这段你还没删啊。','relaxed')],
   documents:[
    {title:'折在节目单里的器材页',source:'悠的旧节目夹',lead:'“返场，律数四拍，鼓进。”',paragraphs:['十六岁那年，律给乐队弹吉他。开演前音箱没声，悠回去取了卷备用线。','节目单背面写着“再来一遍”。下边又有人添了一行，“这回让鼓手自己数”。']},
    {title:'台下录的两次返场',source:'悠的手机备份 / 律同意节选',lead:'“一、二——”第三声被笑声盖住了。',paragraphs:['第一次是观众要听返场。第二次是律起错了拍，全队跟着错。他自己笑得最响。','后来人都走光了，律还蹲在台边收线。悠等他一起去吃夜宵。']}
   ]},
  {id:'breakup',age:18,title:'最后二十秒',tag:'HOME RECORDING',sources:['lifeChat','lifeChatVoice'],min:0,question:'送出去的那首曲子，为什么还多录了二十秒？',answer:'both',
   options:[['owed','发给一个人，就等于答应让大家听。'],['both','她把私下说的话转了出去，他也一直在劝她改志愿。'],['fake','律从没告诉过她自己舍不得。']],
   positive:'十八岁毕业那年，律给女朋友录了一首吉他曲。弹完以后，他对着录音笔，终于说了句“我舍不得你走”。',
   negative:'十八岁那年，女朋友想去外地读书。律回了句“行啊”，又连发十四条消息，细数留在本地有多好。',
   both:'十八岁那年，女朋友想去外地读书。律一口气给她发了十四条消息，讲留在本地有多好。最后，他给她录了首吉他曲。弹完，他才说出“我舍不得你走”。',
   lines:[H('那首吉他曲，后来给她听了吗？'),R('给了。还给半个班听了。','defensive'),H('在毕业典礼上？'),R('她转到群里了。可能没听到最后吧。'),R('弹完以后我还说了点话。第二天进教室，后排有人学我说。','regret'),H('要关掉话筒吗？'),R('不用。歌别放就行。那句话我自己说。','regret')],
   documents:[
    {title:'毕业那年六月的聊天',source:'律的聊天备份 / 仅摘录本人发言',lead:'“行啊，想去就去呗。”',paragraphs:['十八岁，填志愿前两天。接下来的十四条消息里，律发了本地学校的专业、学费，连从她家到校门口坐几路车都查好了。','夜里又发去一个录音文件。第二天，班级群里出现了她转发的同一个文件。']},
    {title:'拨过两下空弦以后',source:'律口述 / 原曲未交给电台',lead:'“你戴耳机听。最后那点儿声音小。”',paragraphs:['曲子结束后，律拨了两下空弦，停了好久才说“我舍不得你走”。那二十秒是特地留给她的。','后来两人分开。再给谁发语音，他都先从头听到尾，常常听完就删了，改打字。']}
   ]},
  {id:'repairs',age:23,title:'欠一顿饭',tag:'REPAIR TICKET',sources:['lifeRepair','lifeRepairVoice'],min:1,question:'悠的电脑修好以后，为什么又给律打了一通电话？',answer:'help',
   options:[['mask','律从来没有帮过悠。'],['help','他救回了数据，也擅自替悠换了系统。'],['saint','悠事先答应过重装系统。']],
   positive:'二十三岁那年，悠把咖啡洒进电脑。两人正闹别扭，律照样替他救回了硬盘里的东西。',
   negative:'二十三岁修电脑那回，律嫌悠的系统太旧，没打招呼就给换了。悠开机以后连自己的桌面都没认出来。',
   both:'二十三岁，悠的电脑泡了咖啡。两人正闹别扭，律照样把数据救了回来。悠开机一看，系统也换了。这个可没人问过他。',
   lines:[H('维修单这儿怎么写着“再倒一回就自己买新的”？'),R('他第三回了。','relaxed'),Y('我付钱了。'),R('我退了。你看下一行。'),H('“不收。下次带饭。”'),R('也没带。'),Y('我去了。你在楼顶，耳机开那么响，我敲了半天门。')],
   documents:[
    {title:'二十三岁的维修存根',source:'律的柜台存根',lead:'电脑、合成器、掌机，还有一只修了两次的电饭锅。',paragraphs:['维修单上有几笔工钱画了圈，旁边写着欠几顿饭。悠那台电脑的硬盘当天就救回来了。','那阵子两个人在冷战。悠把电脑放在店门口就走了。']},
    {title:'退回来的转账',source:'悠的转账记录和补访',lead:'“屏幕一亮，我还以为拿错了。”',paragraphs:['材料费也退了。悠打电话问为什么换掉整个系统，律说原来那套他早就看不顺眼。','饭到底送没送到，两个人到今天还各说各的。']}
   ]},
  {id:'fight',age:25,title:'两年',tag:'THE LONG LEASE',sources:['lifeFight','lifeFightVoice'],min:3,question:'两份设备租约，悠算错了哪一笔？',answer:'disagree',
   options:[['ignorant','悠连费用都没算就拒绝了。'],['disagree','悠算过费用，仍想随时退租。'],['wrong','律算出来的价格更高。']],
   positive:'二十五岁，律和悠为租设备吵了一架。第二天律先去道歉，顺手还把悠的器材箱修了。',
   negative:'二十五岁那次租设备，悠说不想一签两年。律把同一笔账给他算了三遍，最后拍了桌子。',
   both:'二十五岁租设备，悠不愿一签两年。律给他算了三遍能省多少钱，算到最后拍了桌子。第二天律上门道歉，悠的器材箱也修好了。合同没签。',
   lines:[Y('我不是没听懂。我就是不想签两年的约。'),R('一共能省——','defensive'),Y('现在还算？'),R('……不算了。','relaxed'),H('后来谁先找谁？'),R('我。去他家还箱子。'),Y('我在门口听他拉了好几下拉链才敲的门。')],
   documents:[
    {title:'两份租用方案',source:'悠留下的报价纸',lead:'两个人算出来的差价分毫不差。',paragraphs:['二十五岁。律选的两年长约便宜得多。悠圈出来的是另一份合同上的“随时可退”。','纸背上是律的演算，算了三遍。争到后来他只问悠，“我跟你说了多少遍了，你到底听没听？”']},
    {title:'第二天的消息',source:'律发给悠的短信和悠的补访',lead:'“我到你家楼下了。昨晚冲你吼，对不起。”',paragraphs:['箱子送回来时，旧拉链已经换掉了。悠没有签两年长约。','直到今晚，律仍能报出签那张合同能省下的数。']}
   ]},
  {id:'flood',age:26,title:'店门口的水',tag:'AFTER THE RAIN',sources:['lifeFlood','lifeFloodVoice'],min:4,question:'那张只拍了水的照片，悠是怎么看懂的？',answer:'return',options:[['surrender','肯来帮忙，就说明他终于服了律。'],['return','他们仍有分歧；悠不计前嫌来帮忙，关系不必先决出胜负。'],['debt','得过帮助，律从此必须服从悠的所有判断。']],positive:'二十六岁，修理铺进了水。悠收到照片，十七分钟后带着泵赶到。两人抬走了最重的那口箱子。',negative:'二十六岁那次店里进水，律宁肯泡在水里给悠发句“看热闹的现在能来了”，也不肯开口说帮个忙。',both:'二十六岁，修理铺进水。律给悠发了张照片，“看热闹的现在能来了。”十七分钟，悠带着泵到了。',lines:[H('店进水那天，你最先给谁打电话？'),R('谁也没打。怕被人说“早让你换地方”。'),Y('他给我发了张水位图，说“看热闹的现在能来了”。'),R('你来得倒快。'),Y('我带了泵。没带认错书。'),R('最重那口箱子他先抬的。我过去搭了把手。')],documents:[{title:'店门口的水位照',source:'律与悠的聊天备份 / 26岁',lead:'“看热闹的现在能来了。”',paragraphs:['店里进水。律不肯直接开口求助，只发去一张照片。悠当时仍与他为合租方案闹别扭。','十七分钟后，悠带泵到店。另有两个朋友来搬设备。']},{title:'搬完设备后的语音',source:'悠保留的私人语音 / 双方同意使用转录',lead:'“你那台重的先放我家。别半夜再搬一遍。”',paragraphs:['悠没有借这次帮忙要求律承认合租方案错误。律也没有把这次帮助当成对方终于同意。','后来两人各有一套租用办法；重要设备仍会互相借用。']}]},
  {id:'draft',age:27,title:'明早再看',tag:'DRAFTS',sources:['lifeDraft','lifeDraftVoice'],min:6,question:'律为什么把写好的话在备忘里搁一夜？',answer:'real',options:[['fake','有良知的人不可能真从别人的不幸里感到快意。'],['crime','有恶念就能证明他当晚的一切都只为伤人。'],['real','恶意与克制都真实；那晚的行动还要用当晚材料核实。']],positive:'现在律二十七岁。有些话打好了，他会先搁一晚。天亮了再读，多半就删了。',negative:'二十七岁的律告诉我，有时看到人倒霉，他会先觉得痛快。那个人甚至没招惹过他。',both:'现在，律二十七岁。有时候别人倒霉，他会觉得痛快，哪怕人家从没招惹过他。他把想说的刻薄话写进备忘，留到天亮，再一条条删掉。',
   lines:[H('你每次生气都把话往备忘里写？'),R('以前在聊天框里写，手滑过一回。','defensive'),H('都是跟你吵过架的人？'),R('有个连我是谁都不知道。看他倒霉，我还挺高兴的。'),H('后来呢？'),R('后来就觉得自己挺恶心的。关了手机，去干点别的。','regret')],
   documents:[{title:'27岁的一页私人备忘',source:'律主动提供 / 仅保留本人内容',lead:'“先别发。明早再看。”',paragraphs:['备忘里留着几段没有发送的恶毒话。律承认有些对象并未伤害过他，短暂的快意也不是伪装。','他把这些话留到第二天再看，删去发泄内容，没有按这些念头去伤害对应的人。']},{title:'律对备忘的说明',source:'本次访谈 / 归属于本人自述',lead:'“忍住不做，和从来没想过，不是同一回事。”',paragraphs:['律不肯透露那些人的名字。你问他，为什么连没按下发送键的那几句也要留到第二天。','“晚上看还觉得自己骂得挺漂亮的。早上就看不下去了。”']}]}
 ];
 for(const ep of D.episodes)ep.documents.forEach((d,i)=>{D.evidence[ep.sources[i]]={...d,label:i?'FOLLOW-UP VOICE':'LIFE ORIGINAL',place:'portrait',episode:ep.id};});
 D.connections=[
  {id:'skill',pair:['band','repairs'],title:'音箱和那台电脑',answer:'both',options:[['all','悠不愿意再让律碰他的东西。'],['both','悠说，东西坏了找律最省心。修完以后得看看他还顺手改了什么。'],['obey','律替人修东西前总会先问过本人。']],note:'悠放心让律接手，有时也得拦着他别多干。'},
  {id:'trust',pair:['breakup','fight'],title:'十四条消息，三遍账',answer:'recognition',options:[['recognition','律说自己只想把道理讲清楚。可他总得听到对方说“行”，才肯讲完。'],['fate','悠从没看过那份报价。'],['nobody','两次争执都是因为对方没看懂。']],note:'他想听的那句答复，常常从一开始就定好了。'},
  {id:'restraint',pair:['flood','draft'],title:'发出去的，留下的',answer:'practice',options:[['clean','悠每次都能让律打消坏念头。'],['doomed','每一句刻薄话都等着有人来帮他。'],['practice','那条让悠来看热闹的消息，悠听出了求助。另外一些话，律知道发出去真能伤人，留到了第二天。']],note:'很相似的口气。有的话悠接得住，有的话律自己也不愿意发出去。'}
 ];
 // Only for a cut that actually includes all six memories and all three connections on both sides.
 D.completeLife=[
  '问悠怎么认识律的，他说，十六岁，走的后门。前门要买票，他是来送线的。台上吉他音箱坏了，律正蹲在地上修。好容易出了声，律一抬手，领着整支乐队起错了拍。',
  '过了两年，律又录了首吉他曲，送给要去外地念书的女朋友。他发了十四条消息，讲本地的学校有多好。“我舍不得你走”这几个字，藏在琴声停下以后的二十秒里。第二天，连那二十秒也传到了班级群。',
  '悠倒是很会听律说话。有回修理铺进水，律给他发了张照片，说看热闹的可以来了。十七分钟后，悠带着泵到了。那阵子他俩还在闹别扭。为租设备的事，律把账算了三遍，没等到悠说一声“行”，拍了桌子。第二天去道歉，还把人家的器材箱修了。',
  '悠说，找他修电脑也一样，数据保得住，系统就难说了。上回洒了咖啡，抱回来一看，律嫌旧，顺手给换了。',
  '今天律还给我看了几条没发出去的消息。他说，有时看见别人倒霉，心里会先高兴一下。那人没招他，也会。那些话他都留一晚，等天亮再删。'
 ].join(' ');
 D.social=[
  {id:'mic',title:'这支话筒真的会坏？',min:0,lines:[H('所以垫片还缺吗？'),R('缺。你一直不动它，今晚也能用。'),H('那你刚才那么严肃。'),R('习惯。看见歪的东西，嘴比手快。'),H('你朋友都受得了？'),R('有的直接把我静音。设备还是寄过来。')]},
  {id:'music',title:'还弹吉他吗？',min:1,lines:[R('偶尔。晚上得戴耳机，楼下有个小孩睡得早。'),H('那现在在哪儿排练？'),R('排不齐了。鼓手上夜班，贝斯搬走了。'),R('上星期倒是收到他一段贝斯。说是新写的，让我接着弹。'),H('接了吗？'),R('接了四版。没好意思发。')]},
  {id:'tea',title:'给悠也留一杯？',min:3,lines:[H('悠过来拿车灯。给他也留水？'),R('给热的。他每次都说不渴，来了又喝我的。'),H('你们刚才还在吵。'),R('跟他喝不喝水有关系吗？'),H('没有。'),R('……我知道你在笑什么。')]},
  {id:'late',title:'今晚回去还开店吗？',min:7,lines:[R('得给人送台电脑。说好昨天送，拖到现在。'),H('你那店楼顶能上去？'),R('能。以前一吵架我就抱着琴上去。底下的人以为我在练琴。'),H('其实呢？'),R('有一回吧，坐到天快亮，才发现拨片还在楼下。')]}
 ];
 D.endingReplies={
  good:[R('你要这么说，是你的话。'),H('怎么了？'),R('……这回别把最后一句单剪出去。上回我在店里，光那八秒听了有十来遍。')],
  bad:[R('下回再有人管你要那八秒……','defensive'),H('怎么了？'),R('把今天这盘给他吧。','regret'),R('最后那句也留着。')],
  objective:[R('有几段听着还是难受。','regret'),H('想再核对一遍？'),R('不用。带子给我也拷一份。'),Y('我来拿。车灯修好没？'),R('早修好了。来吧。','relaxed')],
  summary:[R('没放进这版的，先留着。'),H('嗯。录音笔你带走，台里还存着一份。'),R('下回接着录，你提前给我打电话。我好把店关早一点。')]
 };
 D.lyrics=[
 ['Verse 1','I wake up mad at my own face','Same room, same stain, same taste','Hands in my pockets, stones in my throat','I smile for the crowd, then I choke','My name feels borrowed','My skin feels wrong','I keep on running',"Where I don’t belong"],
 ['Pre-Chorus','Too tight','Too loud','Pinned to the wall','Too proud','I bite down hard',"I don’t break clean",'I hate the mirror','And what it sees'],
 ['Chorus',"I’m sick of my skin","I’m sick of my name","I’m sick of the cage",'I made, I made',"I’m still here, I’m still here",'Biting the chain',"I’m sick of my skin","I’m sick of my name"],
 ['Verse 2','They hand me plans like a loaded gift','I nod, then I let the whole thing drift','Every bright promise turns to dust','Every yes I said turns to rust','I feed the doubt','I wear it out','A house full of noise',"And none of it’s mine",'I kick at the walls','I spit at the frame','If I burn this place','Would it feel the same?'],
 ['Pre-Chorus','Too tight','Too loud','Pinned to the wall','Too proud','I bite down hard',"I don’t break clean",'I hate the mirror','And what it sees'],
 ['Chorus',"I’m sick of my skin","I’m sick of my name","I’m sick of the cage",'I made, I made',"I’m still here, I’m still here",'Biting the chain',"I’m sick of my skin","I’m sick of my name"],
 ['Bridge','If I had a clean way out',"I’d take it now",'But I know my shadow','Would follow down','So I bare my teeth','At the fading light','And drag my ghosts','Through the night'],
 ['Final Chorus',"I’m sick of my skin","I’m sick of my name","I’m sick of the cage",'I made, I made',"I’m still here, I’m still here",'Biting the chain',"I’m sick of my skin","I’m sick of my name"]
 ];
 root.ChapterData=D;root.Chapter02Data=D;
})(typeof window!=='undefined'?window:globalThis);

