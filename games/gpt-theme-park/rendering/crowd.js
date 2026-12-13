'use strict';
const ParkCrowdRenderer=(()=>{
 const visibleGuest=g=>!(g.externalDelay>0)&&(g.stage!=='shopInside'||g.shopSeat!=null)&&g.stage!=='staffResting'&&!g.staffInterior&&!g.hidden;
 function create(buffers,usage,Geometry,Templates,{vertexStride,gpuStride,writeNormal}){
 const {createBuffer,bufferUpload}=buffers;
 let mesh;
 // Reuse small low-poly visitor templates; upload one dynamic crowd batch.
 const characterTemplates=Templates.create(Geometry,vertexStride);
 const {guestTemplate}=characterTemplates;
 let crowdData=new Float32Array(0),crowdBytes=new Uint8Array(0);
 function upload(guests,animate,directional,prof){
  const mark=prof?.mark();
  guests=guests.filter(visibleGuest);const active=new Set(guests.map(g=>g.id));characterTemplates.prune(active);
  const templates=guests.map(guestTemplate),count=templates.reduce((n,t)=>n+t.length/vertexStride*gpuStride,0);
  if(crowdData.length<count){crowdData=new Float32Array(Math.max(count,crowdData.length*2,1024));crowdBytes=new Uint8Array(crowdData.buffer)}
  let o=0;
  for(let k=0;k<guests.length;k++){const g=guests[k],t=templates[k],a=g.heading,c=Math.cos(a),s=Math.sin(a),bob=animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'?Math.abs(Math.sin(g.walk))*.055:0;
   const basis=g.rideBasis;
   for(let i=0;i<t.length;i+=vertexStride){
    const x=t[i],y=t[i+1],nx=t[i+6],ny=t[i+7],nz=t[i+8];
    let z=t[i+2];
    if(animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'&&y<.48*g.scale){
     z+=Math.sin(g.walk+(x<0?Math.PI:0))*.11*(1-y/(.48*g.scale));
    }
    if(basis){
     const {right,up,forward}=basis;
     crowdData[o]=g.x+x*right[0]+(y+.10)*up[0]+z*forward[0];
     crowdData[o+1]=g.y+x*right[1]+(y+.10)*up[1]+z*forward[1];
     crowdData[o+2]=g.z+x*right[2]+(y+.10)*up[2]+z*forward[2];
     if(directional)writeNormal(crowdBytes,o*4+24,
      nx*right[0]+ny*up[0]+nz*forward[0],nx*right[1]+ny*up[1]+nz*forward[1],
      nx*right[2]+ny*up[2]+nz*forward[2],t[i+9]);
    }else{
     crowdData[o]=g.x+x*c+z*s;
     crowdData[o+1]=y+.10+(g.y||0)+bob;
     crowdData[o+2]=g.z-x*s+z*c;
     if(directional)writeNormal(crowdBytes,o*4+24,nx*c+nz*s,ny,-nx*s+nz*c,t[i+9]);
    }
    crowdData[o+3]=t[i+3];crowdData[o+4]=t[i+4];crowdData[o+5]=t[i+5];
    o+=gpuStride;
   }
  }
  if(!mesh)mesh={buffer:createBuffer(),count:0};
  prof?.end('crowd',mark);prof?.count('visiblePeople',guests.length);prof?.count('characterTriangles',count/gpuStride/3);
  const uploadMark=prof?.mark();bufferUpload(mesh.buffer,crowdBytes.subarray(0,count*4),usage);prof?.end('crowdUpload',uploadMark);
  mesh.count=count/gpuStride;
  return mesh;
 }
 return {upload,clear:characterTemplates.clear};
 }
 return {create,visibleGuest};
})();
if(typeof module!=='undefined')module.exports=ParkCrowdRenderer;
