// Capture the constructor between the two authored classic scripts. They both export CharacterCassette.
(() => {
 const rose=window.CharacterCassette;
 const cache=new Map();
 window.reel=(id,where)=>{
   const key=where+'-'+id;
   if(!cache.has(key)){
     const one=id==='koharu',Cassette=one?rose:window.CharacterCassette;
     const tmp=document.createElement('span');
     new Cassette(tmp,key,{decal:one?'chapters/koharu/execution/assets/ui/koharu-tape-decal.png':'chapters/ritsu/assets/tape-mark.svg'}).update(.35);
     cache.set(key,tmp.innerHTML);
   }
   return cache.get(key);
 };
 window.keepsake=id=>'<img class="gift-icon" src="shared/'+(id==='koharu'?'flower':'pick')+'.png" alt="" draggable="false">';
})();
