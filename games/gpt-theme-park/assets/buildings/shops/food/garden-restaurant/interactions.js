'use strict';
// Open terrace only: the existing dining hall is a solid, non-walkable shell.
const ParkGardenRestaurantPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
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
   return {name,price:null,reason:available(candidate)?null:'Restaurant unavailable',instructions:'E to enter terrace · Free'};
  }
  function space({shop}){
   return Play.space({mode:'walkable',frame:shop.front,entry:{x:0,y:.215,z:5.35,heading:Math.PI},
    bounds:{minX:-8.40,maxX:8.40,minZ:1.15,maxZ:5.65},
    obstacles:shop.def.tables.map(t=>({minX:t.x-1.49,maxX:t.x+1.49,minZ:t.z-1.49,maxZ:t.z+1.49})),
    points:[{anchor:{x:0,y:1.8,z:1.18},action:'menu',instructions:'E to see meal price'},
     {anchor:{x:0,y:1.8,z:5.60},exit:true,instructions:'E to leave terrace'}]});
  }
  function start(candidate){
   if(!available(candidate))return null;
   const {shop}=candidate,{x,z,rot}=shop.build;
   let menu=false;
   return {
    valid:()=>available(candidate)&&shop.build.x===x&&shop.build.z===z&&shop.build.rot===rot,
    view:()=>({name:menu?name+' · Meal price':name,price:menu?(model.guestPrice(shop.build)??shop.def.price):null,
     instructions:'WASD to explore terrace · Esc to leave'}),
    input(action){if(action!=='menu')return false;menu=true;return true;},
    result:()=>null,cancel(){}
   };
  }
  return {id,nearby,quote,space,start};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantPlay;
