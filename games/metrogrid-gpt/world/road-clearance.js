'use strict';
const MetroRoadClearance=(function clearanceFactory(config,shape){
 const maxRadius=Math.max(...config.roadTypes.map(t=>config.totalWidth(t)))/(2*config.map.cellMetres);
 const radius=e=>config.totalWidth(config.type(e.typeId))/(2*config.map.cellMetres);
 const wide=e=>radius(e)>.5;
 const shared=(a,b)=>[a.a,a.b].some(p=>[b.a,b.b].some(q=>shape.equal(p,q)));
 const axis=e=>e.control?null:e.a.x===e.b.x?"z":e.a.z===e.b.z?"x":null;
 const near=(a,b,gap)=>{
  const p=a.samples||shape.points(a),q=b.samples||shape.points(b);
  for(const x of p)if(shape.distanceTo(b,x)<gap)return true;
  for(const x of q)if(shape.distanceTo(a,x)<gap)return true;
  return shape.conflicts(a,b);
 };
 function conflicts(a,b){
  if(shape.conflicts(a,b))return true;
  if(shared(a,b))return false;
  return near(a,b,radius(a)+radius(b)+.015);
 }
 function gridJoin(a,b,network){
  if(a.custom||b.custom||!axis(a)||!axis(b))return false;
  if(axis(a)===axis(b)){
   const k=axis(a)==="x"?"z":"x";
   // Collinear grid sections use the same corridor; centerline overlap
   // remains governed by the graph's existing edge occupancy checks.
   return a.a[k]===b.a[k];
  }
  const h=axis(a)==="x"?a:b,v=h===a?b:a;
  const p={x:v.a.x,z:h.a.z};
  const on=(e,k)=>p[k]>=Math.min(e.a[k],e.b[k])&&p[k]<=Math.max(e.a[k],e.b[k]);
  if(on(h,"x")&&on(v,"z"))return true;
  // Allow the short continuation immediately beyond a real grid intersection,
  // not unrelated parallel corridors. Grid edges are one cell long.
  if(h!==a&&on(v,"z")){
   const q=p.x<Math.min(h.a.x,h.b.x)?{x:p.x+1,z:p.z}:{x:p.x-1,z:p.z};
   return [h.a,h.b].some(x=>shape.equal(x,q))&&!!network.edgeAt(p,q);
  }
  if(v!==a&&on(h,"x")){
   const q=p.z<Math.min(v.a.z,v.b.z)?{x:p.x,z:p.z+1}:{x:p.x,z:p.z-1};
   return [v.a,v.b].some(x=>shape.equal(x,q))&&!!network.edgeAt(p,q);
  }
  return false;
 }
 function validate(network,e,ignore=new Set(),grid=false){
  const b=shape.bounds(e),gap=radius(e)+maxRadius+.015;let checked=0;
  for(const f of network.visible(b.minX-gap,b.minZ-gap,b.maxX+gap,b.maxZ+gap)){
   if(ignore.has(f.id))continue;checked++;
   if(grid&&gridJoin(e,f,network))continue;
   if(conflicts(e,f))return {ok:false,checked,reason:"Road footprint overlaps a nearby road; increase spacing or join at a node"};
  }
  return {ok:true,checked};
 }
 return {radius,maxRadius,wide,conflicts,validate};
})(MetroConfig,MetroRoadShape);
