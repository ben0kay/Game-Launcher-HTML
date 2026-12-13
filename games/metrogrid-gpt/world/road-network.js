'use strict';
const MetroNetwork=(function networkFactory(config){
 const pointKey=p=>p.x+","+p.z;
 const edgeKey=(a,b)=>a.x<b.x||a.x===b.x&&a.z<b.z?pointKey(a)+":"+pointKey(b):pointKey(b)+":"+pointKey(a);
 const valid=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.z)&&p.x>=0&&p.z>=0&&p.x<=config.map.cells&&p.z<=config.map.cells;
 const snap=(a,b)=>Math.abs(b.x-a.x)>=Math.abs(b.z-a.z)?{x:b.x,z:a.z}:{x:a.x,z:b.z};
 class Network{
  constructor(){this.edges=new Map();this.nodes=new Map();this.revision=0;}
  plan(a,b,typeId){
   if(!valid(a)||!valid(b)||!config.type(typeId))return {ok:false,reason:"Outside map or unknown road",edges:[]};
   b=snap(a,b);const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),n=Math.abs(b.x-a.x)+Math.abs(b.z-a.z),edges=[];
   for(let i=0;i<n;i++){const p={x:a.x+i*dx,z:a.z+i*dz},q={x:p.x+dx,z:p.z+dz},id=edgeKey(p,q);
    if(!this.edges.has(id))edges.push({id,a:p,b:q,typeId});else if(this.edges.get(id).typeId!==typeId)return {ok:false,reason:"Different road already occupies this segment",edges:[]};
   }
   return {ok:edges.length>0,reason:!n?"Choose another grid point":!edges.length?"Road already exists":"",edges,end:b};
  }
  build(a,b,typeId){
   const plan=this.plan(a,b,typeId);if(!plan.ok)return plan;
   for(const e of plan.edges){this.edges.set(e.id,e);for(const p of [e.a,e.b]){const key=pointKey(p);let node=this.nodes.get(key);if(!node){node={id:key,x:p.x,z:p.z,edges:new Set()};this.nodes.set(key,node);}node.edges.add(e.id);}}
   this.revision++;return plan;
  }
  degree(p){return this.nodes.get(pointKey(p))?.edges.size||0;}
  edgeAt(a,b){return this.edges.get(edgeKey(a,b));}
  *visible(minX,minZ,maxX,maxZ){
   const n=config.map.cells;for(let z=Math.max(0,minZ);z<=Math.min(n,maxZ);z++)for(let x=Math.max(0,minX);x<=Math.min(n,maxX);x++){
    const a={x,z};if(x<n){const e=this.edgeAt(a,{x:x+1,z});if(e)yield e;}if(z<n){const e=this.edgeAt(a,{x,z:z+1});if(e)yield e;}
   }
  }
 }
 return {Network,snap,valid,edgeKey};
})(MetroConfig);
