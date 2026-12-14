'use strict';
// Permanent map entrance and admission quotes, independent of door animation.
const ParkGate=(()=>{
 const PRICE_MAX=1000;
 const validPrice=n=>Number.isSafeInteger(n)&&n>=0&&n<=PRICE_MAX;
 const normalizePrice=n=>validPrice(n)&&n>0?n:undefined;
 function target(M){
  const gate=M.MAP.entrances[0],tile=M.TILE;
  // Conservative authored grand entrance envelope, including folded doors.
  return Object.freeze({id:'map-entrance:'+gate.id,mapEntrance:true,f:Object.freeze({x:(gate.x-8.3)/tile,z:(gate.z-1.5)/tile,w:16.6/tile,h:4.3/tile}),height:10.6});
 }
 function create(park,{onPayment=()=>{},onTurnaway=()=>{},map=null}={}){
  const entrances=new Map((map?.entrances??[]).map((descriptor,index)=>[descriptor.id,{
   descriptor,permanent:index===0,available:descriptor.available!==false
  }]));
  const main=entrances.values().next().value;
  let topology=null,access=new Map();
  function syncAccess(net){
   if(topology===net.paths)return;
   topology=net.paths;
   access=new Map();
   for(const [id,entry] of entrances)access.set(id,Object.freeze(entry.descriptor.keys.filter(key=>net.paths.has(key))));
  }
  const empty=Object.freeze([]);
  const accessFor=(id=main?.descriptor.id)=>access.get(id)??empty;
  const entranceFor=id=>entrances.get(id??main?.descriptor.id);
  function setAvailable(id,available){
   const entry=entrances.get(id);
   if(!entry||typeof available!=='boolean')return false;
   entry.available=available;
   return true;
  }
  const price=()=>normalizePrice(park.entrancePrice)??0;
  function setPrice(n){if(!validPrice(n))return false;if(n===0)delete park.entrancePrice;else park.entrancePrice=n;return true}
  function quote(g){if(g.entranceQuote===undefined)g.entranceQuote=price();return g.entranceQuote}
  function admit(g,open=true){
   if(g.role||g.stage!=='arriving'&&!g.entranceDecision)return false;
   if(g.entranceDecision!==undefined)return g.entranceDecision==='admitted';
   if(g.inside)return false;
   const amount=quote(g);
   if(!open||entrances.size&&!entranceFor(g.entranceId)?.available){g.entranceDecision='closed';return false}
   if(!Number.isFinite(g.money)||g.money<amount){g.entranceDecision='unaffordable';onTurnaway();return false}
   g.entranceDecision='admitted';
   if(amount){g.money-=amount;onPayment(amount,'ticket')}
   return true;
  }
  return {price,setPrice,quote,admit,syncAccess,accessFor,entranceFor,setAvailable,main};
 }
 return {PRICE_MAX,normalizePrice,target,create};
})();
if(typeof module!=='undefined')module.exports=ParkGate;
