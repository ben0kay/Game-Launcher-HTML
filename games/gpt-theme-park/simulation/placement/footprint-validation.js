'use strict';
const ParkFootprintValidation=(function(){
 function create({items,T,footprint,inside,owned,reserved,tileKey,publicPath,accessMap,tracks,cells,ports,at,placementLock,occupancy,coaster}){
  function check(s,id,x,z,rot=0,map=occupancy(s)){
   return placementLock(s,id)||validateFootprint(s,id,x,z,rot,map);
  }
  function validateFootprint(s,id,x,z,rot,map,restoring=false){
   const f=footprint(id,x,z,rot);if(!f||!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(rot)||rot<0||rot>3)return {ok:false,reason:'Invalid footprint'};
   const placement=items[id].capabilities?.placement;
   if(placement==='landPurchase')return {ok:false,reason:'Use the land purchase tool'};
   if(!inside(x,z)||!inside(x+f.w-1,z+f.h-1))return {ok:false,reason:'Outside owned park land'};
   for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){if(!owned(s,X,Z))return {ok:false,reason:'Outside owned park land'};if(reserved(X,Z)&&items[id].cat!=='paths')return {ok:false,reason:'Keep the entrance clear'};const k=tileKey({x:X,z:Z}),base=s.builds[map.get(k)];if(map.has(k)&&!(restoring&&placement==='scenery'&&publicPath(base?.id)&&!map.scenery?.has(k)))return {ok:false,reason:'Space already occupied'}}
   if(!restoring){
    if(coaster?.footprintBlocked({id,x,z,rot},coaster.strictTiles(s.builds)))return {ok:false,reason:'Keep the coaster track and supports clear'};
    if(placement==='queuePath')return {ok:false,reason:'Start a queue from a ride entrance'};
    const access=accessMap(s),channels=tracks(s.builds);
    for(const k of cells(f))if(channels.has(k)&&!publicPath(id))return {ok:false,reason:'Keep the ride track clear'};
    for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){const p=access.get(tileKey({x:X,z:Z}));if(p&&!(p.role==='exit'&&publicPath(id)))return {ok:false,reason:p.role==='entrance'?'Reserved ride queue entrance':'Keep ride exit clear'}}
    for(const p of ports(id,x,z,rot)){
     if(!owned(s,p.x,p.z)||reserved(p.x,p.z)||access.has(tileKey(p))||channels.has(tileKey(p)))return {ok:false,reason:'Entrance and exit need clear tiles'};
     const b=at(s,map,p.x,p.z);if(map.scenery?.has(tileKey(p))||b&&!(p.role==='exit'&&publicPath(b.id)))return {ok:false,reason:'Entrance and exit need clear tiles'};
    }
    if(items[id].track){
     const sockets=T.anchors({id,x,z,rot},items[id]);
     for(const p of [sockets.launch,sockets.return])if(!owned(s,p.x,p.z)||reserved(p.x,p.z)||map.has(tileKey(p))||access.has(tileKey(p))||channels.has(tileKey(p)))return {ok:false,reason:'Leave space behind the station for both track sockets'};
    }
    if(publicPath(id)&&tracks(s.builds.filter(b=>b.route&&!b.route.complete)).has(tileKey({x,z})))return {ok:false,reason:'Complete the ride circuit before crossing it'};
   }
   if(!restoring&&s.cash<items[id].cost)return {ok:false,reason:'Not enough cash'};
   return {ok:true,reason:'Ready to build',f};
  }
  return {check,validateFootprint};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFootprintValidation;
