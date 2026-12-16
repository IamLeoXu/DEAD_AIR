(() => {
  'use strict';
  const dbName='DEAD_AIR_STATION_3', prefKey=dbName+'_settings', localKey=n=>dbName+'_slot_'+n;
  let db=null,mode='memory';
  const pref={slot:0,muted:false,mutePromptSeen:false,sfx:true,volume:42,lowMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,guide:true};
  const slots=Array.from({length:3},Ledger.empty), legacy=[];
  function prefs(){try{localStorage.setItem(prefKey,JSON.stringify(pref))}catch{}}
  function offline(){dispatchEvent(new Event('savefailure'))}
  function indexed(n,value){
    return new Promise((resolve,reject)=>{
      const write=value!==undefined,tx=db.transaction('slots',write?'readwrite':'readonly'),table=tx.objectStore('slots');
      const request=write?table.put(value,n):table.get(n);
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  async function init(){
    try{
      const p=JSON.parse(localStorage.getItem(prefKey));
      if(p&&[0,1,2].includes(p.slot))Object.assign(pref,p);
      if(pref.muted)pref.mutePromptSeen=true;
      localStorage.setItem(prefKey,JSON.stringify(pref));mode='local';
      // Optional manual import, only if a browser already exposes these keys at this origin.
      for(const ch of AirConfig.episodes.filter(c=>c.legacy)){
        for(const key of ch.legacy){
          try{
            const raw=localStorage.getItem(key);
            if(raw&&Ledger.verifyState(ch.id,JSON.parse(raw))){legacy.push({ch,raw});break}
          }catch{}
        }
      }
    }catch{}
    try{
      db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open(dbName,1);
        req.onupgradeneeded=()=>req.result.createObjectStore('slots');
        req.onsuccess=()=>resolve(req.result);req.onerror=reject;req.onblocked=reject;
      });
      const saved=await Promise.all(slots.map((_,i)=>indexed(i)));
      saved.forEach((v,i)=>{if(v?.schema===3)slots[i]=v});
      mode='indexed';
    }catch{}
    for(let i=0;i<slots.length;i++){
      try{
        const other=JSON.parse(localStorage.getItem(localKey(i)));
        if(other?.schema===3&&other.updated>slots[i].updated)slots[i]=other;
      }catch{}
    }
    slots.forEach(Route.init);
  }
  async function store(n=pref.slot){
    const s=slots[n];s.updated=Date.now();
    if(mode==='indexed'){
      try{await indexed(n,s);return true}catch{mode='local'}
    }
    try{localStorage.setItem(localKey(n),JSON.stringify(s));return true}catch{mode='memory';offline();return false}
  }
  window.Vault={init,pref,prefs,store,slots,legacy,get mode(){return mode},current:()=>slots[pref.slot]};
})();


