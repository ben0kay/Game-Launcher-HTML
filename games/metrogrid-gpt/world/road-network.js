'use strict';
const MetroNetwork=(function networkFactory(config){
 const pointKey=p=>p.x+","+p.z;
 const edgeKey=(a,b)=>a.x<b.x||a.x===b.x&&a.z<b.z?pointKey(a)+":"+pointKey(b):pointKey(b)+":"+pointKey(a);
 const n=config.map.cells,span=config.map.chunkCells;
 const valid=p=>!!p&&Number.isInteger(p.x)&&Number.isInteger(p.z)&&p.x>=0&&p.z>=0&&p.x<=n&&p.z<=n;
 const snap=(a,b)=>Math.abs(b.x-a.x)>=Math.abs(b.z-a.z)?{x:b.x,z:a.z}:{x:a.x,z:b.z};
 const chunkKey=(x,z)=>x+","+z;
 const chunkOf=e=>chunkKey(Math.floor(Math.min(e.a.x,e.b.x)/span),Math.floor(Math.min(e.a.z,e.b.z)/span));
 class Network{
  constructor(){this.edges=new Map();this.nodes=new Map();this.chunks=new Map();this.entrances=new Map();this.revision=0;}
  scan(a,b,typeId,collect){
   if(!valid(a)||!valid(b)||!config.type(typeId)?.buildable)return {ok:false,reason:"Outside map or unknown road",edges:[],newCount:0,checkedSegments:0};
   b=snap(a,b);const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),length=Math.abs(b.x-a.x)+Math.abs(b.z-a.z),edges=[];let newCount=0;
   for(let i=0;i<length;i++){
    const x=a.x+i*dx,z=a.z+i*dz,qx=x+dx,qz=z+dz;
    const id=dx<0||dz<0?qx+","+qz+":"+x+","+z:x+","+z+":"+qx+","+qz,existing=this.edges.get(id);
    if(existing){if(existing.typeId!==typeId||(config.type(typeId).lanesForward!==config.type(typeId).lanesBackward&&(existing.a.x!==x||existing.a.z!==z)))return {ok:false,reason:"Different road already occupies this segment",edges:[],newCount:0,end:b,checkedSegments:i+1};}
    else {newCount++;if(collect)edges.push({id,a:{x,z},b:{x:qx,z:qz},typeId});}
   }
   return {ok:newCount>0,reason:!length?"Choose another grid point":!newCount?"Road already exists":"",edges,newCount,end:b,checkedSegments:length};
  }
  plan(a,b,typeId){return this.scan(a,b,typeId,true);}
  preview(a,b,typeId){return this.scan(a,b,typeId,false);}
  build(a,b,typeId,{protectedRoad=false}={}){
   const plan=this.plan(a,b,typeId);
   if(!plan.ok)return {...plan,change:null};
   const nodeIds=new Set(),chunkIds=new Set();
   for(const e of plan.edges){
    e.protectedRoad=protectedRoad;e.speedLimitKph=null;this.edges.set(e.id,e);
    for(const p of [e.a,e.b]){
     const key=pointKey(p);let node=this.nodes.get(key);
     if(!node){node={id:key,x:p.x,z:p.z,edges:new Set()};this.nodes.set(key,node);}
     node.edges.add(e.id);nodeIds.add(key);
    }
    const key=chunkOf(e);let chunk=this.chunks.get(key);
    if(!chunk){chunk={id:key,revision:0,edges:new Map()};this.chunks.set(key,chunk);}
    chunk.edges.set(e.id,e);chunkIds.add(key);
   }
   for(const key of chunkIds)this.chunks.get(key).revision++;
   this.revision++;
   return {...plan,change:{revision:this.revision,addedEdgeIds:plan.edges.map(e=>e.id),affectedNodeIds:[...nodeIds],affectedChunkIds:[...chunkIds]}};
  }
  degree(p){return this.nodes.get(pointKey(p))?.edges.size||0;}
  edgeAt(a,b){return this.edges.get(edgeKey(a,b));}
  *visibleChunks(minX,minZ,maxX,maxZ){
   if(minX>maxX||minZ>maxZ)return;
   const x0=Math.max(0,Math.floor((minX-1)/span)),z0=Math.max(0,Math.floor((minZ-1)/span));
   const x1=Math.min(Math.floor(n/span),Math.floor(maxX/span)),z1=Math.min(Math.floor(n/span),Math.floor(maxZ/span));
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const chunk=this.chunks.get(chunkKey(x,z));if(chunk)yield chunk;}
  }
  *visible(minX,minZ,maxX,maxZ){
   for(const chunk of this.visibleChunks(minX,minZ,maxX,maxZ))for(const e of chunk.edges.values()){
    if(Math.max(e.a.x,e.b.x)>=minX&&Math.min(e.a.x,e.b.x)<=maxX&&Math.max(e.a.z,e.b.z)>=minZ&&Math.min(e.a.z,e.b.z)<=maxZ)yield e;
   }
  }
 }
 return {Network,snap,valid,edgeKey};
})(MetroConfig);
