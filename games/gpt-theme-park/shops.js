'use strict';
// Shared shops use public paving for access, with counter service or indoor visits.
const ParkShops=(()=>{
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('./model.js');
 const R=typeof ParkRides!=='undefined'?ParkRides:require('./rides.js');
 const defaultServices=Object.values(M.items).flatMap(item=>item.service?.seekWithoutShop?[item.service]:[]);
 function wantsEffect(guest,service){
  for(const need in service.effects){
   if(guest[need]>=service.effects[need].threshold)return true;
  }
  return false;
 }
 function center(k){const {x,z}=M.tilePosition(k);return {x:x*M.TILE+1,z:z*M.TILE+1}}
 function access(build,net) {
  const f=M.shopFront(build);
  const key=p=>M.inside(p.x,p.z)&&net.distance[M.tileKey(p)]>=0?M.tileKey(p):-1;
  const left=key(f.left),right=key(f.right);
  if(left<0&&right<0)return null;
  return {entry:left>=0?left:right,exit:right>=0?right:left};
 }
 function position(shop,side) {
  const {x,z,dx,dz,edge}=shop.front;
  return {x:x+dx*(edge-.33)+dz*side,z:z+dz*(edge-.33)-dx*side};
 }
 function walk(g,p,dt) {
  const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz),step=Needs.walkingPace(g)*dt;
  if(d>1e-5){g.heading=Math.atan2(dx,dz);g.walk+=Math.min(d,step)*5}
  if(d>step){g.x+=dx/d*step;g.z+=dz/d*step;return false}
  g.x=p.x;g.z=p.z;return true;
 }
 const price=shop=>M.guestPrice(shop.build)??shop.def.price;
 const capacity=shop=>shop.build.visitCapacity??shop.def.capacity;
 const duration=shop=>shop.build.visitSeconds??shop.def.seconds;
 function canEnter(g,shop){
  if(!shop?.access||shop.build.open===false||M.constructing(shop.build)||g.money<price(shop))return false;
  if(shop.def.indoor)return shop.indoorGuests.length<capacity(shop)&&g.lastIndoorShop!==shop.id;
  return shop.line.length<capacity(shop)&&wantsEffect(g,shop.def);
 }
 function leaveShop(shop,g,waypoints){
  g.stage='shopExit';g.shopStep=0;g.shopWalk=[...waypoints,center(g.shopExit)];
  shop.departing.push(g);
 }
 function completeService(shop,g,pay){
  const {effects,servedThought}=shop.def,fee=g.shopQuote??price(shop);
  delete g.shopQuote;
  g.money-=fee;
  for(const [need,effect] of Object.entries(effects))Needs.relieve(g,need,effect.relief);
  Needs.applyEvent(g,shop.def);
  g.shopCooldown=12;g.shopThought=servedThought;g.thought=servedThought;
  shop.served++;shop.revenue+=fee;
  if(fee)pay(fee);
 }
 function create() {
  let shops=new Map(),activeServices=defaultServices,indoorShops=[];
  const wantsService=g=>activeServices.some(def=>wantsEffect(g,def));
  function sync(builds,net) {
   const next=new Map(),offered=new Set(defaultServices);
   for(const build of builds){
    const def=M.items[build.id]?.service;
    if(!def)continue;
    if(!def.indoor)offered.add(def);
    const id=M.ownerKey(build),point=access(build,net);
    const previous=shops.get(id);
    const shop=previous?.build===build?previous:{id,line:[],indoorGuests:[],departing:[],served:0,revenue:0};
    Object.assign(shop,{build,def,front:M.shopFront(build),access:point,route:point?R.routeMap(net,point.entry):null});
    if(def.indoor){
     const {x,z,dx,dz,edge}=shop.front;
     shop.door={x:x+dx*(edge-.55),z:z+dz*(edge-.55)};
    }
    next.set(id,shop);
   }
   shops=next;
   activeServices=[...offered];
   indoorShops=[...next.values()].filter(shop=>shop.def.indoor);
  }
  function destination(g,random,indoor=false) {
   if(indoor&&!indoorShops.length)return null;
   const candidates=indoor?indoorShops:[...shops.values()].filter(shop=>!shop.def.indoor);
   const choices=candidates.filter(shop=>canEnter(g,shop)&&
    (g.node===shop.access.entry||shop.route[g.node]>=0));
   return choices[Math.floor(random()*choices.length)]||null;
  }
  function join(g,shop) {
   if(!canEnter(g,shop)||g.node!==shop.access.entry)return false;
   g.shopQuote=price(shop);
   if(shop.def.indoor){
    g.stage='shopEntry';g.shopId=shop.id;g.target=null;
    g.shopExit=shop.access.entry;g.serviceTime=duration(shop);
    g.thought='browsing';
    shop.indoorGuests.push(g);
    return true;
   }
   g.stage='shopLine';g.shopId=shop.id;g.target=null;g.shopExit=shop.access.exit;g.serviceTime=0;g.y=.15;
   shop.line.push(g);return true;
  }
  function tick(dt,pay) {
   for(const shop of shops.values()){
    for(let i=shop.departing.length-1;i>=0;i--){
     const g=shop.departing[i];
     if(!walk(g,g.shopWalk[g.shopStep],dt))continue;
     g.shopStep++;
     if(g.shopStep<g.shopWalk.length)continue;
     g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.node=g.shopExit;g.target=null;g.previous=-1;g.y=0;g.turnWait=0;
     shop.departing.splice(i,1);
    }
    for(let i=shop.indoorGuests.length-1;i>=0;i--){
     const g=shop.indoorGuests[i];
     if(g.stage==='shopEntry'){
      if(walk(g,shop.door,dt))g.stage='shopInside';
      continue;
     }
     g.serviceTime-=dt;
     if(g.serviceTime>1e-6)continue;
     g.lastIndoorShop=shop.id;
     completeService(shop,g,pay);
     shop.indoorGuests.splice(i,1);
     leaveShop(shop,g,[]);
    }
    for(let i=0;i<shop.line.length;i++){
     const g=shop.line[i],side=-.2-i*1.2;
     if(!walk(g,position(shop,side),dt)||i>0)continue;
     g.heading=Math.atan2(-shop.front.dx,-shop.front.dz);
     g.serviceTime+=dt;
     if(g.serviceTime<shop.def.seconds)continue;
     completeService(shop,g,pay);
     leaveShop(shop,g,[position(shop,1.35)]);
     shop.line.shift();
     break;
    }
   }
  }
  function protects(build,alternateNet) {
   for(const shop of shops.values()){
    const active=[...shop.line,...shop.indoorGuests,...shop.departing];
    if(!active.length)continue;
    if(shop.build===build)return true;
    if(alternateNet&&active.some(g=>alternateNet.distance[g.shopExit]<0))return true;
   }
   return false;
  }
  return {sync,wantsService,destination,canEnter,join,tick,protects,price,capacity,duration,get shops(){return shops}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShops;
