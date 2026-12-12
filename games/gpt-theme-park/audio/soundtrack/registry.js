'use strict';
const ParkMusicRegistry=(()=>{
 // Game-relative URLs; no placeholder media requests.
 const tracks=Object.freeze([
  // {id:'park_theme_01',title:'Park theme',src:'audio/soundtrack/tracks/general/park-theme.mp3',playlists:['general']}
 ]);
 const categories=Object.freeze(['menu','general','theme','seasonal','event']);
 function select(screen,overrides={},catalogue=tracks,excluded=new Set()){
  const keys=screen==='menu'?['menu']:['event','seasonal','theme'].flatMap(k=>overrides[k]?[k+':'+overrides[k],k]:[]).concat('general');
  for(const key of keys){const entries=catalogue.filter(t=>!excluded.has(t.id)&&t.playlists.includes(key));if(entries.length)return {key,entries}}
  return {key:null,entries:[]};
 }
 function queue(entries,shuffle,previous,random=Math.random){
  const result=entries.slice();
  if(shuffle){for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
   if(result.length>1&&result[0].id===previous)[result[0],result[1]]=[result[1],result[0]];
  }return result;
 }
 return {tracks,categories,select,queue};
})();
if(typeof module!=='undefined')module.exports=ParkMusicRegistry;
