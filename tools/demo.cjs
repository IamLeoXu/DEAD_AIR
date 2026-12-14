// Build a whitelist of investigation results only. The live chapter performs its own CUE and broadcast.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
const load=f=>JSON.parse(fs.readFileSync('validation/'+f+'.json','utf8'));
const k=load('koharu/objective'),r=load('ritsu/objective').slot.states.ritsu;
function take(s,fields){
 const keys=('facts attempts profileViews lifeAttempts lifeFocus '+fields).split(' ');
 return Object.fromEntries(keys.map(key=>{assert(Object.hasOwn(s,key),key);return [key,s[key]]}));
}
const koharu=take(k,'collected factProofs lifeSolved lifeFacets lifeLinks profileAdopted profileSlots inquiry portraitReceived portraitRead portraitHeard');
const ritsu=take(r,'intro received read inquiries episodes connections lifeAsked puzzle puzzleChecked puzzleConfirmed portraitFacts receipts');
assert(koharu.collected.length===29&&ritsu.read.length===29&&ritsu.received.length===29);
assert(koharu.facts.length===12&&ritsu.facts.length===12);
assert(koharu.lifeSolved.length===6&&ritsu.episodes.length===6&&ritsu.puzzleChecked);
assert(koharu.lifeLinks.length===3&&ritsu.connections.length===3);
fs.writeFileSync('config/demo.js','// Investigation results only. No verdicts or broadcast records.\nwindow.Investigations='+JSON.stringify({koharu,ritsu})+';\n');