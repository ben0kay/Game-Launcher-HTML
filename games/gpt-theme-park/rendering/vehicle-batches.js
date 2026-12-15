'use strict';
// Static parked car chunks; moving vehicles retain the existing shared meshes.
const ParkVehicleBatches=(()=>{
 const pose=v=>{const a=v.heading||0,si=Math.sin(a),co=Math.cos(a);return {x:v.x,y:.09,z:v.z,side:[co,0,-si],up:[0,1,0],forward:[si,0,co]}};
 function create({upload,release,appendPose,roadVehicle,colors}){
  const chunks=new Map();
  function clear(){for(const c of chunks.values())release(c.mesh);chunks.clear()}
  function sync(vehicles){
   const next=new Map();
   for(const v of vehicles){
    if(v.type!=='car'||v.state!=='parked')continue;
    const key=Math.floor(v.x/24)+':'+Math.floor(v.z/24);
    let list=next.get(key);if(!list){list=[];next.set(key,list)}list.push(v);
   }
   for(const [key,c] of chunks)if(!next.has(key)){release(c.mesh);chunks.delete(key)}
   for(const [key,list] of next){
    const signature=list.map(v=>[v.id,v.x,v.z,v.heading||0,v.color].join(':')).join('|'),old=chunks.get(key);
    if(old?.signature===signature)continue;
    const [cx,cz]=key.split(':').map(Number),x=cx*24+12,z=cz*24+12;
    const mesh=upload(()=>{for(const v of list)appendPose(()=>roadVehicle(false,colors[v.color%colors.length]),pose(v))});
    if(old)release(old.mesh);
    chunks.set(key,{signature,mesh,x,z});
   }
  }
  function draw(mesh,visible){for(const c of chunks.values())if(!visible||visible(c.x,1,c.z,21))mesh(c.mesh)}
  return {sync,draw,clear,get size(){return chunks.size}};
 }
 return {create,pose};
})();
if(typeof module!=='undefined')module.exports=ParkVehicleBatches;
