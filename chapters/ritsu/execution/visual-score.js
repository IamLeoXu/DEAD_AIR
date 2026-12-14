/* The score is authored in timeline.js. Text participates only in subtitle layout. */
(() => {
 'use strict';
 const D=window.TIMELINE, A=D.director;
 D.musicFeatures=window.MUSIC_FEATURES;
 D.cuts=A.cuts;
 D.walk=A.walk;
 D.flashbacks=A.flashbacks;
 D.lyrics=D.lyrics.map(c=>({...c,end:A.lyricEnds[c.start]??c.end}));
 D.lyricPairs=[[18.5,20],[21.5,22.5],[24,24.5],[25,26],[26.5,28],[32.5,34],[41.5,43.5],[62.5,63.5],[65,65.5],[67,68],[69,70],[72,72.5],[73,74],[75,76.5],[80,81.5],[89.5,92],[110.5,112.5],[115,118],[143,144],[152,155]];
 D.lyricBreaks={9:['I wake up mad','at my own face'],12:['Same room, same stain,','same taste'],14:['Hands in my pockets,','stones in my throat'],16.5:['I smile for the crowd,','then I choke'],30:['I hate the mirror','and what it sees'],35:["I'm sick of the cage",'I made, I made'],37.5:["I'm still here,","I'm still here"],53:['They hand me plans','like a loaded gift'],55.5:['I nod, then I let','the whole thing drift'],57.5:['Every bright promise','turns to dust'],60:['Every yes I said','turns to rust'],78:['I hate the mirror','and what it sees'],83:["I'm sick of the cage",'I made, I made'],85:["I'm still here,","I'm still here"],101:['If I had a clean way out',"I'd take it now"],105.5:['But I know my shadow','Would follow down'],145.5:["I'm sick of the cage",'I made, I made'],148:["I'm still here, I'm still here",'Biting the chain']};
 D.lyricPairs=D.lyricPairs.filter(pair=>!A.dropPairs.some(p=>p[0]===pair[0]&&p[1]===pair[1]));
 const start=t=>A.lyricStarts?.[t]??t;
 D.lyrics=D.lyrics.map(c=>({...c,start:start(c.start)}));
 D.lyricPairs=D.lyricPairs.map(p=>p.map(start));
 D.lyricBreaks=Object.fromEntries(Object.entries(D.lyricBreaks).map(([t,lines])=>[start(+t),lines]));
})();
