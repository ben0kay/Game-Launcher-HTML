'use strict';
const ParkGuestPricing=(function(){
 function create(items){
  const PRICE_MAX=100;
  function defaultGuestPrice(b){const item=items[b?.id],def=item?.ride||item?.service||item?.carnival;return Number.isFinite(def?.price)?def.price:null}
  function guestPrice(b){const base=defaultGuestPrice(b);return base===null?null:Number.isFinite(b.price)?Math.max(0,Math.min(PRICE_MAX,Math.round(b.price))):base}
  function setGuestPrice(b,value){if(defaultGuestPrice(b)===null||!Number.isFinite(value))return false;b.price=Math.max(0,Math.min(PRICE_MAX,Math.round(value)));return true}
  function resetGuestPrice(b){if(defaultGuestPrice(b)===null)return false;delete b.price;return true}
  return {PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGuestPricing;
