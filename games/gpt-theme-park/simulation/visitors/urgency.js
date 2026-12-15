'use strict';
// Pure probability model shared by actual decisions and hypothetical previews.
const ParkVisitorUrgency=(()=>{
 const B=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const channels={hunger:'food',thirst:'drink',toilet:'toilet',stamina:'rest'};
 const serviceLabels=Object.freeze({food:'Food',drink:'Drinks',toilet:'Toilets',service:'Other service',rest:'Rest'});
 const serviceIds=Object.keys(serviceLabels);
 const severity=(guest,need)=>need==='stamina'?100-guest.stamina:guest[need];
 function chance(guest,need,curves=B.urgency,threshold=60){
  const n=severity(guest,need),curve=curves[need];
  if(!Number.isFinite(n))return 0;
  if(!curve)return n>=threshold?.99:0;
  const x=B.urgencyKnots;
  if(n<=x[0])return 0;
  if(n>=x.at(-1))return curve.at(-1)/100;
  let i=1;while(n>x[i])i++;
  return (curve[i-1]+(curve[i]-curve[i-1])*(n-x[i-1])/(x[i]-x[i-1]))/100;
 }
 function earlyEligible(guest,need,threshold){
  return Object.hasOwn(channels,need)?severity(guest,need)>B.urgencyKnots[0]:guest[need]>=threshold;
 }
 function distribution(guest,services,seat,recreation,curves=B.urgency){
  const groups=new Map();
  function offer(need,option,threshold){
   const probability=chance(guest,need,curves,threshold);
   if(!(probability>0))return;
   let group=groups.get(need);
   if(!group){group={probability,options:[]};groups.set(need,group)}
   group.options.push(option);
  }
  for(const {shop,weight,distance} of services){
   if(!(weight>0))continue;
   for(const [need,effect] of Object.entries(shop.def.effects??{})){
    if(earlyEligible(guest,need,effect.threshold))offer(need,{channel:channels[need]??'service',shop,weight,distance},effect.threshold);
   }
  }
  if(seat)offer('stamina',{channel:'rest',seat,weight:1});
  let survival=1,weightSum=0;
  for(const group of groups.values()){survival*=1-group.probability;group.weight=group.probability/(1-group.probability);weightSum+=group.weight}
  const share=Math.min(.99,1-survival),options=[];
  if(weightSum>0)for(const group of groups.values()){
   // Preserve the need probability, but choose the nearest eligible facility within it.
   // Options without proximity metadata (custom providers, family overrides) keep legacy weights.
   let nearest=Infinity;
   for(const option of group.options)if(Number.isFinite(option.distance))nearest=Math.min(nearest,option.distance);
   const candidates=nearest<Infinity&&group.options.every(o=>Number.isFinite(o.distance))?group.options.filter(o=>o.distance===nearest):group.options;
   const total=candidates.reduce((n,o)=>n+o.weight,0);
   for(const option of candidates)options.push({...option,probability:share*group.weight/weightSum*option.weight/total});
  }
  const probabilities={};for(const id of serviceIds)probabilities[id]=0;
  for(const [channel,probability] of Object.entries(recreation)){
   probabilities[channel]=0;
   if(probability>0)options.push({channel,probability:probability*(1-share)});
  }
  for(const option of options)probabilities[option.channel]+=option.probability;
  return {probabilities,options};
 }
 function choose(plan,random){let roll=random(),last=null;for(const o of plan.options){if(o.probability<=0)continue;last=o;if((roll-=o.probability)<0)return o}return last}
 return {serviceLabels,severity,chance,earlyEligible,distribution,choose};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorUrgency;
