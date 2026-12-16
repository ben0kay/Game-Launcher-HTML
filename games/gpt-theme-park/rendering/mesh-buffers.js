'use strict';
// One lifecycle per WebGL context. Byte totals describe uploaded buffer payloads,
// not driver allocation overhead. The scene owns revision and pass scheduling.
const ParkMeshBuffers=(()=>{
 const vertexStride=10,gpuStride=7,vertexBytes=gpuStride*Float32Array.BYTES_PER_ELEMENT;
 function writeNormal(bytes,offset,x,y,z,shade){
  // Octahedral normals leave a byte for material ID without increasing the GPU stride.
  const length=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;
  x/=length;z/=length;
  const u=y<0?(1-Math.abs(z))*(Math.sign(x)||1):x;
  const v=y<0?(1-Math.abs(x))*(Math.sign(z)||1):z;
  const material=Math.floor(shade/2);
  bytes[offset]=Math.round(127.5*(u+1));
  bytes[offset+1]=Math.round(127.5*(v+1));
  bytes[offset+2]=Math.round(255*(shade-2*material));
  bytes[offset+3]=material;
 }
 function create(gl){
  let bufferBytes=0,prof=null,allocations=0,releases=0;
  const bufferSizes=new Map();
  function createBuffer(){
  const buffer=gl.createBuffer();
  if(buffer){allocations++;bufferSizes.set(buffer,0)}
  return buffer;
 }
 function bufferUpload(buffer,data,usage){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,usage);
  const bytes=data.byteLength;prof?.count('uploadBytes',bytes);
  bufferBytes+=bytes-(bufferSizes.get(buffer)??0);bufferSizes.set(buffer,bytes);
 }
 function releaseBuffer(buffer){
  bufferBytes-=bufferSizes.get(buffer)??0;if(bufferSizes.delete(buffer))releases++;gl.deleteBuffer(buffer);
 }

 function upload(verts,auxiliary,existing=null,usage=gl.STATIC_DRAW){
  const buffer=existing?.buffer??createBuffer(),count=verts.length/vertexStride;
  const packed=new Float32Array(count*gpuStride),bytes=new Uint8Array(packed.buffer);
  for(let i=0,j=0;i<verts.length;i+=vertexStride,j+=gpuStride){
   for(let k=0;k<6;k++)packed[j+k]=verts[i+k];
   writeNormal(bytes,j*4+24,verts[i+6],verts[i+7],verts[i+8],verts[i+9]);
  }
  bufferUpload(buffer,bytes,usage);
  const delayBuffer=auxiliary?createBuffer():null;
  if(delayBuffer)bufferUpload(delayBuffer,new Float32Array(auxiliary),gl.STATIC_DRAW);
  return {buffer,count,delayBuffer};
 }

 function bindAttributes(m,loc,lightingSupported){
  gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
  gl.enableVertexAttribArray(loc.aPos);
  gl.vertexAttribPointer(loc.aPos,3,gl.FLOAT,false,vertexBytes,0);
  gl.enableVertexAttribArray(loc.aColor);
  gl.vertexAttribPointer(loc.aColor,3,gl.FLOAT,false,vertexBytes,12);
  if(lightingSupported){
   gl.enableVertexAttribArray(loc.aNormalShade);
   gl.vertexAttribPointer(loc.aNormalShade,4,gl.UNSIGNED_BYTE,true,vertexBytes,24);
  }
  if(m.delayBuffer){
   gl.bindBuffer(gl.ARRAY_BUFFER,m.delayBuffer);
   gl.enableVertexAttribArray(loc.aDelay);
   gl.vertexAttribPointer(loc.aDelay,1,gl.FLOAT,false,4,0);
  }else{
   gl.disableVertexAttribArray(loc.aDelay);
   gl.vertexAttrib1f(loc.aDelay,0);
  }
 }

 function releaseMesh(mesh){
  if(mesh){releaseBuffer(mesh.buffer);if(mesh.delayBuffer)releaseBuffer(mesh.delayBuffer)}
 }
 function replace(mesh,make,upload){
  releaseMesh(mesh);
  return upload(make);
 }
 return {resources:()=>({live:bufferSizes.size,bytes:bufferBytes,allocations,releases}),setProfiler(value){prof=value},createBuffer,bufferUpload,upload,bindAttributes,releaseBuffer,releaseMesh,replace,get bufferBytes(){return bufferBytes}};
 }
 return {create,vertexStride,gpuStride,writeNormal};
})();
if(typeof module!=='undefined')module.exports=ParkMeshBuffers;
