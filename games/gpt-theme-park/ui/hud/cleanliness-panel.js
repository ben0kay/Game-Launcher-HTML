'use strict';
// Paint existing static HUD nodes only while the cleanliness insight is open.
const ParkCleanlinessPanel=(function panelModule(){
 function create({$,getCleanliness,getWorkers,getCleaningJobs=()=>null}){
  const nodes={score:$('cleanliness-score'),meter:$('cleanliness-meter'),ground:$('cleanliness-ground'),bins:$('cleanliness-bins'),toilets:$('cleanliness-toilets'),janitors:$('cleanliness-janitors'),jobs:$('cleanliness-jobs')};
  const set=(node,value)=>{const text=String(value);if(node.textContent!==text)node.textContent=text};
  const inactive='Not yet active';
  function paint(){
   const service=getCleanliness();if(!service)return;
   const {score,counts}=service.snapshot();
   set(nodes.score,score+'%');
   if(nodes.meter.value!==score)nodes.meter.value=score;
   let ground=0;for(const id in counts)if(id.startsWith('ground-'))ground+=counts[id].total;
   set(nodes.ground,counts['ground-litter']?ground:inactive);
   const bins=counts.bin;
   set(nodes.bins,bins?bins.total+' / '+bins.affected:inactive);
   set(nodes.toilets,counts['dirty-toilet']?.affected??inactive);
   let janitors=0;for(const worker of getWorkers())if(worker.roleId==='janitor'&&!worker.pendingDismissal)janitors++;
   set(nodes.janitors,janitors);
   set(nodes.jobs,getCleaningJobs()??inactive);
  }
  return {paint};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCleanlinessPanel;
