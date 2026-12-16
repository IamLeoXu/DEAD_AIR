const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(path.resolve(__dirname,'../../assets_all/workspace_history/work/v14-node/node_modules/playwright'));
const project=path.resolve(__dirname,'..'),root=path.resolve(process.argv[2]||project),out=path.resolve(__dirname,'../validation/ritsu');fs.mkdirSync(out,{recursive:true});

async function mount(page,prev=false){
 const action=async id=>page.locator('[data-action="'+id+'"]').first().click();
 if(prev){await page.reload();await action('continue')}
 else {await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.locator('.home').waitFor();await page.evaluate(k=>{const s=Vault.current();s.intro=true;Route.open(s,'koharu');Ledger.accept(s,'koharu',k,AirConfig.legacyTitles.koharu);Route.finish(s,Ledger.latest(s,'koharu'));s.guides={};return Vault.store()},JSON.parse(fs.readFileSync(path.join(project,'validation/koharu/objective.json'),'utf8')));await action('new');await action('unfold');await action('accept')}
 await page.locator('#loading[hidden]').waitFor({state:'attached'});
 return page.frames().find(f=>f.url().includes('/ritsu/index.html'));
}
async function exportGame(p,file){
 const line=await p.evaluate(()=>{const s=Vault.current();Ledger.parse(JSON.stringify({format:'dead-air-station',slot:s}));return {...s,states:{ritsu:s.states.ritsu},logs:s.logs.filter(r=>r.guest==='ritsu')}});
 fs.writeFileSync(path.join(out,file+'.json'),JSON.stringify({format:'dead-air-station',slot:line}));
}
const checks=[],errors=[],failed=[],requested=[],check=(name,v)=>{assert(v,name);checks.push(name);console.log(name);};let active=null;
const state=p=>p.evaluate(()=>window.Chapter02Game.getState());
async function shot(p,name){await p.page().screenshot({path:path.join(out,name+'.jpg'),quality:77,animations:'disabled'});}
async function close(p,id){if(await p.locator('#'+id).evaluate(e=>e.open))await p.locator('[data-close="'+id+'"]').first().click();}
async function talk(p){for(let i=0;i<100&&await p.locator('#conversation').evaluate(e=>e.open);i++){const s=await state(p);if(s.talk?.lines[s.talk.index].portrait==='angry')await shot(p,'angry');if(s.talk?.effect?.inquiry==='why'&&s.talk.index===3)await shot(p,'take-two');await p.locator('#conversationNext').click();}if(await p.locator('#viewer').evaluate(e=>e.open))await close(p,'viewer');if(await p.locator('#guideDialog').evaluate(e=>e.open))await p.locator('#guideNext').click();}
async function visit(p,id,asking=false){
 const row=await p.evaluate(({id,asking})=>{
   const s=window.ChapterGame.getState(),desk=window.CaseDesk;
   return (asking?desk.interviews(s):desk.unread(s)).find(x=>x.id===id);
 },{id,asking});
 assert(row,'missing visible direction '+id);
 await p.locator('[data-layer="'+row.layer+'"]').click();
 await p.locator('[data-location="'+row.place+'"]').click();
 await p.locator('#hotspots ['+(asking?'data-inquiry-step':'data-evidence')+'="'+id+'"]').click();
}
async function read(p,id,portrait=false){if(portrait)await p.locator('[data-portrait-read="'+id+'"]').first().click();else await visit(p,id);await close(p,'viewer');}
async function cue(p){await p.locator('#rundownRead').click();check('CUE沿用01的节目段落版式',await p.locator('#radioScriptBody>article>span').count()>0&&await p.locator('#radioScriptBody .script-line small').count()===0);await shot(p,'cue');await p.locator('#radioScriptConfirm').click();}
async function broadcast(p,kind){
 await p.locator('[data-ending="'+(kind==='summary'?'zero':kind)+'"]').click();await p.page().locator('[data-action="freq:1079"]').click();await p.page().locator('#goLive').click();await p.locator('#radioScene[data-kind="broadcast"]').waitFor({state:'visible'});
 check('专用播出页面而非人物对话 '+kind,!await p.locator('#conversation').evaluate(e=>e.open)&&await p.locator('.radio-air-sign').isVisible());
 check('ON AIR红灯同步 '+kind,(await p.locator('.header-actions .off-air').textContent()).includes('ON AIR'));
 await shot(p,'on-air-'+kind);
 if(kind==='objective'){await p.locator('#radioStoryNext').click();const index=(await state(p)).radio.transmitIndex;await shot(p,'on-air-life');fs.writeFileSync(path.join(out,'programme.json'),JSON.stringify((await state(p)).radio.airScript,null,2));check('预听和正在播出不会入档',await p.page().evaluate(()=>!Ledger.latest(Vault.current(),'ritsu')));p=await mount(p.page(),true);check('播出中刷新恢复同一段',(await state(p)).radio.transmitIndex===index&&await p.locator('#radioScene[data-kind="broadcast"]').isVisible());}
 const pages=[];
 for(let i=0;i<14&&!await p.locator('#radioScene').evaluate(e=>e.hidden);i++){
   pages.push([await p.locator('#radioStoryTitle').innerText(),await p.locator('#radioStoryBody').innerText()]);
   if(kind==='bad'&&!pages.at(-1)[0])await shot(p,'judgment-'+pages.length);
   await p.locator('#radioStoryNext').click();
 }
 const judgment=kind==='good'||kind==='bad',script=(await state(p)).radio.airScript,tail=script.filter(x=>x.id==='editorial');
 check('实际播出页数 '+kind,tail.length===(judgment?3:1));
 if(judgment){
   check('实机逐页显示三页锐评 '+kind,tail.every((x,i)=>!x.title&&!pages.slice(-3)[i][0]&&pages.slice(-3)[i][1].replace(/\s/g,'')===x.body.replace(/\s/g,'')));
   check('实机按入选材料锐评 '+kind,tail[0].body.includes(kind==='good'?'南六':'痛快')&&tail[2].body.includes(kind==='good'?'好人':'坏人'));
 }
 fs.writeFileSync(path.join(out,'on-air-'+kind+'.json'),JSON.stringify(pages,null,2));
 check('播完后才进入OFF AIR回应 '+kind,await p.locator('#conversation').evaluate(e=>e.open)&&(await state(p)).radio.phase==='archived');
 await talk(p);check('播后回到01结尾记录 '+kind,await p.locator('#endingResult').isVisible());
 check('CG不再自动跳入 '+kind,await p.locator('#cgScreen').evaluate(e=>e.hidden));
 if(kind==='summary'){check('01摘要结尾保留继续调查入口',await p.locator('#endingUncut').isVisible()&&await p.locator('#endingPlay').count()===0);return;}
 check('原版封存磁带与手动CG按钮 '+kind,await p.locator('#endingTape').isVisible()&&await p.locator('#endingPlay').isVisible());await shot(p,'sealed-'+kind);
 await p.locator('#endingPlay').click();const frame=p.frameLocator('#cgFrame');await frame.locator('#enter').click();await frame.locator('#opening').waitFor({state:'hidden',timeout:25000});await frame.locator('#seek').evaluate(e=>{e.value='32.5';e.dispatchEvent(new Event('input',{bubbles:true}));});await frame.locator('#picture[data-composition="glass"]').waitFor();await frame.locator('#seek').evaluate(e=>{e.value='35.6';e.dispatchEvent(new Event('input',{bubbles:true}));});
 await frame.locator('#lyricOne').filter({hasText:/\w/}).waitFor();check('仅显示用户原英文歌词 '+kind,!/[\u4e00-\u9fff]/.test((await frame.locator('#lyricOne').textContent())+(await frame.locator('#lyricTwo').textContent())));
 check('原版EQ和相位显示 '+kind,await frame.locator('#eqHi').count()===1&&await frame.locator('#phaseScope').count()===1);await shot(p,'cg-'+kind);
 const duration=await frame.locator('#audio').evaluate(a=>a.duration);check('原MP3完整时长 '+kind,duration>169&&duration<171);await frame.locator('#seek').evaluate((e,d)=>{e.value=String(d-.5);e.dispatchEvent(new Event('input',{bubbles:true}));},duration);await p.waitForFunction(()=>document.getElementById('cgStatus').textContent.includes('END OF TAPE'),null,{timeout:15000});
 check('结束状态回写 '+kind,(await state(p)).archives.at(-1).watched);await p.locator('#exitCG').click();check('退出CG回原版结尾记录 '+kind,await p.locator('#endingPlay').isVisible()&&await p.locator('#cgFrame').getAttribute('src')==='about:blank');
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const context=await b.newContext({viewport:{width:1600,height:1000}}),tab=await context.newPage();tab.setDefaultTimeout(6500);let p;tab.on('pageerror',e=>errors.push(e.stack));tab.on('request',r=>requested.push(r.url()));tab.on('requestfailed',r=>{if(r.failure()?.errorText==='net::ERR_ABORTED'&&(r.url().endsWith('/assets/bgm.mp3')||/\/(audio\/radio\/[123]\.mp3|shared\/receiver\/[123]\.ogg)$/.test(r.url())||/audio\/bgm\/[1-5]\.mp3$/.test(r.url())))return;failed.push([r.url(),r.failure()?.errorText]);});
 active=p=await mount(tab);check('一键推理不使用未取得或未读来源',!await p.evaluate(()=>window.ChapterGame.inferFromSources('author',['cut','full'])));for(let i=0;i<5;i++){check('开场没有排序按钮 '+i,await p.locator('[data-intro-order]').count()===0);await shot(p,'intro-'+i);await p.locator('#radioStoryNext').click();}
 check('开场默认先事实',(await state(p)).radio.order==='facts-first'&&(await state(p)).draft.order==='facts-first');
 const halo=await p.locator('.portrait-halo').evaluate(e=>({image:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).backgroundColor}));check('恢复01的柔焦渐隐，去除蓝色矩形蒙版',halo.image.includes('radial-gradient')&&halo.color==='rgba(0, 0, 0, 0)');
 for(const [loc,raw,bg]of [['lobby','lines','line-desk.png'],['archive','archive','records-desk.png'],['studio','studio','studio.png']]){await p.locator('[data-location="'+loc+'"]').click();check('地点可点击并保存 '+loc,(await state(p)).location===raw&&await p.locator('[data-location="'+loc+'"]').getAttribute('aria-current')==='location');check('原版地点闪切 '+loc,await p.locator('#transitionFlash').evaluate(e=>e.classList.contains('active')));check('地点使用正确背景 '+loc,(await p.locator('.stage-backdrop').evaluate(e=>getComputedStyle(e).backgroundImage)).includes(bg));await shot(p,'location-'+loc);}
 await read(p,'invitation');await read(p,'cut');
 for(let i=0;i<80;i++){const s=await state(p);fs.writeFileSync(path.join(out,'last-state.json'),JSON.stringify(s,null,2));const unread=s.received.filter(id=>!s.read.includes(id));if(unread.length){await read(p,unread[0]);continue;}if(s.facts.length===12)break;const q=await p.evaluate(()=>window.CaseDesk.interviews(window.ChapterGame.getState())[0]);if(q){await visit(p,q.id,true);await talk(p);check('交件后尚未阅读 '+q.id,(await state(p)).received.some(id=>!(s.read.includes(id)))&&!(await state(p)).read.some(id=>!s.read.includes(id)));continue;}const next=await p.evaluate(()=>{const s=window.Chapter02Game.getState(),E=window.ChapterEngine;for(const v of window.ChapterData.volumes)if(E.volumeOpen(s,v.id)){const r=E.availableRecipes(s,v.id).find(r=>!r.done);if(r)return{volume:v.id,fact:r.fact};}return null;});assert(next,'investigation stalled');await p.locator('#buildButton').click();await p.locator('[data-topic="'+next.volume+'"]').click();if(!await p.locator('#debugInferencePanel').isVisible())await p.locator('#debugInference').click();const index=await p.evaluate(f=>window.ChapterEngine.availableRecipes(window.Chapter02Game.getState(),window.Chapter02Game.getState().builder.topic).findIndex(r=>r.fact===f),next.fact);await p.locator('[data-debug-solution="'+index+'"]').click();check('一键推理直接提交并进入反馈 '+next.fact,await p.locator('#conversation').evaluate(e=>e.open)&&!await p.locator('#builder').evaluate(e=>e.open));await talk(p);}
 check('三卷12项推理从新进度自然可达',(await state(p)).facts.length===12);check('未访问过结尾检查页',(await state(p)).guide.return===false);
 await p.locator('#profileButton').click();const episodes=await p.evaluate(()=>window.ChapterData.episodes.map(e=>({id:e.id,sources:e.sources})));for(const ep of episodes){await p.locator('[data-portrait-topic="'+ep.id+'"]').click();if(ep.id==='breakup')await shot(p,'romance');await p.locator('#portraitInvestigate').click();await talk(p);for(const id of ep.sources)await read(p,id,true);await p.locator('#portraitVerify').click();}await p.locator('[data-portrait-mode="portrait"]').click();await p.locator('[data-fragment="band"]').dragTo(p.locator('[data-puzzle-slot="1"]'));await p.locator('#checkProfile').click();check('错误拼图年代有反馈',!(await state(p)).puzzleChecked);for(let i=0;i<episodes.length;i++){await p.locator('[data-fragment="'+episodes[i].id+'"]').click();await p.locator('[data-puzzle-slot="'+i+'"]').click();}await p.locator('#checkProfile').click();check('图片拼图与三条关系保持完整',(await state(p)).puzzleChecked&&(await state(p)).connections.length===3);await p.locator('#profileBack').click();check('整图翻面仍可用',(await p.locator('#puzzleBoard .piece-image').first().getAttribute('src')).endsWith('stand-back.png'));await close(p,'profileDialog');
 await p.locator('#rundownButton').click();await p.locator('#adoptCompleteProgramme').click();await p.locator('[data-radio-order="life-first"]').click();check('播出单可改为先人物',(await state(p)).radio.order==='life-first');check('全部采用高亮',await p.locator('#adoptCompleteProgramme').getAttribute('aria-pressed')==='true');await cue(p);await p.locator('#rundownArm').click();for(const kind of ['good','bad','objective'])check('全收集第一次进入直接可选 '+kind,!await p.locator('[data-ending="'+kind+'"]').isDisabled());check('完整材料不显示不足摘要',await p.locator('[data-ending="zero"]').isDisabled());await shot(p,'first-full-ending');await broadcast(p,'objective');active=p=tab.frames().find(f=>f.url().includes('/ritsu/index.html'));await exportGame(tab,'objective');
 for(const kind of ['good','bad']){await p.locator('#endingReedit').click();await cue(p);await p.locator('#rundownArm').click();await broadcast(p,kind);}
 check('重新编排保留三版封存稿',(await state(p)).archives.length===3&&(await state(p)).archives.every(r=>r.aired&&r.programme.length>=3));
 await exportGame(tab,'edited');check('节目台保留三次播出的顺序',await tab.evaluate(()=>Vault.current().logs.filter(r=>r.guest==='ritsu').map(r=>r.kind).join(',')==='objective,good,bad'));await p.locator('#endingUncut').click();await p.locator('#notebookButton').click();check('笔记有已核实来源',await p.locator('#notebookContent .fact-note').count()>=4);await close(p,'notebook');
 for(const vp of [{width:1280,height:720},{width:390,height:844}]){await tab.setViewportSize(vp);await p.locator('[data-location="lobby"]').click();await p.locator('[data-location="studio"]').click();await p.locator('#buildButton').click();check('比较原件无水平溢出 '+vp.width,await p.locator('#builder').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await shot(p,'builder-'+vp.width);await close(p,'builder');}
 // A separate new night checks the still-useful early return tutorial.
 const earlyContext=await b.newContext({viewport:{width:1600,height:1000}}),earlyPage=await earlyContext.newPage();earlyPage.setDefaultTimeout(6000);const early=await mount(earlyPage);for(let i=0;i<5;i++)await early.locator('#radioStoryNext').click();await read(early,'cut');await early.locator('[data-inquiry-step="uncut"]').click();await talk(early);await read(early,'full');await early.locator('#buildButton').click();await early.locator('#debugInference').click();await early.locator('[data-debug-solution="0"]').click();check('新手流程一键推理直接进入反馈',await early.locator('#conversation').evaluate(e=>e.open));await talk(early);await early.locator('#buildButton').click();await early.locator('[data-source="facts"]').click();await early.locator('[data-adopt-fact="author"]').click();await close(early,'builder');await early.locator('#rundownButton').click();await cue(early);await early.locator('#rundownArm').click();check('未完成调查时仍保留首次返回教学',await early.locator('[data-ending="zero"]').isDisabled());await early.locator('#returnToMaterials').click();await early.locator('#rundownButton').click();await early.locator('#rundownArm').click();await broadcast(early,'summary');await exportGame(earlyPage,'summary');check('摘要不会解锁磁带',await earlyPage.evaluate(()=>!Ledger.tape(Vault.current(),'ritsu')&&Vault.current().logs.filter(r=>r.guest==='ritsu').length===1));await early.locator('#endingUncut').click();check('摘要后继续取材保留事实且退出旧稿',(await state(early)).facts.length===1&&(await state(early)).activeRecord===null);
 check('运行不请求第一章剧情背景',!requested.some(url=>/\/(city|empty-windows|paper-vault|petal-road|morning-vault)\.(webp|png)(?:\?|$)/.test(url)));check('发布包未请求验证文件',requested.every(url=>!url.startsWith('file:')||url.startsWith(pathToFileURL(root).href+'/')&&!url.slice(pathToFileURL(root).href.length).includes('/validation/')));check('无脚本异常',errors.length===0);check('无资源失败',failed.length===0);
 fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({pass:true,checks,errors,failed,backgroundRequests:requested.filter(u=>/backgrounds|studio\.png/.test(u))},null,2));console.log(JSON.stringify({pass:true,checks:checks.length,errors,failed}));
 }catch(e){if(active){fs.writeFileSync(path.join(out,'failure-state.json'),JSON.stringify(await state(active).catch(()=>null),null,2));await shot(active,'failure').catch(()=>{});}fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:e.stack,checks,errors,failed,requested:requested.filter(u=>/city|empty-windows|paper-vault|backgrounds/.test(u))},null,2));throw e;}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

