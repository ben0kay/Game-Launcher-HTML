'use strict';
// Setup-time channel definitions; pure weights and sampling shared by live decisions and previews.
const ParkRecreationPolicy=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('./urgency.js');
 const clamp=(n,fallback=.5)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
 const builtins=[
  {id:'ride',label:'Rides',weight:(p,o,s,a)=>o?Math.max(0,s.ride)*clamp(o.appeal)**s.appealPower*a:0},
  {id:'shopping',label:'Shopping',weight:(p,o,s)=>o?Math.max(0,s.shopping)*clamp(p.shopping,.35)**s.shoppingPower:0},
  {id:'carnival',label:'Carnival games',weight:(p,o,s)=>o?Math.max(0,s.carnival)*clamp(p.carnival,.4)**s.carnivalPower*clamp(o.appeal):0},
  {id:'explore',label:'Explore',weight:(p,o,s)=>Math.max(0,s.explore)}
 ];
 function weighted(items,weight,random){
  if(!items.length)return null;
  let total=0;for(const item of items)total+=weight(item);
  if(!(total>0))return null;
  let roll=random()*total,last=null;for(const item of items){const w=weight(item);if(w<=0)continue;last=item;if((roll-=w)<0)return item}return last;
 }
 function create(definitions=builtins){
  const ids=new Set(),channels=Object.freeze(definitions.map(channel=>{
   const {id,label,weight}=channel??{};
   if(typeof id!=='string'||!/^[a-z][a-zA-Z0-9_-]*$/.test(id)||Object.hasOwn(Object.prototype,id)||Object.hasOwn(Urgency.serviceLabels,id)||ids.has(id)||typeof label!=='string'||!label.trim()||typeof weight!=='function')throw Error('Invalid recreation channel: '+id);
   ids.add(id);return Object.freeze({...channel});
  }));
  if(!ids.has('explore'))throw Error('Recreation requires an explore fallback');
  const labels=Object.freeze(Object.fromEntries(channels.map(c=>[c.id,c.label])));
  function distribution(guest,offers,settings=Balance.decisions){
   const personality=guest.personality??{},activity=Math.max(.25,Math.min(2,personality.activity??1));
   const weights={};let total=0;
   for(const channel of channels){const w=channel.weight(personality,offers[channel.id],settings,activity);weights[channel.id]=w;total+=w}
   if(!total){for(const channel of channels)weights[channel.id]=channel.id==='explore'?1:0;return weights}
   for(const channel of channels)weights[channel.id]/=total;
   return weights;
  }
  function choose(guest,offers,random,settings=Balance.decisions){
   const odds=distribution(guest,offers,settings);let roll=random();
   for(const channel of channels){const probability=odds[channel.id];if(probability>0&&(roll-=probability)<0)return channel.id}
   return 'explore';
  }
  return Object.freeze({channels,labels,distribution,choose,weighted});
 }
 return Object.freeze({...create(),create});
})();
if(typeof module!=='undefined')module.exports=ParkRecreationPolicy;
