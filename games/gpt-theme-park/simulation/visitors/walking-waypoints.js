'use strict';
// Public-path waypoint variation only; graph nodes and service-owned motion are unchanged.
const ParkWalkingWaypoints=(()=>{
 const defaults=Object.freeze({personal:.26,variation:.065}); // Fractions of tile width; total <= .325.
 function hash(value){
  value=Math.imul(value^(value>>>16),0x7feb352d);
  value=Math.imul(value^(value>>>15),0x846ca68b);
  return (value^(value>>>16))>>>0;
 }
 const signed=seed=>hash(seed)/4294967295*2-1;
 function create(center,tileSize,config=defaults){
  const personal=Math.min(.45,Math.max(0,Number(config.personal)||0)),variation=Math.min(.45-personal,Math.max(0,Number(config.variation)||0));
  const cache=new WeakMap();
  // Pure, stable pseudo-random values independent of the gameplay random stream.
  function point(g,key,net,spread=true){
   const p=center(key);
   if(!spread||!Number.isSafeInteger(g.id)||!net.paths.has(key)||net.distance[key]===0||net.preciseWaypoints?.has(key))return p;
   const id=hash(g.id),tile=hash(id^Math.imul(key+1,0x9e3779b1));
   p.x+=tileSize*(personal*signed(id^0x1987a6d3)+variation*signed(tile^0x26cf8421));
   p.z+=tileSize*(personal*signed(id^0x7acb1359)+variation*signed(tile^0x19f0c4a7));
   return p;
  }
  function destination(g,net,spread=true,reuseRecord=false){
   const previous=cache.get(g);
   if(previous?.key===g.target&&previous.net===net&&previous.spread===spread)return previous.point;
   const value=point(g,g.target,net,spread);
   if(reuseRecord&&previous){
    previous.key=g.target;previous.net=net;previous.spread=spread;previous.point=value;
   }else cache.set(g,{key:g.target,net,spread,point:value});
   return value;
  }
  function arrived(g,reuseRecord=false){
   if(!reuseRecord){cache.delete(g);return;}
   const previous=cache.get(g);
   // Release the graph and point. Cadence may still hold the old point.
   if(previous){previous.net=null;previous.point=null;}
  }
  function preciseNodes(net,facilities){
   const nodes=new Set(net.roots);
   for(const f of facilities)for(const key of [f.entry,f.exit])if(Number.isInteger(key)&&net.paths.has(key))nodes.add(key);
   return nodes;
  }
  return {point,destination,arrived,preciseNodes};
 }
 return {create,defaults};
})();
if(typeof module!=='undefined')module.exports=ParkWalkingWaypoints;
