const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
process.chdir(path.resolve(__dirname,'..'));
global.window=global;
require('../config/lineup.js');require('../core/ledger.js');
const tests=[];
const check=(v,name)=>{assert(v,name);tests.push(name)};
const load=f=>fs.readFileSync('validation/'+f+'.json','utf8');
const s=Ledger.empty(),ids=AirConfig.episodes.map(x=>x.id);
check(!Ledger.result(s).ready,'新存档未触发终章');
const k=Ledger.parse(load('koharu/objective')),r=Ledger.parse(load('ritsu/objective'));
check(Ledger.latest(k,'koharu').used.length===19,'小春完整录音含十条结论、六段经历和三组关系');
check(Ledger.latest(r,'ritsu').used.length===21,'律完整录音含十二条结论、六段经历和三组关系');
for(const id of ['koharu','ritsu']){
 const input=id==='koharu'?k:r;
 Ledger.accept(s,id,input.states[id],input.titles[id]);const first=s.logs.length;
 Ledger.accept(s,id,input.states[id],input.titles[id]);check(s.logs.length===first,'重复存档不重复计算 '+id);
}
check(Ledger.result(s).objective===2&&!Ledger.result(s).ready,'两章完整只记录两位来访者');
for(const guest of ids.slice(2))s.logs.push({guest,kind:'objective'});
check(Ledger.result(s).level==='none','模拟六章均客观');
s.logs.push({guest:ids[0],kind:'good'});check(Ledger.result(s).level==='mixed','一位角色重录为定性');
for(const guest of ids.slice(1))s.logs.push({guest,kind:'bad'});
check(Ledger.result(s).level==='high','模拟六章全部定性');
s.logs.push({guest:ids[0],kind:'summary'});
check(!Ledger.result(s).ready&&!!Ledger.tape(s,ids[0]),'摘要阻止提早结局，保留已解锁磁带');
const waiting=Ledger.empty();const before=r.states.ritsu;before.archives[0].aired=false;Ledger.accept(waiting,'ritsu',before);
check(waiting.logs.length===0&&!Ledger.tape(waiting,'ritsu'),'尚未播完不记入档案');
assert.throws(()=>Ledger.parse('{"format":"dead-air-station","slot":{"schema":3}}'));
assert.throws(()=>Ledger.parse('{"__proto__":{}}'));
check(!({}).polluted,'无效导入被拒绝');
fs.writeFileSync('validation/campaign.json',JSON.stringify({pass:true,tests},null,2));
console.log(tests.length+' campaign checks passed');

