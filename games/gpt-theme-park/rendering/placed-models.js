'use strict';
const ParkPlacedModels=(()=>{
 const UpgradeVisuals=typeof ParkUpgradeVisualRenderer!=='undefined'?ParkUpgradeVisualRenderer:require('./upgrade-visuals.js');
 function create(geo,ParkModel,visuals,pavingTile,getVertices,vertexStride){
 const {box}=geo;
 function object(b,paving=null,sceneryBase=null,part=null,preview=false){
 const M=ParkModel,f=M.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2;
 // Outdoor models can author their own ground without altering access validation.
 const visual=visuals[b.id];
 if(paving&&visual?.ground!=='authored')for(let Z=f.z;Z<f.z+f.h;Z++)for(let X=f.x;X<f.x+f.w;X++)pavingTile(paving,X*2+1,Z*2+1);
 const verts=getVertices(),from=verts.length;
 const item=M.items[b.id];
 const assembly=item.construction?.style==='assembly';
 if(assembly&&part==='site'){box(x,.03,z,f.w*2-.24,.09,f.h*2-.24,'#bcb19a');return}
 const context={b,item,f,x,z,part,paving,preview};
 const delays=visual?.build(context);
 if(part===null)UpgradeVisuals.append(geo,M,context,verts,from,vertexStride,preview);
 const variation=M.sceneryAppearance?.(b),height=variation?.height??1;
 if(variation){ // Height-only scaling, with inverse-transpose normal correction.
  for(let i=from;i<verts.length;i+=vertexStride){
   verts[i+1]*=height;
   const nx=verts[i+6],ny=verts[i+7]/height,nz=verts[i+8],len=Math.hypot(nx,ny,nz)||1;
   verts[i+6]=nx/len;verts[i+7]=ny/len;verts[i+8]=nz/len;
  }
 }
 if(sceneryBase)for(let i=from;i<verts.length;i+=vertexStride){if(f.w*f.h===1||verts[i+1]>.055)verts[i+1]+=.14}
 if((b.rot||variation)&&b.id!=='queue'){const a=b.rot*Math.PI/2+(variation?.yaw??0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(let i=from;i<verts.length;i+=vertexStride){const X=verts[i]-x,Z=verts[i+2]-z;verts[i]=x+X*c-Z*s;verts[i+2]=z+X*s+Z*c;const nx=verts[i+6],nz=verts[i+8];verts[i+6]=nx*c-nz*s;verts[i+8]=nx*s+nz*c}}
 if(assembly&&part==='track')return Array((verts.length-from)/vertexStride).fill(.12);
 return delays;
 }
 return object;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkPlacedModels;
