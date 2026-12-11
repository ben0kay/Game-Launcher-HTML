'use strict';
// Shared counter service for small shops that open directly onto public paving.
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
  const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz),step=g.pace*dt;
  if(d>1e-5){g.heading=Math.atan2(dx,dz);g.walk+=Math.min(d,step)*5}
  if(d>step){g.x+=dx/d*step;g.z+=dz/d*step;return false}
  g.x=p.x;g.z=p.z;return true;
 }
 function create() {
  let shops=new Map(),activeServices=defaultServices;
  const wantsService=g=>activeServices.some(def=>wantsEffect(g,def));
  function sync(builds,net) {
   const next=new Map(),offered=new Set(defaultServices);
   for(const build of builds){
    const def=M.items[build.id]?.service;
    if(!def)continue;
    offered.add(def);
    const id=M.ownerKey(build),point=access(build,net);
    const previous=shops.get(id);
    const shop=previous?.build===build?previous:{id,line:[],departing:[],served:0,revenue:0};
    Object.assign(shop,{build,def,front:M.shopFront(build),access:point,route:point?R.routeMap(net,point.entry):null});
    next.set(id,shop);
   }
   shops=next;
   activeServices=[...offered];
  }
  const available=(g,shop)=>shop?.access&&shop.line.length<shop.def.capacity&&g.money>=shop.def.price;
  function destination(g,random) {
   const choices=[...shops.values()].filter(shop=>available(g,shop)&&wantsEffect(g,shop.def)&&
    (g.node===shop.access.entry||shop.route[g.node]>=0));
   return choices[Math.floor(random()*choices.length)]||null;
  }
  function join(g,shop) {
   if(!available(g,shop)||g.node!==shop.access.entry||!wantsEffect(g,shop.def))return false;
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
     g.stage='wandering';g.shopId=null;g.node=g.shopExit;g.target=null;g.previous=-1;g.y=0;g.turnWait=0;
     shop.departing.splice(i,1);
    }
    for(let i=0;i<shop.line.length;i++){
     const g=shop.line[i],side=-.2-i*1.2;
     if(!walk(g,position(shop,side),dt)||i>0)continue;
     g.heading=Math.atan2(-shop.front.dx,-shop.front.dz);
     g.serviceTime+=dt;
     if(g.serviceTime<shop.def.seconds)continue;
     const {price,effects,servedThought}=shop.def;
     g.money-=price;
     for(const [need,effect] of Object.entries(effects))Needs.relieve(g,need,effect.relief);
     Needs.applyEvent(g,shop.def);
     g.shopCooldown=12;g.shopThought=servedThought;g.thought=servedThought;
     g.stage='shopExit';g.shopStep=0;g.shopWalk=[position(shop,1.35),center(g.shopExit)];
     shop.departing.push(g);shop.line.shift();shop.served++;shop.revenue+=price;pay(price);
     break;
    }
   }
  }
  function protects(build,alternateNet) {
   for(const shop of shops.values()){
    const active=[...shop.line,...shop.departing];
    if(!active.length)continue;
    if(shop.build===build)return true;
    if(alternateNet&&active.some(g=>alternateNet.distance[g.shopExit]<0))return true;
   }
   return false;
  }
  return {sync,wantsService,destination,join,tick,protects,get shops(){return shops}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShops;
