'use strict';
// Setup-time channel definitions; pure weights and sampling shared by live decisions and previews.
const ParkRecreationPolicy=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('./urgency.js');
 const clamp=(n,fallback=.5)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
 const indoorChannels=Object.freeze([{id:'exhibition',label:'Exhibitions'},{id:'experience',label:'Experiences'}].map(({id,label})=>Object.freeze({id,label,weight:(p,o,s)=>o?Math.max(0,s[id]??0)*clamp(p[id],.6)*Math.max(0,o.appeal??1):0})));
 const builtins=[
  {id:'ride',label:'Rides',weight:(p,o,s,a)=>o?Math.max(0,s.ride)*clamp(o.appeal)**s.appealPower*a:0},
  {id:'shopping',label:'Shopping',weight:(p,o,s)=>o?Math.max(0,s.shopping)*clamp(p.shopping,.35)**s.shoppingPower:0},
  {id:'carnival',label:'Carnival games',weight:(p,o,s)=>o?Math.max(0,s.carnival)*clamp(p.carnival,.4)**s.carnivalPower*clamp(o.appeal):0},
  ...indoorChannels,
  {id:'explore',label:'Explore',weight:(p,o,s)=>Math.max(0,s.explore)}
 ];
 function weighted(items,weight,random){
  if(!items.length)return null;
  let total=0;for(const item of items)total+=weight(item);
  if(!(total>0))return null;
  let roll=random()*total,last=null;for(const item of items){const w=weight(item);if(w<=0)continue;last=item;if((roll-=w)<0)return item}return last;
 }
 function create(definitions=builtins){
  const byId=Object.create(null),hooks=['eligible','offer','select','admit','preview','afterDecision'];
  const channels=Object.freeze(definitions.map(channel=>{
   const {id,label,weight}=channel??{};
   if(typeof id!=='string'||!/^[a-z][a-zA-Z0-9_-]*$/.test(id)||Object.hasOwn(Object.prototype,id)||Object.hasOwn(Urgency.serviceLabels,id)||Object.hasOwn(byId,id)||typeof label!=='string'||!label.trim()||typeof weight!=='function')throw Error('Invalid recreation channel: '+id);
   for(const hook of hooks)if(hook in channel&&(!Object.prototype.propertyIsEnumerable.call(channel,hook)||channel[hook]!==undefined&&typeof channel[hook]!=='function'))
    throw Error('Invalid recreation hook: '+id+'.'+hook);
   if((channel.eligible||channel.select||channel.preview)&&!channel.offer)throw Error('Recreation hook requires an offer: '+id);
   if(channel.select&&!channel.admit)throw Error('Recreation selection requires admission: '+id);
   return byId[id]=Object.freeze({...channel,id,label,weight});
  }));
  if(!byId.explore)throw Error('Recreation requires an explore fallback');
  const labels=Object.freeze(Object.fromEntries(channels.map(c=>[c.id,c.label])));
  const offerChannels=channels.filter(channel=>channel.offer);
  const observers=channels.filter(channel=>channel.afterDecision);
  const previews=channels.filter(channel=>channel.preview);
  function offersFor(guest,shopBlocked,mechanics){
   const offers={};
   for(const channel of offerChannels){
    mechanics?.count('visitor.recreation-candidates');
    offers[channel.id]=!channel.eligible||channel.eligible(guest,shopBlocked)?channel.offer(guest):null;
   }
   return offers;
  }
  function afterDecision(guest,offers){
   for(const channel of observers)channel.afterDecision(guest,offers[channel.id]);
  }
  function preview(guest,offers,probabilities,settings,details,label){
   for(const channel of previews)if(offers[channel.id])
    channel.preview(guest,offers[channel.id],probabilities[channel.id],settings,details,label);
  }
  function start(id,guest,offers,settings){
   const channel=byId[id];
   if(!channel?.admit)return false;
   const offer=offers?.[id];
   if(channel.offer&&!offer)return false;
   const target=channel.select?channel.select(guest,offer,settings):offer;
   return (!channel.select||target!=null&&target!==false)&&channel.admit(guest,target,settings);
  }
  function distribution(guest,offers,settings=Balance.decisions){
   const personality=guest.personality??{},activity=Math.max(.25,Math.min(2,personality.activity??1));
   const weights={};let total=0;
   for(const channel of channels){
    const offer=offers[channel.id];
    const raw=channel.offer&&!offer?0:channel.weight(personality,offer,settings,activity);
    const weight=Number.isFinite(raw)&&raw>0?raw:0;
    weights[channel.id]=weight;total+=weight;
   }
   if(total===Infinity){
    let largest=0;for(const channel of channels)largest=Math.max(largest,weights[channel.id]);
    total=0;for(const channel of channels)total+=weights[channel.id]/=largest;
   }
   if(!total){for(const channel of channels)weights[channel.id]=channel.id==='explore'?1:0;return weights}
   for(const channel of channels)weights[channel.id]/=total;
   return weights;
  }
  function choose(guest,offers,random,settings=Balance.decisions){
   const odds=distribution(guest,offers,settings);let roll=random();
   for(const channel of channels){const probability=odds[channel.id];if(probability>0&&(roll-=probability)<0)return channel.id}
   return 'explore';
  }
  return Object.freeze({channels,labels,offersFor,afterDecision,preview,start,distribution,choose,weighted});
 }
 return Object.freeze({...create(),create,indoorChannels});
})();
if(typeof module!=='undefined')module.exports=ParkRecreationPolicy;
