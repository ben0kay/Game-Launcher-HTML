'use strict';

// Static art uses the normal placed-model batch; moving attachments share one
// cached local mesh per registered effect and use the existing pose uniforms.
const ParkUpgradeVisualRenderer=(()=>{
 const V=typeof ParkUpgradeVisuals!=='undefined'?ParkUpgradeVisuals:require('../assets/models/upgrade-visuals.js');
 const empty=Object.freeze([]);
 function ids(model,b){return model.upgradeEffects?.resolve(b)?.visuals??empty;}
 function append(geo,model,context,vertices,from,stride,preview=false){
  const active=ids(model,context.b);
  if(!active.length)return;
  const {item,x,z}=context,to=vertices.length;
  const applicable=V.supported(item,active);
  for(const id of applicable)V.definitions[id].finish?.({...context,geo,vertices,from,to,stride});
  for(const id of applicable){
   const effect=V.definitions[id];
   effect.build?.({...context,geo});
   if(preview&&effect.motion){
    const p=item.visualAttachments[effect.attachment];
    geo.appendPose(()=>effect.motion(geo),V.pose(x+p.x,p.y,z+p.z,p.yaw));
   }
  }
 }
 function create(geo,model,{upload,release}){
  const meshes=new Map();
  let revision=null,instances=[];
  function clear(){
   for(const mesh of meshes.values())release(mesh);
   meshes.clear();instances=[];revision=null;
  }
  function sync(builds,nextRevision){
   if(revision===nextRevision)return;
   const next=[],needed=new Set();
   // The empty production registry and old buildings allocate no GPU resources.
   if(model.upgrades?.all.length)for(const b of builds){
    if(model.constructing(b))continue;
    const item=model.items[b.id],active=ids(model,b);
    if(!active.length)continue;
    for(const id of V.supported(item,active)){
     const effect=V.definitions[id];if(!effect.motion)continue;
     const p=item.visualAttachments[effect.attachment],f=model.footprint(b.id,b.x,b.z,b.rot);
     const yaw=b.rot*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
     next.push({id,b,x:(f.x+f.w/2)*2+p.x*c-p.z*s,y:p.y,z:(f.z+f.h/2)*2+p.x*s+p.z*c,yaw:yaw+p.yaw,speed:effect.speed});
     needed.add(id);
    }
   }
   for(const [id,mesh] of meshes)if(!needed.has(id)){release(mesh);meshes.delete(id);}
   for(const id of needed)if(!meshes.has(id))meshes.set(id,upload(()=>V.definitions[id].motion(geo)));
   instances=next;revision=nextRevision;
  }
  function draw(mesh,minutes,animate,selection,hover=null){
   for(const p of instances){
    // Time is park minutes; reduced motion keeps the attachment at its rest pose.
    const a=p.yaw+(animate?(minutes*p.speed)%(Math.PI*2):0);
    mesh(meshes.get(p.id),0,-1,0,[0,0],(p.b===selection||p.b===hover)?.20:0,V.pose(p.x,p.y,p.z,a));
   }
  }
  return {sync,draw,clear,animating:()=>instances.length>0};
 }
 return Object.freeze({append,create});
})();
if(typeof module!=='undefined')module.exports=ParkUpgradeVisualRenderer;
