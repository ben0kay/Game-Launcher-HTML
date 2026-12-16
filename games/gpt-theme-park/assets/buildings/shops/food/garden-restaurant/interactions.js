'use strict';
// Public terrace and dining hall share one flat walkable area.
const ParkGardenRestaurantPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
 const L=typeof ParkGardenRestaurantInterior!=='undefined'?ParkGardenRestaurantInterior:require('./interior.js');
 const id='restaurant';
 function create({model,getShops,isOpen}){
  const name=model.items[id].name;
  let indexed=null,byNode=new Map();
  function nearby(pose){
   const tile={x:Math.floor(pose.x/model.TILE),z:Math.floor(pose.z/model.TILE)};
   if(!model.inside(tile.x,tile.z))return [];
   const shops=getShops().shops;
   // Rebuild only on shop topology replacement, and only when player targeting runs.
   if(shops!==indexed){
    indexed=shops;byNode=new Map();
    for(const shop of shops.values()){
     if(shop.build.id!==id||!shop.access)continue;
     for(const node of new Set([shop.access.entry,shop.access.exit])){
      if(!byNode.has(node))byNode.set(node,[]);
      byNode.get(node).push(shop);
     }
    }
   }
   const node=model.tileKey(tile);
   return (byNode.get(node)??[]).map(shop=>{
    const f=shop.front,lateral=(pose.x-f.x)*f.dz-(pose.z-f.z)*f.dx;
    return {shop,node,point:{x:f.x+f.dz*lateral+f.dx*(f.edge-.35),z:f.z-f.dx*lateral+f.dz*(f.edge-.35),y:1.6}};
   });
  }
  function available({shop,node}){
   return isOpen()&&getShops().shops.get(shop.id)===shop&&
    (shop.access?.entry===node||shop.access?.exit===node)&&model.operationalAvailable(shop.build,!!shop.access);
  }
  function quote(candidate){
   return {name,price:candidate.inside?(model.guestPrice(candidate.shop.build)??candidate.shop.def.price):null,
    reason:available(candidate)?null:'Restaurant unavailable',instructions:candidate.inside?'E to see meal price':'E to enter restaurant · Free'};
  }
  function space({shop}){
   return Play.space({mode:'walkable',frame:shop.front,entry:L.entry,bounds:L.bounds,
    obstacles:L.obstacles(shop.def.tables),points:L.points});
  }
  function walkable(candidate){
   if(!available(candidate))return null;
   const {shop}=candidate,{x,z,rot}=shop.build;
   const space=Play.space({mode:'walkable',frame:shop.front,entry:L.entry,bounds:L.bounds,
    obstacles:L.obstacles(shop.def.tables),entrance:{halfWidth:.90}});
   return {space,valid:()=>available(candidate)&&shop.build.x===x&&shop.build.z===z&&shop.build.rot===rot};
  }
  function walkTarget(candidate){
   const f=candidate.shop.front,p=L.points[0].anchor;
   return {...candidate,inside:true,point:{x:f.x+f.dz*p.x+f.dx*p.z,z:f.z-f.dx*p.x+f.dz*p.z,y:(f.y??0)+p.y}};
  }
  function start(candidate){
   if(!available(candidate))return null;
   const {shop}=candidate,{x,z,rot}=shop.build;
   let menu=false;
   return {
    valid:()=>available(candidate)&&shop.build.x===x&&shop.build.z===z&&shop.build.rot===rot,
    view:()=>({name:menu?name+' · Meal price':name,price:menu?(model.guestPrice(shop.build)??shop.def.price):null,
     instructions:'WASD to explore restaurant · Esc to leave'}),
    input(action){if(action!=='menu')return false;menu=true;return true;},
    result:()=>null,cancel(){}
   };
  }
  return {id,nearby,quote,space,start,walkable,walkTarget,walkAction:()=> 'Meal price shown above'};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantPlay;
