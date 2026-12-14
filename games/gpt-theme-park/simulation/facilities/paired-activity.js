'use strict';
// Shared two-player session. Admission, fees, rewards and public exits belong
// to the managed service provider; this module owns only the local activity.
const ParkPairedActivity=(()=>{
 const prepare=shop=>{
  const {x,z,dx,dz}=shop.front,def=shop.def.pairedPlay;
  const world=([X,Z])=>({x:x+dz*X+dx*Z,z:z-dx*X+dz*Z});
  return {def,routes:def.routes.map(route=>[shop.door,...route.map(world)]),sideX:dz,sideZ:-dx};
 };
 const busy=shop=>shop.pair?.phase==='playing'||shop.pair?.phase==='draining'||shop.departing.length>0;
 function admit(shop,g){
  shop.pair??={phase:'forming',time:0,waiting:0,completed:false,ball:{x:0,y:0,z:0}};
  g.shopPair={slot:shop.indoorGuests.indexOf(g),index:0,ready:false,exitIndex:null,target:{x:0,z:0}};
 }
 function tick(shop,dt,open,walk,finish,duration){
  const pair=shop.pair;if(!pair)return;
  const guests=shop.indoorGuests,{def,routes,sideX,sideZ}=shop.pairGeometry;
  if(pair.phase!=='draining'&&(!open||guests.some(g=>g.departureReason))){
   pair.phase='draining';pair.completed=false;
  }
  if(pair.phase==='forming'){
   for(const g of guests){
    const s=g.shopPair,route=routes[s.slot];
    if(s.ready)continue;
    if(walk(g,route[s.index],dt)){
     if(s.index===0){g.stage='shopInside';g.shopActivity=shop.def.activity;}
     if(++s.index===route.length)s.ready=true;
    }
   }
   if(guests.length===2&&guests.every(g=>g.shopPair.ready)){
    pair.phase='playing';pair.time=0;pair.duration=duration(shop);
   }else if(guests.some(g=>g.shopPair.ready)){
    pair.waiting+=dt;
    if(pair.waiting>=def.waitSeconds)pair.phase='draining';
   }
  }
  if(pair.phase==='playing'){
   pair.time+=dt;
   const wave=Math.sin(pair.time*Math.PI/def.rallySeconds);
   for(const g of guests){
    const s=g.shopPair,p=routes[s.slot].at(-1),shift=def.lateral*wave*(s.slot===0?1:-1);
    s.target.x=p.x+sideX*shift;s.target.z=p.z+sideZ*shift;
    walk(g,s.target,dt);
   }
   const a=guests[0],b=guests[1],leg=pair.time/def.rallySeconds,t=leg%2,f=t<=1?t:2-t;
   pair.ball.x=a.x+(b.x-a.x)*f;pair.ball.z=a.z+(b.z-a.z)*f;
   pair.ball.y=1.05+1.35*Math.sin(Math.PI*f);
   if(pair.time>=pair.duration){pair.phase='draining';pair.completed=true;}
  }
  if(pair.phase==='playing')for(const g of guests){
   const other=guests[1-g.shopPair.slot];if(other)g.heading=Math.atan2(other.x-g.x,other.z-g.z);
  }
  if(pair.phase!=='draining')return;
  for(let i=guests.length-1;i>=0;i--){
   const g=guests[i],s=g.shopPair,route=routes[s.slot];
   // Reverse traversed segments; active players first return to baseline.
   if(s.exitIndex===null)s.exitIndex=s.index===0?-1:Math.min(route.length-1,s.index-1);
   if(s.exitIndex>=0){
    if(!walk(g,route[s.exitIndex],dt))continue;
    if(--s.exitIndex>=0)continue;
   }
   guests.splice(i,1);delete g.shopPair;delete g.shopActivity;delete g.shopApproach;
   finish(g,pair.completed);
  }
 }
 function status(shop){
  if(shop.pair?.phase==='playing')return 'In use';
  if(shop.pair?.phase==='draining'||shop.departing.length)return 'Finishing';
  if(shop.indoorGuests.length===2)return 'Players entering';
  if(shop.indoorGuests.length===1)return 'Waiting for opponent';
  return 'Available';
 }
 return {prepare,admit,tick,busy,status};
})();
if(typeof module!=='undefined')module.exports=ParkPairedActivity;
