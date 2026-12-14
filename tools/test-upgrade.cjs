// Actual 3.1 data structures and shift scripts, run in separate JS contexts.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(path.resolve(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8');
const checks=[];
function ok(v,msg){assert(v,msg);checks.push(msg)}
function boot(prefix){
 const ctx=vm.createContext({structuredClone});ctx.window=ctx;
 for(const f of ['config/lineup.js','scenes/station.js','core/ledger.js','scenes/shift.js','config/demo.js','core/route.js'])vm.runInContext(read(prefix+f),ctx);
 return ctx;
}
const old=boot('validation/backup-3.1.0/'),current=boot((process.argv[2]||'.')+'/');
const migrate=s=>{
 const x=current.Ledger.parse(JSON.stringify({format:'dead-air-station',slot:s}));
 current.Route.init(x);return x;
};
const first=old.Ledger.empty();old.Route.init(first);first.step=6;first.route.sign='warm';
const start=migrate(first);ok(start.step===0&&!start.intro&&!start.route.sign,'old intro resumes at the beginning of the revised opening');
const slot=old.Ledger.empty();old.Route.init(slot);old.Route.demo(slot,'koharu');
slot.route.sign='warm';slot.route.scene.i=6;
const next=migrate(slot);
ok(next.route.scene.i===0&&next.logs[0].id===slot.logs[0].id,'old scene reopens on a valid page without duplicating a broadcast');
ok(!current.Route.arrived(next,'ritsu'),'no next letter yet');
current.Route.finish(next,next.logs[0]);
ok(current.Route.fresh(next)==='ritsu'&&!current.Route.available(next,'ritsu'),'letter required');
old.Route.finish(slot,slot.logs[0]);old.Route.demo(slot,'ritsu');old.Route.finish(slot,slot.logs.at(-1));
const finished=migrate(slot);
ok(finished.logs.length===2&&finished.route.done.join()==='koharu,ritsu'&&finished.route.gifts.length===2,'two completed episodes and both gifts preserved');
ok(JSON.stringify(finished.states)===JSON.stringify(slot.states),'two original chapter states intact');
for(const key of ['koharu','ritsu']){
 ok(!current.Route.prepare(finished,key),key+' archived episode cannot be auto-completed again');
 const data=current.Investigations[key];ok(!['radio','archives','activeRecord','ending','guide','onboarding','talk','dialogueLog'].some(k=>k in data),key+' has no preloaded ending, scripts, guide or archives');
}
const previous=boot('validation/backup-3.2.0/'),staged=previous.Ledger.empty();
previous.Route.init(staged);staged.intro=true;previous.Route.open(staged,'koharu');
const guest=previous.Ledger.parse(read('validation/koharu/objective.json'));
previous.Ledger.accept(staged,'koharu',guest.states.koharu,guest.titles.koharu);
previous.Route.queue(staged,'koharu');staged.route.scene.i=3;
const recovered=migrate(staged);
ok(recovered.route.scene.i===2&&!current.Route.arrived(recovered,'ritsu'),'3.2 last page resumes before the new letter');
current.Route.finish(recovered,recovered.logs.at(-1));
ok(current.Route.fresh(recovered)==='ritsu'&&recovered.route.gifts.join()==='koharu'&&recovered.logs.length===guest.logs.length&&recovered.logs.every((r,i)=>r.id===guest.logs[i].id),'3.2 transition preserves recording history and leaves a flower and an unopened letter');
const lastBuild=boot('validation/backup-3.3.0/');
const evening=lastBuild.Ledger.empty();lastBuild.Route.init(evening);evening.step=3;
const seconds=migrate(evening);
ok(seconds.step===3&&current.Shift.intro(seconds.route)[seconds.step].title.includes('还剩七秒'),'3.3 existing shift restores the live microphone page');
const both=migrate(lastBuild.Ledger.parse(JSON.stringify({format:'dead-air-station',slot:finished})));
ok(both.route.gifts.join()==='koharu,ritsu'&&both.logs.length===finished.logs.length,'3.3 memory objects and programmes retained');
const withMusic=boot('validation/backup-3.4.0/'),imported=withMusic.Ledger.parse(JSON.stringify({format:'dead-air-station',slot:both}));
const converted=migrate(imported);
ok(JSON.stringify(converted.states)===JSON.stringify(imported.states)&&JSON.stringify(converted.logs)===JSON.stringify(imported.logs),'3.4 recording choices unchanged');
const prev=boot('validation/backup-3.5.0/'),source=prev.Ledger.parse(JSON.stringify({format:'dead-air-station',slot:both}));
const migrated=migrate(source);
for(const k of ['states','logs','route'])ok(JSON.stringify(migrated[k])===JSON.stringify(source[k]),'3.5 unchanged '+k);
fs.mkdirSync('validation/v36',{recursive:true});
fs.writeFileSync('validation/v36/upgrade.json',JSON.stringify(checks,null,2));
console.log(checks.length,'upgrade checks passed');
