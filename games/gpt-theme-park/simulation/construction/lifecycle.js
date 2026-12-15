'use strict';
const ParkConstructionLifecycle=(function(){
 function remainingTime(project,minutes){return Math.max(0,project.completesAt-minutes)}
 function finishDeadline(project,minutes){
  if(!Number.isFinite(project.completesAt)||remainingTime(project,minutes)>0)return false;
  delete project.completesAt;
  return true;
 }
 function create(items){
  const HOARD_RISE=1.4; // park minutes, included in the existing shell phase
  function constructionTime(id){
   const c=items[id]?.construction;
   return c?c.shell+c.finish:0;
  }
  function constructing(b){return Number.isFinite(b?.completesAt)&&constructionTime(b.id)>0}
  function constructionStatus(b,minutes){
   if(!constructing(b)||b.completesAt<=minutes)return null;
   const c=items[b.id].construction,remaining=remainingTime(b,minutes);
   const rawElapsed=c.shell+c.finish-remaining,rise=Math.min(HOARD_RISE,c.shell*.5),elapsed=Math.abs(rawElapsed-rise)<1e-8?rise:rawElapsed;
   return {remaining,wallRise:Math.max(0,Math.min(1,elapsed/rise)),
    shell:Math.max(0,Math.min(1,(elapsed-rise)/(c.shell-rise))),
    finish:Math.max(0,1-remaining/c.finish)};
  }
  function finishConstruction(builds,minutes){
   let changed=false;
   for(const b of builds){
    if(constructing(b)&&finishDeadline(b,minutes))changed=true;
   }
   return changed;
  }
  return {HOARD_RISE,constructionTime,constructing,constructionStatus,finishConstruction};
 }
 return {create,remainingTime,finishDeadline};
})();
if(typeof module!=='undefined')module.exports=ParkConstructionLifecycle;
