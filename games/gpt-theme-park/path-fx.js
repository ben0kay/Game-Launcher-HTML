'use strict';
// Shared placement timeline for any catalogue item in the paths category.
// Simulation commits immediately; this module only schedules visual presentation.
const ParkPathFX=(()=>{
 const DROP=.72,STAGGER=.055,MAX_WAVE=.65,AUDIO_LEAD=.035,AUDIO_STEP=.12;
 function create(){
  let batches=[],epoch=null,revision=0,cues=[],serial=0;
  function clear(){if(batches.length)revision++;batches=[];epoch=null;cues=[]}
  function add(tiles,now,animated=true){
   if(!Array.isArray(tiles)||!tiles.length||!Number.isFinite(now))return;
   if(epoch===null)epoch=now;
   const start=Math.max(0,(now-epoch)/1000),origin=tiles[0];
   const dist=b=>Math.abs(b.x-origin.x)+Math.abs(b.z-origin.z);
   const max=Math.max(0,...tiles.map(dist)),wave=Math.min(MAX_WAVE,max*STAGGER);
   const delays=tiles.map(b=>start+(max?dist(b)/max*wave:0));
   // Group nearby drop starts by material, with an early audible roll.
   // One representative per 120 ms wave, not one voice per tile. The mixer selects the best visible tile.
   const groups=new Map(),batch=++serial;
   for(let i=0;i<tiles.length;i++){
    const tile=tiles[i],delay=animated?delays[i]-start:0,key=tile.id+':'+Math.floor((delay+1e-7)/AUDIO_STEP);
    let group=groups.get(key);
    if(!group){group={id:'path:'+batch+':'+key,at:now+(animated?(delay+AUDIO_LEAD)*1000:0),tiles:[]};groups.set(key,group)}
    group.at=Math.min(group.at,now+(animated?(delay+AUDIO_LEAD)*1000:0));group.tiles.push(tile);
   }
   cues.push(...groups.values());if(cues.length>128)cues=cues.slice(-128);
   if(animated){batches.push({tiles:tiles.slice(),delays,end:start+wave+DROP});revision++}
   else if(!batches.length)epoch=null;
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
  function takeCues(now){
   const due=[],future=[];
   for(const cue of cues){if(cue.at>now)future.push(cue);else if(now-cue.at<=100)due.push(cue)}
   cues=future;return due;
  }
  function discardCues(){cues=[]}
  return {add,frame,clear,takeCues,discardCues};
 }
 return {create,DROP,STAGGER,MAX_WAVE,AUDIO_LEAD,AUDIO_STEP};
})();
if(typeof module!=='undefined')module.exports=ParkPathFX;
