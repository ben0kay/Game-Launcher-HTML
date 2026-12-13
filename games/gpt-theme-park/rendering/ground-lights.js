'use strict';
const ParkGroundLights=(()=>{
 const chunkSize=24;
 // Just above ordinary paving and queue rails' floor, below elevated decks.
 const height=.174;
 const corners=[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]];

 function create(gl,loc,model,{upload,release,getVertices}){
  let revision=null,chunks=new Map();

  function sync(builds,nextRevision){
   if(revision===nextRevision)return;
   const next=new Map();
   for(const build of builds){
    const lights=model.items[build.id]?.lights;
    if(!lights?.length||model.constructing(build))continue;
    const f=model.footprint(build.id,build.x,build.z,build.rot);
    const cx=(f.x+f.w/2)*model.TILE,cz=(f.z+f.h/2)*model.TILE;
    const variation=model.sceneryAppearance?.(build);
    const angle=(build.rot??0)*Math.PI/2+(variation?.yaw??0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
    for(const light of lights){
     const x=cx+light.x*c-light.z*s,z=cz+light.x*s+light.z*c;
     const radius=light.radius??light.height*light.spread*(variation?.height??1);
     // 0 means historical amber. A positive exact float carries RGB24 + 1.
     const tint=light.color===undefined?0:parseInt(light.color.slice(1),16)+1;
     const key=Math.floor(x/chunkSize)+':'+Math.floor(z/chunkSize);
     let chunk=next.get(key);
     if(!chunk){
      chunk={lights:[],signature:'',reach:0,cx:(Math.floor(x/chunkSize)+.5)*chunkSize,cz:(Math.floor(z/chunkSize)+.5)*chunkSize};
      next.set(key,chunk);
     }
     chunk.lights.push({x,z,radius,strength:light.strength,tint});
     chunk.signature+=x+','+z+','+radius+','+light.strength+','+tint+';';
     chunk.reach=Math.max(chunk.reach,radius);
    }
   }
   for(const [key,old] of chunks){
    const replacement=next.get(key);
    if(replacement?.signature===old.signature)replacement.mesh=old.mesh;
    else if(old.mesh)release(old.mesh);
   }
   chunks=next;revision=nextRevision;
  }

  function draw(builds,nextRevision,night,visibility,mesh){
   if(night<=0)return;
   sync(builds,nextRevision);
   let drawing=false;
   for(const chunk of chunks.values()){
    if(!visibility(chunk.cx,height,chunk.cz,Math.SQRT1_2*chunkSize+chunk.reach))continue;
    chunk.mesh??=upload(()=>{
     const verts=getVertices();
     // Reuse the existing optional float auxiliary attribute. Default-amber
     // chunks need no extra buffer; mixed colours remain one batched draw.
     const tints=chunk.lights.some(light=>light.tint!==0)?[]:null;
     for(const {x,z,radius,strength,tint} of chunk.lights){
      for(const [u,v] of corners){
       verts.push(x+u*radius,height,z+v*radius,u,v,strength,0,1,0,1);
       if(tints)tints.push(tint);
      }
     }
     return tints;
    });
    if(!drawing){
     drawing=true;
     gl.enable(gl.BLEND);
     gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);
     gl.depthMask(false);
     gl.uniform1f(loc.uGroundLight,night);
    }
    mesh(chunk.mesh);
   }
   if(drawing){
    gl.uniform1f(loc.uGroundLight,0);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
   }
  }

  function clear(){
   for(const chunk of chunks.values())if(chunk.mesh)release(chunk.mesh);
   chunks.clear();revision=null;
  }
  return {draw,clear};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGroundLights;
