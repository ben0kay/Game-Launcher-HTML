'use strict';
const ParkGuestPricing=(function(){
 const roundGuestMoney=value=>Math.round((value+Number.EPSILON)*100)/100;
 function create(items){
  const PRICE_MAX=100;
  function defaultGuestPrice(b){const item=items[b?.id],def=item?.ride||item?.service||item?.carnival;return Number.isFinite(def?.price)?def.price:null}
  const sellingPrice=(b,base)=>base===null?null:Number.isFinite(b.price)?roundGuestMoney(Math.max(0,Math.min(PRICE_MAX,b.price))):base;
  function guestPrice(b){return sellingPrice(b,defaultGuestPrice(b))}
  function setGuestPrice(b,value){if(defaultGuestPrice(b)===null||!Number.isFinite(value))return false;b.price=roundGuestMoney(Math.max(0,Math.min(PRICE_MAX,value)));return true}
  function resetGuestPrice(b){if(defaultGuestPrice(b)===null)return false;delete b.price;return true}
  // A zero baseline has no percentage adjustment. Keep the existing absolute-price API.
  function guestPriceAdjustment(b){const base=defaultGuestPrice(b);return base>0?(sellingPrice(b,base)/base-1)*100:null}
  function setGuestPriceAdjustment(b,percent){
   const base=defaultGuestPrice(b);
   if(!(base>0)||!Number.isFinite(percent))return false;
   return setGuestPrice(b,base*(1+Math.max(-100,Math.min(100*(PRICE_MAX/base-1),percent))/100));
  }
  // Balance uses percentage points; no asset IDs or hardcoded dollar prices.
  const spendingPolicy=Object.freeze({maxHappinessTolerance:20,moderateSensitivity:2,highSensitivity:2.6,needRelief:.5,urgentStart:85,criticalNeed:95,refusalRetry:15,refusalLimit:4});
  const clamp01=n=>Math.max(0,Math.min(1,n));
  function priceTolerance(g){
   const mood=Number.isFinite(g?.mood)?Math.max(0,Math.min(100,g.mood)):50;
   return (mood-50)*spendingPolicy.maxHappinessTolerance/50;
  }
  function priceAcceptance(g,b,need,fee,tolerance){
   const item=items[b?.id],service=item?.service,effects=service?.effects,base=(item?.ride||service||item?.carnival)?.price;
   if(!(base>0)||effects&&Object.hasOwn(effects,'toilet'))return 1;
   const offered=fee??sellingPrice(b,base);
   if(offered===0)return 1;
   const adjustment=(offered/base-1)*100;
   const severity=need==='hunger'||need==='thirst'?(effects&&Object.hasOwn(effects,need)?g?.[need]:0):
    need?0:Math.max(effects&&Object.hasOwn(effects,'hunger')?(g?.hunger??0):0,effects&&Object.hasOwn(effects,'thirst')?(g?.thirst??0):0);
   const hungerThirst=Number.isFinite(severity)?Math.max(0,Math.min(100,severity)):0;
   const sensitivity=service?.merchandise||item?.carnival?spendingPolicy.highSensitivity:spendingPolicy.moderateSensitivity;
   const urgency=clamp01((hungerThirst-60)/40);
   const excess=Math.max(0,adjustment-(tolerance??priceTolerance(g)));
   const chance=clamp01(1-excess*sensitivity*(1-spendingPolicy.needRelief*urgency)/100);
   // Critical needs must still be able to use an affordable service.
   const floor=clamp01((hungerThirst-spendingPolicy.urgentStart)/(spendingPolicy.criticalNeed-spendingPolicy.urgentStart));
   return Math.max(floor,chance>1-1e-10?1:chance<1e-10?0:chance);
  }
  function acceptsPrice(g,b,random,need,fee,tolerance){const chance=priceAcceptance(g,b,need,fee,tolerance);return chance>=1||chance>0&&random()<chance}
  function purchaseDecision(g,b,random,need,fee=guestPrice(b),tolerance){
   if(!Number.isFinite(fee)||!Number.isFinite(g.money)||g.money<fee)return 'unaffordable';
   return acceptsPrice(g,b,random,need,fee,tolerance)?'accepted':'tooExpensive';
  }
  // Only visitors who actually refuse a price allocate bounded visit-local history.
  const refusals=new WeakMap();
  const visitClock=g=>Number.isFinite(g.visitTime)?g.visitTime:0;
  function priceVisitAllowed(g,b){
   const entries=refusals.get(g);if(!entries)return true;
   const now=visitClock(g);
   for(const entry of entries){
    if(entry.build!==b||entry.until<=now)continue;
    const effects=items[b?.id]?.service?.effects;
    if(entry.reason==='tooExpensive'&&effects&&
     (Object.hasOwn(effects,'hunger')&&g.hunger>=spendingPolicy.criticalNeed||
      Object.hasOwn(effects,'thirst')&&g.thirst>=spendingPolicy.criticalNeed))return true;
    return false;
   }
   return true;
  }
  function priceServiceRetryPending(g){
   const entries=refusals.get(g);if(!entries)return false;
   const now=visitClock(g);
   for(const entry of entries){
    if(entry.until<=now||priceVisitAllowed(g,entry.build))continue;
    const effects=items[entry.build?.id]?.service?.effects;
    if(!effects)continue;
    for(const need of ['hunger','thirst','toilet'])if(Object.hasOwn(effects,need)&&g[need]>=effects[need].threshold)return true;
   }
   return false;
  }
  function rememberPriceRefusal(g,b,reason){
   let entries=refusals.get(g);if(!entries){entries=[];refusals.set(g,entries);}
   const now=visitClock(g);
   for(let i=entries.length-1;i>=0;i--)if(entries[i].build===b||entries[i].until<=now)entries.splice(i,1);
   if(entries.length>=spendingPolicy.refusalLimit)entries.shift();
   entries.push({build:b,reason,until:now+spendingPolicy.refusalRetry});
  }
  return {PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,guestPriceAdjustment,setGuestPriceAdjustment,roundGuestMoney,spendingPolicy,priceTolerance,priceAcceptance,acceptsPrice,purchaseDecision,priceVisitAllowed,priceServiceRetryPending,rememberPriceRefusal};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGuestPricing;
