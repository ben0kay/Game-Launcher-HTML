'use strict';
const ParkGuestPricing=(function(){
 const roundGuestMoney=value=>Math.round((value+Number.EPSILON)*100)/100;
 function create(items){
  const PRICE_MAX=100;
  function defaultGuestPrice(b){const item=items[b?.id],def=item?.ride||item?.service||item?.carnival;return Number.isFinite(def?.price)?def.price:null}
  function guestPrice(b){const base=defaultGuestPrice(b);return base===null?null:Number.isFinite(b.price)?roundGuestMoney(Math.max(0,Math.min(PRICE_MAX,b.price))):base}
  function setGuestPrice(b,value){if(defaultGuestPrice(b)===null||!Number.isFinite(value))return false;b.price=roundGuestMoney(Math.max(0,Math.min(PRICE_MAX,value)));return true}
  function resetGuestPrice(b){if(defaultGuestPrice(b)===null)return false;delete b.price;return true}
  // A zero baseline has no percentage adjustment. Keep the existing absolute-price API.
  function guestPriceAdjustment(b){const base=defaultGuestPrice(b);return base>0?(guestPrice(b)/base-1)*100:null}
  function setGuestPriceAdjustment(b,percent){
   const base=defaultGuestPrice(b);
   if(!(base>0)||!Number.isFinite(percent))return false;
   return setGuestPrice(b,base*(1+Math.max(-100,Math.min(100*(PRICE_MAX/base-1),percent))/100));
  }
  // Balance uses percentage points; no asset IDs or hardcoded dollar prices.
  const spendingPolicy=Object.freeze({maxHappinessTolerance:20,moderateSensitivity:2,highSensitivity:2.6,needRelief:.5,urgentStart:85,criticalNeed:95});
  const clamp01=n=>Math.max(0,Math.min(1,n));
  function priceTolerance(g){
   const mood=Number.isFinite(g?.mood)?Math.max(0,Math.min(100,g.mood)):50;
   return (mood-50)*spendingPolicy.maxHappinessTolerance/50;
  }
  function priceAcceptance(g,b,need){
   const item=items[b?.id],service=item?.service,effects=service?.effects;
   const adjustment=guestPriceAdjustment(b);
   if(adjustment===null||guestPrice(b)===0||effects&&Object.hasOwn(effects,'toilet'))return 1;
   const severity=need==='hunger'||need==='thirst'?(effects&&Object.hasOwn(effects,need)?g?.[need]:0):
    need?0:Math.max(effects&&Object.hasOwn(effects,'hunger')?(g?.hunger??0):0,effects&&Object.hasOwn(effects,'thirst')?(g?.thirst??0):0);
   const hungerThirst=Number.isFinite(severity)?Math.max(0,Math.min(100,severity)):0;
   const sensitivity=service?.merchandise||item?.carnival?spendingPolicy.highSensitivity:spendingPolicy.moderateSensitivity;
   const urgency=clamp01((hungerThirst-60)/40);
   const excess=Math.max(0,adjustment-priceTolerance(g));
   const chance=clamp01(1-excess*sensitivity*(1-spendingPolicy.needRelief*urgency)/100);
   // Critical needs must still be able to use an affordable service.
   const floor=clamp01((hungerThirst-spendingPolicy.urgentStart)/(spendingPolicy.criticalNeed-spendingPolicy.urgentStart));
   return Math.max(floor,chance>1-1e-10?1:chance<1e-10?0:chance);
  }
  function acceptsPrice(g,b,random,need){const chance=priceAcceptance(g,b,need);return chance>=1||chance>0&&random()<chance}
  return {PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,guestPriceAdjustment,setGuestPriceAdjustment,roundGuestMoney,spendingPolicy,priceTolerance,priceAcceptance,acceptsPrice};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGuestPricing;
