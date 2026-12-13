'use strict';
// Read-only offer weights and sampling shared by runtime and future Visitor Lab.
const ParkRecreationPolicy=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const clamp=(n,fallback=.5)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
 function distribution(guest,offers,settings=Balance.decisions){
  const personality=guest.personality??{},activity=Math.max(.25,Math.min(2,personality.activity??1));
  const weights={ride:0,shopping:0,carnival:0,explore:Math.max(0,settings.explore)};
  if(offers.ride)weights.ride=Math.max(0,settings.ride)*clamp(offers.ride.appeal)**settings.appealPower*activity;
  if(offers.shopping)weights.shopping=Math.max(0,settings.shopping)*clamp(personality.shopping,.35)**settings.shoppingPower;
  if(offers.carnival)weights.carnival=Math.max(0,settings.carnival)*clamp(personality.carnival,.4)**settings.carnivalPower*clamp(offers.carnival.appeal);
  const total=Object.values(weights).reduce((a,b)=>a+b,0);
  if(!total)return {ride:0,shopping:0,carnival:0,explore:1};
  for(const id of Object.keys(weights))weights[id]/=total;
  return weights;
 }
 function choose(guest,offers,random,settings=Balance.decisions){
  const odds=distribution(guest,offers,settings);let roll=random();
  for(const [id,probability] of Object.entries(odds))if(probability>0&&(roll-=probability)<0)return id;
  return 'explore';
 }
 function weighted(items,weight,random){
  if(!items.length)return null;
  let total=0;for(const item of items)total+=weight(item);
  if(!(total>0))return null;
  let roll=random()*total,last=null;for(const item of items){const w=weight(item);if(w<=0)continue;last=item;if((roll-=w)<0)return item}return last;
 }
 return {distribution,choose,weighted};
})();
if(typeof module!=='undefined')module.exports=ParkRecreationPolicy;
