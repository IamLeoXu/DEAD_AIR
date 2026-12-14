const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8'), hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const intake=JSON.parse(read('validation/intake.json'));
let count=0,backup=0;
for(const x of intake){
 const name=x.file.replace(/^DEAD_AIR\//,'');
 if(fs.existsSync(name)&&hash(name)===x.sha256){count++;continue}
 assert.equal(hash('validation/before-adaptation/'+name),x.sha256,name);backup++;
}
console.log('Recoverable intake',count,backup);
const roots=['chapters','config','core','scenes','shared','audio'];
const files=['index.html', ...roots.flatMap(dir=>fs.readdirSync(dir,{recursive:true}).map(f=>path.join(dir,f)).filter(f=>fs.statSync(f).isFile()))];
let assets=0;const missing=[];
function ref(f,uri){
 if(!uri||/^(?:data:|#|mailto:|https?:|blob:)/.test(uri))return;
 const dst=path.normalize(path.join(path.dirname(f),uri.split(/[?#]/)[0]));
 if(!files.includes(dst))missing.push({f,uri,dst});assets++;
}
for(const f of files.filter(f=>/\.(html|css|js)$/.test(f))){
 const text=read(f);
 if(f.endsWith('.js')){new Function(text);continue}
 for(const m of text.matchAll(/(?:href|src)="([^"]+)"/g))ref(f,m[1]);
 for(const m of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g))ref(f,m[1]);
 const scripts=text.match(/id="chapterScripts" type="application\/json">([^<]+)</);
 if(scripts)for(const src of JSON.parse(scripts[1]))ref(f,src);
}
console.log('Resource references',assets,missing.slice(0,10));assert.equal(missing.length,0);
const source=JSON.parse(read('validation/originals.json'));
const parents=[...new Set(source.map(x=>x.file.split('/')[0]))];
const all=parents.flatMap(p=>fs.readdirSync('../'+p,{recursive:true}).map(f=>p+'/'+f.replaceAll('\\','/')).filter(f=>fs.statSync('../'+f).isFile()));
const before=new Map(source.map(x=>[x.file,x.sha256]));
const altered=all.filter(f=>before.get(f)!==hash('../'+f));
const present=new Set(all),lost=source.filter(x=>!present.has(x.file)).map(x=>x.file);
const report={originalFiles:source.length,currentFiles:all.length,altered,lost,assets,missing,rollback:{intact:count,originalsInBackup:backup}};
fs.writeFileSync('validation/integrity.json',JSON.stringify(report,null,2));console.log(report);assert.deepEqual([...altered,...lost],[]);

