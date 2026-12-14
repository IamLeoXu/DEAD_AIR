// One-time adaptation of the two private *copies*. Input must match the intake snapshot.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
process.chdir(path.resolve(__dirname, '..'));
const K='chapters/koharu/', R='chapters/ritsu/';
const read=f=>fs.readFileSync(f,'utf8'), put=(p,t)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
assert(!read(K+'index.html').includes('chapterScripts'),'This project is already integrated');
const same=(a,b)=>fs.readFileSync(a).equals(fs.readFileSync(b));
function replace(s,a,b){assert(s.includes(a),a);return s.replaceAll(a,b)}
const desk='shared/workbench/', player='shared/player/';
const styles=fs.readdirSync(K).filter(f=>f.endsWith('.css')&&read(K+'index.html').includes('href=\"'+f)&&fs.existsSync(R+f)&&same(K+f,R+f));
for(const f of styles)put(desk+f,read(K+f));
for(const f of ['city.webp','empty-windows.webp','paper-vault.webp','studio.png','hardware-wear.png'])
  put(desk+'assets/'+f,fs.readFileSync(K+'assets/'+f));
const playerFiles=fs.readdirSync(R+'execution/').filter(f=>/\.(js|css)$/.test(f)&&fs.existsSync(K+'execution/'+f)&&same(K+'execution/'+f,R+'execution/'+f));
for(const f of playerFiles)put(player+f,read(K+'execution/'+f));
put(player+'assets/ui/hardware-wear.png',fs.readFileSync(K+'execution/assets/ui/hardware-wear.png'));
const engines=['programme-engine.js','life-engine.js','portrait-engine.js'];
assert(same(K+'life-engine.js',R+'runtime/life-engine.js'));
put(desk+'life-engine.js',read(K+'life-engine.js'));
let portrait=read(R+'runtime/portrait-engine.js');
portrait=replace(portrait,'s.portraitFacts','(s.portraitFacts||s.facts)');
put(desk+'portrait-engine.js',portrait);
let programme=read(R+'runtime/programme-engine.js');
programme=replace(programme,'const sets=D.trackFactSets;', 'const sets=D.trackFactSets||'+read(K+'programme-engine.js').match(/const sets=([^;]+)/)[1]+';');
programme=replace(programme,'s.portraitFacts','(s.portraitFacts||s.facts)');
programme=replace(programme,'items.map(item=>item.body).join', "items.map(item=>D.trackFactSets?item.body:(item.kind==='link'?'人物推断：':item.title+'。')+item.body).join");
programme=replace(programme,"return mode==='front'?event.front:mode==='back'?event.back:event.both;", "if(D.trackFactSets)return mode==='front'?event.front:mode==='back'?event.back:event.both;return event.age+'岁，'+event.name+'：'+(mode==='front'?event.front:mode==='back'?event.back:event.front+' '+event.back);");
put(desk+'programme-engine.js',programme);
for(const b of [K,R]){
  const isK=b===K, prefix=isK?'':'runtime/';
  let html=read(b+'index.html'), game=read(b+'game.js'), cg=read(b+'execution/index.html');
  for(const f of styles)html=replace(html,'href="'+f,'href="../../'+desk+f);
  for(const f of playerFiles)cg=replace(cg,(f.endsWith('js')?'src':'href')+'="'+f,(f.endsWith('js')?'src':'href')+'="../../../'+player+f);
  for(const f of engines)html=replace(html,'src="'+prefix+f,'src="../../'+desk+f);
  const scripts=[];
  html=html.replace(/<script defer src="([^"]+)"><\/script>/g,(_,url)=>{scripts.push(url);return ''});
  html=replace(html,'</head>', '<script id="chapterScripts" type="application/json">'+JSON.stringify(scripts)+'</script>\n  <script defer src="../../core/bridge.js"></script>\n  <style>html:not(.connected) body{visibility:hidden}html.low-motion *,html.low-motion *::before,html.low-motion *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}</style>\n</head>');
  html=html.replace(/(?:\s*\n){3,}/g,'\n').replace('aria-label="打开游戏菜单"','aria-label="返回节目台"').replace('重新开始会清除当前调查进度。','重新开始本期调查。已播节目和收藏的磁带仍会保留。');
  if(isK){
    game=replace(game,"JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('dead-air-chapter01-v02'))","Station.read()");
    game=replace(game,'localStorage.setItem(KEY, JSON.stringify(state))','Station.save(state)');
    game=replace(game,"[D.version,'2.1.0'","[D.version,'2.1.1','2.1.0'");
    game=replace(game,"state.started=true;save();$('titleScreen')","Station.prepare(state);state.started=true;save();$('titleScreen')");
    game=game.replace(/  const KEY = '[^']+';\s*\n/,'');
  } else {
    game=replace(game,'JSON.parse(localStorage.getItem(D.storage))','Station.read()');
    game=replace(game,'localStorage.setItem(D.storage,JSON.stringify(state))','Station.save(state)');
    game=replace(game,'catch{saveProblem=true;}','catch{saveProblem=true;}\n Station.prepare(state);');
    // Freeze the full source list with the cut instead of reconstructing it from later progress.
    game=replace(game,'record.aired=false;', 'record.aired=false;record.verified=[...state.facts];record.read=[...state.read];record.solved=[...state.episodes];');
  }
  put(b+'index.html',html);put(b+'game.js',game);put(b+'execution/index.html',cg);
  console.log(b,scripts.length,'scripts');
}
console.log(styles.length,'shared styles,',engines.length,'shared engines,',playerFiles.length,'shared player components');
