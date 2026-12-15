'use strict';
// Current park quality, independent of arrivals/reputation. Read only at a slow park-time cadence.
const ParkRating=(()=>{
 const tiers=Object.freeze(['New Park','Village Park','Local Park','Rising Park','Discovery Park','Adventure Park','Premier Park','Grand Park','Majestic Park','Iconic Park','Legendary Park']);
 const rules=Object.freeze({sampleMinutes:20,minimumVisitSeconds:60,minimumCompleted:25,minimumEvidence:10,feedbackLimit:200,completedWeight:.70,liveWeight:.30});
 const valid=value=>Number.isFinite(value)&&value>=0&&value<=100;
 function normalizeFeedback(raw){
  if(!Array.isArray(raw))return undefined;
  const scores=raw.slice(-rules.feedbackLimit).filter(valid).map(v=>Math.round(v));
  return scores.length?scores:undefined;
 }
 function tier(score){
  const stars=valid(score)?Math.max(1,Math.round(score/10)):0;
  return Object.freeze({stars,title:tiers[stars]});
 }
 function create(park){
  let feedback=normalizeFeedback(park.ratingFeedback)??[],lastMinute=-Infinity;
  const components=new Map();
  let snapshot=Object.freeze({score:null,...tier(null),provisional:true,completed:feedback.length,evidence:feedback.length,components:Object.freeze([])});
  function register(def){
   if(!def||typeof def.id!=='string'||!def.id||components.has(def.id)||typeof def.label!=='string'||!def.label||!Number.isFinite(def.weight)||def.weight<=0||def.weight>100||typeof def.read!=='function')throw Error('Invalid rating component');
   components.set(def.id,Object.freeze({...def}));lastMinute=-Infinity;
  }
  register({id:'satisfaction',label:'Visitor satisfaction',weight:1,read:ctx=>ctx.satisfaction});
  function recordDeparture(mood){
   if(!valid(mood))return false;
   if(feedback.length>=rules.feedbackLimit)feedback.shift();
   feedback.push(Math.round(mood));park.ratingFeedback=feedback;return true;
  }
  function due(minutes){return Number.isFinite(minutes)&&(minutes<lastMinute||minutes-lastMinute>=rules.sampleMinutes)}
  function update(minutes,live={},context={}){
   if(!due(minutes))return snapshot;
   lastMinute=minutes;
   const count=Number.isSafeInteger(live.count)&&live.count>0&&Number.isFinite(live.sum)&&live.sum>=0&&live.sum<=100*live.count?live.count:0;
   const evidence=feedback.length+count,provisional=feedback.length<rules.minimumCompleted||evidence<rules.minimumEvidence;
   // Sample groups have fixed weights; a crowded park cannot drown out departures.
   // An absent group is excluded rather than treated as zero (e.g. a closed park).
   const completedMean=feedback.length?feedback.reduce((sum,n)=>sum+n,0)/feedback.length:null;
   const liveMean=count?live.sum/count:null;
   const satisfaction=completedMean===null?liveMean:liveMean===null?completedMean:completedMean*rules.completedWeight+liveMean*rules.liveWeight;
   const ctx={...context,satisfaction,evidence,completed:feedback.length,provisional};
   let total=0,weight=0;
   const rows=[];
   for(const def of components.values()){
    const value=def.read(ctx),score=valid(value)?value:null;
    if(score!==null){total+=score*def.weight;weight+=def.weight}
    rows.push(Object.freeze({id:def.id,label:def.label,score,weight:def.weight}));
   }
   // Missing components are neutral (excluded), not perfect or zero scores.
   const score=!provisional&&weight?Math.round(total/weight):null;
   snapshot=Object.freeze({score,...tier(score),provisional,completed:feedback.length,evidence,components:Object.freeze(rows)});
   return snapshot;
  }
  return {register,recordDeparture,due,update,snapshot:()=>snapshot};
 }
 return {create,normalizeFeedback,tier,tiers,rules};
})();
if(typeof module!=='undefined')module.exports=ParkRating;
