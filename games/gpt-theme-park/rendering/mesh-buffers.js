'use strict';
// One lifecycle per WebGL context. Byte totals describe uploaded buffer payloads,
// not driver allocation overhead. Packing and revision ownership remain separate.
const ParkMeshBuffers=(()=>{
 function create(gl){
  let bufferBytes=0;
  const bufferSizes=new Map();
  const createBuffer=()=>gl.createBuffer();
 function bufferUpload(buffer,data,usage){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,usage);
  const bytes=data.byteLength;
  bufferBytes+=bytes-(bufferSizes.get(buffer)??0);bufferSizes.set(buffer,bytes);
 }
 function releaseBuffer(buffer){
  bufferBytes-=bufferSizes.get(buffer)??0;bufferSizes.delete(buffer);gl.deleteBuffer(buffer);
 }

 function releaseMesh(mesh){
  if(mesh){releaseBuffer(mesh.buffer);if(mesh.delayBuffer)releaseBuffer(mesh.delayBuffer)}
 }
 function replace(mesh,make,upload){
  releaseMesh(mesh);
  return upload(make);
 }
 return {createBuffer,bufferUpload,releaseBuffer,releaseMesh,replace,get bufferBytes(){return bufferBytes}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMeshBuffers;
