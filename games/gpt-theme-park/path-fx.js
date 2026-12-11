'use strict';
// Shared placement timeline for any catalogue item in the paths category.
// Simulation commits immediately; this module only schedules visual presentation.
const ParkPathFX=(()=>{
 const DROP=.72,STAGGER=.055,MAX_WAVE=.65;
 function create(){
  let batches=[],epoch=null,revision=0;
  function clear(){if(batches.length)revision++;batches=[];epoch=null}
  function add(tiles,now){
   if(!Array.isArray(tiles)||!tiles.length||!Number.isFinite(now))return;
   if(epoch===null)epoch=now;
   const start=Math.max(0,(now-epoch)/1000),origin=tiles[0];
   const dist=b=>Math.abs(b.x-origin.x)+Math.abs(b.z-origin.z);
   const max=Math.max(0,...tiles.map(dist)),wave=Math.min(MAX_WAVE,max*STAGGER);
   const delays=tiles.map(b=>start+(max?dist(b)/max*wave:0));
   batches.push({tiles:tiles.slice(),delays,end:start+wave+DROP});revision++;
  }
  function frame(now,enabled=true){
   if(!enabled){clear();return null}
   if(epoch===null)return null;
   const progress=Math.max(0,(now-epoch)/1000),next=batches.filter(b=>progress<b.end);
   if(next.length!==batches.length){batches=next;revision++}
   if(!batches.length){epoch=null;return null}
   const tiles=[],delays=[];
   for(const batch of batches){tiles.push(...batch.tiles);delays.push(...batch.delays)}
   return {id:revision,tiles,delays,progress};
  }
  return {add,frame,clear};
 }
 return {create,DROP,STAGGER,MAX_WAVE};
})();
if(typeof module!=='undefined')module.exports=ParkPathFX;
