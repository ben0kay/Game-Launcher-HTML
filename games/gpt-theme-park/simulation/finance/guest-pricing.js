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
  return {PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,guestPriceAdjustment,setGuestPriceAdjustment,roundGuestMoney};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGuestPricing;
