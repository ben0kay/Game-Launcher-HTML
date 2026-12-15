'use strict';

const ParkRecreationChannels=(()=>{
 const Policy=typeof ParkRecreationPolicy!=='undefined'?ParkRecreationPolicy:require('./recreation-policy.js');
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const rideEligible=g=>g.cooldown<=0&&!(g.rideDecisionCooldown>0);
 function create({rides,shops,carnival,guests,chooseNext,headToShop,random,recreationChannels=[],Model,Needs}){
  function detail(g,record,probability,label){
   const result={label:label(record),probability};
   if(Model?.priceAcceptance){const fee=Model.guestPrice(record.build);
    result.purchaseProbability=probability*(g.money>=fee?Model.priceAcceptance(g,record.build,null,fee):0);
   }
   return result;
  }
  const handlers={
   ride:{
    eligible:rideEligible,
    offer:rides.recreationOffer,
    select:(g,offer,settings)=>rides.chooseRecreation(g,offer,random,settings),
    admit(g,ride){
     g.stage='headingRide';g.rideId=ride.id;g.queueWait=0;chooseNext(g);return true;
    },
    afterDecision(g,offer){
     if(!offer&&rideEligible(g))g.rideDecisionCooldown=Balance.decisions.rideDecisionRetry;
    },
    preview(g,offer,probability,settings,details,label){
     const total=offer.pool.reduce((sum,ride)=>sum+rides.recreationWeight(g,ride,settings),0);
     for(const ride of offer.pool)if(total>0)details.push(detail(g,ride,probability*rides.recreationWeight(g,ride,settings)/total,label));
    }
   },
   shopping:{
    eligible:(g,shopBlocked)=>!shopBlocked&&g.shopCooldown<=0,
    offer:shops.browseOffer,
    select(_g,{pool}){return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]},
    preview(g,offer,probability,_settings,details,label){for(const shop of offer.pool)details.push(detail(g,shop,probability/offer.pool.length,label));},
    admit(g,shop){
     if(!shops.reserveBrowse(g,shop))return false;
     g.browseTrip=true;
     if(headToShop(g,shop))return true;
     shops.releaseBrowse(g);g.browseTrip=false;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
     return false;
    }
   },
   carnival:{
    eligible:g=>g.cooldown<=0,
    offer:carnival.recreationOffer,
    // Carnival already owns selection and reservation as one party action.
    admit:(g,offer)=>carnival.chooseRecreation(g,offer,guests()),
    preview(g,offer,probability,_settings,details,label){if(!carnival.recreationWeight)return;const total=offer.pool.reduce((sum,game)=>sum+carnival.recreationWeight(g,game),0);for(const game of offer.pool)if(total>0)details.push(detail(g,game,probability*carnival.recreationWeight(g,game)/total,label));}
   },
   explore:{admit:()=>false} // The activity planner continues normal wandering.
  };
  // All indoor attractions use the same browse claim and admission lifecycle.
  for(const channel of Policy.indoorChannels)handlers[channel.id]={
   ...handlers.shopping,
   offer:g=>shops.attractionOffer?.(g,channel.id)??null,
   select:(g,offer)=>Policy.weighted(offer.pool,shop=>shops.attractionWeight(g,shop),random),
   preview(g,offer,probability,_settings,details,label){
    const total=offer.pool.reduce((sum,shop)=>sum+shops.attractionWeight(g,shop),0);
    for(const shop of offer.pool)if(total>0)details.push(detail(g,shop,probability*shops.attractionWeight(g,shop)/total,label));
   }
  };
  if(!Array.isArray(recreationChannels))throw new TypeError('Recreation channels must be an array');
  for(const channel of recreationChannels)if(typeof channel?.offer!=='function'||typeof channel.admit!=='function')
   throw Error('Live recreation requires offer and admission hooks: '+channel?.id);
  return Policy.create([...Policy.channels.map(channel=>({...channel,...handlers[channel.id]})),...recreationChannels]);
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkRecreationChannels;
