'use strict';
// Shared mesh primitives. Each builder writes to the renderer-owned current buffer.
const ParkGeometry=(()=>{
 const Detail=typeof ParkModelDetail!=='undefined'?ParkModelDetail:require('./model-detail.js');
 const Primitives=typeof ParkDetailPrimitives!=='undefined'?ParkDetailPrimitives:require('./detail-primitives.js');
 // Albedo remains the asset's original colour. These IDs only describe response to light.
 const materials=Object.freeze({
  paintedMetal:{id:1,roughness:.58,reflection:.29},polishedMetal:{id:2,roughness:.24,reflection:.69},
  plastic:{id:3,roughness:.65,reflection:.17},glass:{id:4,roughness:.21,reflection:.48},
  wood:{id:5,roughness:.86,reflection:.08},concrete:{id:6,roughness:.92,reflection:.045},
  foliage:{id:7,roughness:.93,reflection:.025},emissive:{id:8,roughness:.71,reflection:0},
  meadow:{id:9,roughness:1,reflection:0},gardenPath:{id:10,roughness:1,reflection:0},
  plazaPath:{id:11,roughness:1,reflection:0},queuePath:{id:12,roughness:1,reflection:0},
  unownedMeadow:{id:13,roughness:1,reflection:0}
 });
 const surface=(hex,kind)=>[hex,materials[kind].id];
 function create(getVertices,vertexStride=10){
 function rgb(hex){if(Array.isArray(hex))hex=hex[0];return [parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255]}
 const palette={grass:'#8dcd58',grass2:'#95d363',ground:'#53884a',path:'#f4d9a4',edge:'#bca37a',cream:'#fff4cb',red:'#f66b63',teal:'#25aaa4',gold:'#ffc844',dark:'#344e68',blue:'#64bcf2',tree:'#3cae6a',tree2:'#8bd852',wood:'#a36b45'};
 function tri(a,b,c,hex){const verts=getVertices();const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;const shade=.64+.36*Math.max(0,(n[0]*-.45+n[1]*.82+n[2]*.36)/len);const color=rgb(hex).map(x=>x*shade),material=Array.isArray(hex)?hex[1]*2:0;for(const p of [a,b,c])verts.push(...p,...color,n[0]/len,n[1]/len,n[2]/len,shade+material)}
 function smoothTri(a,b,c,hex,normals){
  const verts=getVertices(),color=rgb(hex),material=Array.isArray(hex)?hex[1]*2:0;
  for(const [i,p] of [a,b,c].entries()){
   const n=normals[i],shade=.64+.36*Math.max(0,-.45*n[0]+.82*n[1]+.36*n[2]);
   verts.push(...p,...color.map(v=>v*shade),...n,shade+material);
  }
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function box(x,y,z,w,h,d,c){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],e=[x-w/2,y,z+d/2],f=[x+w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],E=[e[0],y+h,e[2]],F=[f[0],y+h,f[2]];quad(A,E,F,B,c);quad(e,a,A,E,c);quad(b,f,F,B,c);quad(a,b,B,A,c);quad(f,e,E,F,c);quad(a,e,f,b,c)}
 function cylinder(x,y,z,r1,r2,h,c,n=16){for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;const p=[x+Math.cos(a)*r1,y,z+Math.sin(a)*r1],q=[x+Math.cos(b)*r1,y,z+Math.sin(b)*r1],P=[x+Math.cos(a)*r2,y+h,z+Math.sin(a)*r2],Q=[x+Math.cos(b)*r2,y+h,z+Math.sin(b)*r2];quad(p,P,Q,q,c);tri([x,y+h,z],Q,P,c);tri([x,y,z],p,q,c)}}
 function sphere(x,y,z,rx,ry,rz,c,n=20,m=12,omitPoleTriangles=false){const verts=getVertices();
 const color=rgb(c),material=Array.isArray(c)?c[1]*2:0;function pt(a,b){const nx=Math.cos(b)*Math.cos(a),ny=Math.sin(b),nz=Math.cos(b)*Math.sin(a);const N=[nx/rx,ny/ry,nz/rz],l=Math.hypot(...N)||1;const shade=.66+.34*Math.max(0,(-.45*N[0]+.82*N[1]+.36*N[2])/l);return [x+rx*nx,y+ry*ny,z+rz*nz,...color.map(v=>v*shade),N[0]/l,N[1]/l,N[2]/l,shade+material]}
 for(let j=0;j<m;j++){const b=-Math.PI/2+j*Math.PI/m,B=b+Math.PI/m;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,A=a+2*Math.PI/n;const p=pt(a,b),q=pt(a,B),r=pt(A,B),t=pt(A,b);// Each polar quad contains one zero-area triangle. Character meshes opt out; world meshes retain their existing bytes.
  if(!omitPoleTriangles||j<m-1)verts.push(...p,...q,...r);if(!omitPoleTriangles||j>0)verts.push(...p,...r,...t)}}}
 function rod(a,b,r,c,n=8){const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);if(len<.00001)return;const u=d.map(x=>x/len),t=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],v=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],l=Math.hypot(...v);v.forEach((x,i)=>v[i]=x/l);const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const pt=(p,k)=>p.map((x,i)=>x+r*(v[i]*Math.cos(k)+w[i]*Math.sin(k)));for(let i=0;i<n;i++){const k=i*2*Math.PI/n,K=(i+1)*2*Math.PI/n;quad(pt(a,k),pt(b,k),pt(b,K),pt(a,K),c)}}
 function roof(x,y,z,w,d,h,c){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],e=[x-w/2,y,z+d/2],f=[x+w/2,y,z+d/2],p=[x,y+h,z-d/2],q=[x,y+h,z+d/2];quad(a,e,q,p,c);quad(f,b,p,q,c);tri(a,p,b,c);tri(e,f,q,c)}
 function disk(x,z,rx,rz,col,y=.043){for(let i=0;i<32;i++){let a=i*Math.PI/16,b=(i+1)*Math.PI/16;tri([x,y,z],[x+Math.cos(b)*rx,y,z+Math.sin(b)*rz],[x+Math.cos(a)*rx,y,z+Math.sin(a)*rz],col)}}
  // Bake a moving part at rest for a construction or catalogue preview.
  function appendPose(make,pose,transformNormals=true){
   const verts=getVertices(),from=verts.length;
   make();
   for(let i=from;i<verts.length;i+=vertexStride){
    const x=verts[i],y=verts[i+1],z=verts[i+2];
    verts[i]=pose.x+x*pose.side[0]+y*pose.up[0]+z*pose.forward[0];
    verts[i+1]=pose.y+x*pose.side[1]+y*pose.up[1]+z*pose.forward[1];
    verts[i+2]=pose.z+x*pose.side[2]+y*pose.up[2]+z*pose.forward[2];
    if(transformNormals){
     const nx=verts[i+6],ny=verts[i+7],nz=verts[i+8];
     for(let axis=0;axis<3;axis++)verts[i+6+axis]=nx*pose.side[axis]+ny*pose.up[axis]+nz*pose.forward[axis];
    }
   }
  }
  const vertexCount=()=>getVertices().length/vertexStride;
  let modelProfile=Detail.profile();
  const detail=Primitives.create({tri,smoothTri,box,profile:()=>modelProfile});
  return {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount,appendPose,
   ...detail,getModelProfile:()=>modelProfile,setModelProfile:value=>{modelProfile=value}};
 }
 return {create,materials,surface};
})();
if(typeof module!=='undefined')module.exports=ParkGeometry;
