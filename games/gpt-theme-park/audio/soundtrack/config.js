'use strict';
const ParkMusicConfig=(()=>{
 const PREF='gpt-theme-park-music-v1',defaults=Object.freeze({enabled:true,volume:.25,shuffle:true}),fadeSeconds=2.5;
 function prefs(raw){return {enabled:typeof raw?.enabled==='boolean'?raw.enabled:defaults.enabled,volume:Number.isFinite(raw?.volume)?Math.max(0,Math.min(1,raw.volume)):defaults.volume,shuffle:typeof raw?.shuffle==='boolean'?raw.shuffle:defaults.shuffle}}
 return {PREF,defaults,fadeSeconds,prefs};
})();
if(typeof module!=='undefined')module.exports=ParkMusicConfig;
