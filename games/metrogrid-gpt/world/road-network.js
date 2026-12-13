'use strict';
const MetroNetwork=(function networkFactory(config,shape,clearance,straightPlanner,junctionRules){
 const pointKey=p=>p.x+","+p.z;
 const edgeKey=(a,b)=>a.x<b.x||a.x===b.x&&a.z<b.z?pointKey(a)+":"+pointKey(b):pointKey(b)+":"+pointKey(a);
 const n=config.map.cells,span=config.map.chunkCells;
 const valid=p=>shape.valid(p)&&Number.isInteger(p.x)&&Number.isInteger(p.z);
 const snap=(a,b)=>Math.abs(b.x-a.x)>=Math.abs(b.z-a.z)?{x:b.x,z:a.z}:{x:a.x,z:b.z};
 const chunkKey=(x,z)=>x+","+z;
 const chunkOf=e=>chunkKey(Math.floor(Math.min(e.a.x,e.b.x)/span),Math.floor(Math.min(e.a.z,e.b.z)/span));
 const bad=(reason,extra={})=>({ok:false,reason,edges:[],newCount:0,checkedSegments:0,change:null,...extra});
 class Network{
  constructor(){this.edges=new Map();this.nodes=new Map();this.chunks=new Map();this.shapeChunks=new Map();this.entrances=new Map();this.revision=0;this.nextShape=1;this.lengthCells=0;this.history=[];this.wideCount=0;this.rulesRevision=0;this.junctionRevision=0;this.junctions=new Map();}
  scan(a,b,typeId,collect){
   if(!shape.valid(a)||!shape.valid(b)||!config.type(typeId)?.buildable)return bad("Outside map or unknown road");
   const end=valid(a)&&valid(b)?snap(a,b):b;
   const plan=straightPlanner.plan(this,a,end,typeId);
   return collect?plan:{...plan,edges:[],replacement:[],removed:[]};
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
   const added=plan.edges.map(e=>({...e,id:"shape-"+this.nextShape++,protectedRoad,speedLimitKph:null}));
   const replacement=plan.replacement.map(e=>({...e,id:"shape-"+this.nextShape++}));
   return this.commit(plan,[...added,...replacement],plan.removed,!protectedRoad);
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
  commit(plan,added,removed,record,restoreModes=null){
   if(!added.length&&!removed.length)return bad("Nothing to change");
   const nodeIds=new Set(),chunkIds=new Set(),previousModes=new Map(),previousJunctions=new Set();
   for(const e of [...added,...removed])for(const p of [e.a,e.b]){const k=pointKey(p);if(!previousModes.has(k))previousModes.set(k,this.junctions.get(k)?.mode??'auto');if(this.junctions.has(k))previousJunctions.add(k);}
   for(const e of removed)this.remove(e,nodeIds,chunkIds);
   for(const e of added)this.insert(e,nodeIds,chunkIds);
   for(const key of nodeIds)if(!this.nodes.get(key).edges.size)this.nodes.delete(key);
   for(const key of chunkIds)for(const index of [this.chunks,this.shapeChunks]){const chunk=index.get(key);if(chunk){chunk.revision++;if(!chunk.edges.size)index.delete(key);}}
   this.revision++;
   for(const id of nodeIds)this.refreshJunction(id,restoreModes?.get(id)??previousModes.get(id));
   if(record)this.record({added,removed,previousModes});
   const a=new Set(added.map(e=>e.id)),r=new Set(removed.map(e=>e.id));
   return {...plan,ok:true,edges:added,change:{revision:this.revision,addedEdgeIds:[...a].filter(id=>!r.has(id)),removedEdgeIds:[...r].filter(id=>!a.has(id)),updatedEdgeIds:[...a].filter(id=>r.has(id)),affectedNodeIds:[...nodeIds],affectedJunctionIds:[...nodeIds].filter(id=>previousJunctions.has(id)||this.junctions.has(id)),affectedChunkIds:[...chunkIds]}};
  }
  refreshJunction(id,mode){
   const previous=this.junctions.get(id),next=junctionRules.derive(this,this.nodes.get(id),mode??previous?.mode??'auto');
   if(next)this.junctions.set(id,next);else this.junctions.delete(id);
   if(previous||next)this.junctionRevision++;
  }
  setJunctionMode(id,mode,record=true){
   const old=this.junctions.get(id);
   if(!old||!junctionRules.modes.some(m=>m.id===mode))return bad("Select a junction and valid control");
   if(old.mode===mode)return bad("Junction control unchanged");
   this.refreshJunction(id,mode);this.rulesRevision++;
   if(record)this.record({junction:true,id,previous:old.mode});
   return {ok:true,change:{revision:this.revision,rulesRevision:this.rulesRevision,rulesOnly:true,affectedNodeIds:[id],affectedJunctionIds:[id],affectedChunkIds:[],addedEdgeIds:[],removedEdgeIds:[],updatedEdgeIds:[]}};
  }
  nearestJunction(p,radius=1.1){
   if(!shape.valid(p))return null;let best=null,d=radius;
   const seen=new Set();for(const e of this.visible(p.x-radius,p.z-radius,p.x+radius,p.z+radius))for(const q of [e.a,e.b]){
    const id=pointKey(q);if(seen.has(id))continue;seen.add(id);const j=this.junctions.get(id),distance=Math.hypot(q.x-p.x,q.z-p.z);
    if(j&&distance<d){best=j;d=distance;}
   }return best;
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
   if(t.junction)return this.setJunctionMode(t.id,t.previous,false);
   return this.commit({},t.removed,t.added,false,t.previousModes);
  }
  degree(p){return this.nodes.get(pointKey(p))?.edges.size||0;}
  nodeKind(p){const node=this.nodes.get(pointKey(p));if(!node)return null;return node.edges.size>=3?"junction":node.edges.size===1?"endpoint":"continuation";}
  edgeAt(a,b){const node=this.nodes.get(pointKey(a));if(!node)return undefined;for(const id of node.edges){const e=this.edges.get(id);if(shape.equal(e.a,a)&&shape.equal(e.b,b)||shape.equal(e.b,a)&&shape.equal(e.a,b))return e;}return undefined;}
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
})(MetroConfig,MetroRoadShape,MetroRoadClearance,MetroStraightRoadPlanner,MetroJunctionRules);
