'use strict';
const MetroNetwork=(function networkFactory(config,shape,clearance){
 const pointKey=p=>p.x+","+p.z;
 const edgeKey=(a,b)=>a.x<b.x||a.x===b.x&&a.z<b.z?pointKey(a)+":"+pointKey(b):pointKey(b)+":"+pointKey(a);
 const n=config.map.cells,span=config.map.chunkCells;
 const valid=p=>shape.valid(p)&&Number.isInteger(p.x)&&Number.isInteger(p.z);
 const snap=(a,b)=>Math.abs(b.x-a.x)>=Math.abs(b.z-a.z)?{x:b.x,z:a.z}:{x:a.x,z:b.z};
 const chunkKey=(x,z)=>x+","+z;
 const chunkOf=e=>chunkKey(Math.floor(Math.min(e.a.x,e.b.x)/span),Math.floor(Math.min(e.a.z,e.b.z)/span));
 const bad=(reason,extra={})=>({ok:false,reason,edges:[],newCount:0,checkedSegments:0,change:null,...extra});
 class Network{
  constructor(){this.edges=new Map();this.nodes=new Map();this.chunks=new Map();this.shapeChunks=new Map();this.entrances=new Map();this.revision=0;this.nextShape=1;this.lengthCells=0;this.history=[];this.wideCount=0;this.rulesRevision=0;}
  scan(a,b,typeId,collect){
   if(!shape.valid(a)||!shape.valid(b)||!config.type(typeId)?.buildable)return bad("Outside map or unknown road");
   if(!valid(a)||!valid(b))return this.planShapes([{a,b}],typeId);
   b=snap(a,b);const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),length=Math.abs(b.x-a.x)+Math.abs(b.z-a.z),edges=[];let newCount=0;
   for(let i=0;i<length;i++){
    const x=a.x+i*dx,z=a.z+i*dz,qx=x+dx,qz=z+dz;
    const id=dx<0||dz<0?qx+","+qz+":"+x+","+z:x+","+z+":"+qx+","+qz,existing=this.edges.get(id);
    if(existing){if(existing.typeId!==typeId||(config.type(typeId).lanesForward!==config.type(typeId).lanesBackward&&(existing.a.x!==x||existing.a.z!==z)))return bad("Different road already occupies this segment",{end:b,checkedSegments:i+1});}
    else {
     const e={id,a:{x,z},b:{x:qx,z:qz},typeId};
     if(this.shapeChunks.size){for(const f of this.visibleShapes(Math.min(x,qx),Math.min(z,qz),Math.max(x,qx),Math.max(z,qz)))if(shape.conflicts(e,f))return bad("Split the curved road at a junction first",{end:b,checkedSegments:i+1});}
     newCount++;if(collect)edges.push(e);
    }
   }
   if(newCount&&(this.wideCount||this.shapeChunks.size||clearance.wide({typeId}))){
    const corridor={a,b,typeId};
    const result=clearance.validate(this,corridor,new Set(),true);
    if(!result.ok)return bad(result.reason,{end:b,checkedSegments:length});
   }
   return {ok:newCount>0,reason:!length?"Choose another grid point":!newCount?"Road already exists":"",edges,newCount,end:b,checkedSegments:length};
  }
  plan(a,b,typeId){return this.scan(a,b,typeId,true);}
  preview(a,b,typeId){return this.scan(a,b,typeId,false);}
  planShapes(parts,typeId,ignore=new Set()){
   if(!config.type(typeId)?.buildable)return bad("Unknown road type");
   const edges=[];let checkedSegments=0;
   for(const part of parts){
    if(!shape.admissible(part))return bad("Choose distinct points and a non-folding curve",{end:part.b,parts});
    const e=shape.prepare({...part,typeId,custom:true});const result=clearance.validate(this,e,ignore);checkedSegments+=result.checked;
    if(!result.ok)return bad(result.reason,{end:part.b,parts,checkedSegments});
    for(const f of edges)if(clearance.conflicts(e,f))return bad("Road overlaps itself",{end:part.b,parts,checkedSegments});
    edges.push(e);
   }
   return {ok:edges.length>0,reason:"",edges,parts,end:parts.at(-1)?.b,newCount:edges.length,checkedSegments};
  }
  build(a,b,typeId,{protectedRoad=false}={}){
   const plan=this.plan(a,b,typeId);if(!plan.ok)return {...plan,change:null};
   const added=plan.edges.map(e=>e.custom?{...e,id:"shape-"+this.nextShape++,protectedRoad,speedLimitKph:null}:{...e,protectedRoad,speedLimitKph:null,lengthCells:1});
   return this.commit(plan,added,[],!protectedRoad);
  }
  buildShapes(parts,typeId){
   const plan=this.planShapes(parts,typeId);if(!plan.ok)return plan;
   const added=plan.edges.map(e=>({...e,id:"shape-"+this.nextShape++,protectedRoad:false,speedLimitKph:null}));
   return this.commit(plan,added,[],true);
  }
  insert(e,nodeIds,chunkIds){
   this.edges.set(e.id,e);if(clearance.wide(e))this.wideCount++;this.lengthCells+=e.lengthCells??1;
   for(const p of [e.a,e.b]){
    const key=pointKey(p);let node=this.nodes.get(key);
    if(!node){node={id:key,x:p.x,z:p.z,edges:new Set()};this.nodes.set(key,node);}
    node.edges.add(e.id);nodeIds.add(key);
   }
   const keys=e.custom?shape.chunkKeys(e.bounds):[chunkOf(e)];
   const index=e.custom?this.shapeChunks:this.chunks;
   for(const key of keys){let chunk=index.get(key);if(!chunk){chunk={id:key,revision:0,edges:new Map()};index.set(key,chunk);}chunk.edges.set(e.id,e);chunkIds.add(key);}
  }
  remove(e,nodeIds,chunkIds){
   this.edges.delete(e.id);if(clearance.wide(e))this.wideCount--;this.lengthCells-=e.lengthCells??1;
   for(const p of [e.a,e.b]){const key=pointKey(p),node=this.nodes.get(key);node.edges.delete(e.id);nodeIds.add(key);}
   const index=e.custom?this.shapeChunks:this.chunks;
   for(const key of e.custom?shape.chunkKeys(e.bounds):[chunkOf(e)]){const chunk=index.get(key);chunk.edges.delete(e.id);chunkIds.add(key);}
  }
  commit(plan,added,removed,record){
   if(!added.length&&!removed.length)return bad("Nothing to change");
   const nodeIds=new Set(),chunkIds=new Set();
   for(const e of removed)this.remove(e,nodeIds,chunkIds);
   for(const e of added)this.insert(e,nodeIds,chunkIds);
   for(const key of nodeIds)if(!this.nodes.get(key).edges.size)this.nodes.delete(key);
   for(const key of chunkIds)for(const index of [this.chunks,this.shapeChunks]){const chunk=index.get(key);if(chunk){chunk.revision++;if(!chunk.edges.size)index.delete(key);}}
   this.revision++;
   if(record)this.record({added,removed});
   const a=new Set(added.map(e=>e.id)),r=new Set(removed.map(e=>e.id));
   return {...plan,ok:true,edges:added,change:{revision:this.revision,addedEdgeIds:[...a].filter(id=>!r.has(id)),removedEdgeIds:[...r].filter(id=>!a.has(id)),updatedEdgeIds:[...a].filter(id=>r.has(id)),affectedNodeIds:[...nodeIds],affectedChunkIds:[...chunkIds]}};
  }
  record(entry){this.history.push(entry);if(this.history.length>100)this.history.shift();}
  setSpeed(id,value,record=true){
   const e=this.edges.get(id);if(!e||e.protectedRoad)return bad(e?"Starter connection is protected":"Select a road");
   if(value!==null&&(!Number.isInteger(value)||value<10||value>130))return bad("Speed must be a whole number from 10 to 130 km/h");
   const previous=e.speedLimitKph??null;if(previous===value)return bad("Speed unchanged");
   // Operational data changes in place; geometry identity and chunk revisions
   // are intentionally unchanged. Future traffic consumes rulesRevision.
   e.speedLimitKph=value;this.rulesRevision++;
   if(record)this.record({speed:true,id,previous});
   return {ok:true,edges:[e],change:{revision:this.revision,rulesRevision:this.rulesRevision,addedEdgeIds:[],removedEdgeIds:[],updatedEdgeIds:[id],affectedNodeIds:[],affectedChunkIds:[],rulesOnly:true}};
  }
  flip(id){
   const e=this.edges.get(id);if(!e||e.protectedRoad)return bad(e?"Starter connection is protected":"Select a road");
   const t=config.type(e.typeId);if(t.lanesForward===t.lanesBackward)return bad("Road has equal lanes in both directions");
   const reverse={...e,a:e.b,b:e.a};
   return this.commit({},[e.custom?shape.prepare(reverse):reverse],[e],true);
  }
  demolish(id){
   const e=this.edges.get(id);if(!e||e.protectedRoad)return bad(e?"Starter connection is protected":"Select a road");
   return this.commit({},[],[e],true);
  }
  split(id){
   const e=this.edges.get(id);if(!e||e.protectedRoad)return bad(e?"Starter connection is protected":"Select a road");
   if((e.lengthCells??1)<.5)return bad("Road section is too short to split");
   const parts=shape.halves(e);if(parts.some(p=>!shape.admissible(p)))return bad("Road section is too short to split");
   const added=parts.map(p=>shape.prepare({...e,...p,control:p.control||null,id:"shape-"+this.nextShape++,custom:true}));
   return this.commit({end:parts[0].b},added,[e],true);
  }
  moveControl(id,control){
   const e=this.edges.get(id);if(!e?.control||e.protectedRoad)return bad("Select an editable curved road");
   if(shape.equal(e.control,control))return bad("Control point unchanged");
   const plan=this.planShapes([{a:e.a,b:e.b,control}],e.typeId,new Set([id]));if(!plan.ok)return plan;
   return this.commit(plan,[{...plan.edges[0],id,protectedRoad:false,speedLimitKph:e.speedLimitKph}], [e],true);
  }
  undo(){
   const t=this.history.pop();if(!t)return bad("Nothing to undo");
   if(t.speed)return this.setSpeed(t.id,t.previous,false);
   return this.commit({},t.removed,t.added,false);
  }
  degree(p){return this.nodes.get(pointKey(p))?.edges.size||0;}
  nodeKind(p){const node=this.nodes.get(pointKey(p));if(!node)return null;return node.edges.size>=3?"junction":node.edges.size===1?"endpoint":"continuation";}
  edgeAt(a,b){return this.edges.get(edgeKey(a,b));}
  *indexed(index,minX,minZ,maxX,maxZ){
   if(minX>maxX||minZ>maxZ)return;
   const x0=Math.max(0,Math.floor((minX-1)/span)),z0=Math.max(0,Math.floor((minZ-1)/span));
   const x1=Math.min(Math.floor(n/span),Math.floor(maxX/span)),z1=Math.min(Math.floor(n/span),Math.floor(maxZ/span));
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const chunk=index.get(chunkKey(x,z));if(chunk)yield chunk;}
  }
  *visibleChunks(...bounds){yield* this.indexed(this.chunks,...bounds);}
  *visibleShapes(minX,minZ,maxX,maxZ){
   if(!this.shapeChunks.size)return;
   const seen=new Set();
   for(const chunk of this.indexed(this.shapeChunks,minX,minZ,maxX,maxZ))for(const e of chunk.edges.values()){
    if(seen.has(e.id))continue;seen.add(e.id);
    const b=e.bounds;if(b.maxX>=minX&&b.minX<=maxX&&b.maxZ>=minZ&&b.minZ<=maxZ)yield e;
   }
  }
  *visible(minX,minZ,maxX,maxZ){
   for(const chunk of this.visibleChunks(minX,minZ,maxX,maxZ))for(const e of chunk.edges.values()){
    if(Math.max(e.a.x,e.b.x)>=minX&&Math.min(e.a.x,e.b.x)<=maxX&&Math.max(e.a.z,e.b.z)>=minZ&&Math.min(e.a.z,e.b.z)<=maxZ)yield e;
   }
   yield* this.visibleShapes(minX,minZ,maxX,maxZ);
  }
  nearest(p,radius=clearance.maxRadius+.2){
   if(!shape.valid(p))return null;let best=null,d=radius;
   for(const e of this.visible(p.x-radius,p.z-radius,p.x+radius,p.z+radius)){const q=shape.distanceTo(e,p);if(q<d&&q<=clearance.radius(e)+.2){d=q;best=e;}}
   return best;
  }
  snapPoint(p){
   if(!shape.valid(p))return null;
   let best={x:Math.round(p.x),z:Math.round(p.z)},d=.55;
   for(const e of this.visibleShapes(p.x-d,p.z-d,p.x+d,p.z+d))for(const q of [e.a,e.b]){const dist=Math.hypot(q.x-p.x,q.z-p.z);if(dist<d){d=dist;best={x:q.x,z:q.z};}}
   return best;
  }
 }
 return {Network,snap,valid,edgeKey};
})(MetroConfig,MetroRoadShape,MetroRoadClearance);
