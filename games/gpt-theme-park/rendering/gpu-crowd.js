'use strict';
// Experimental WebGL1 instancing: exact local position/color templates in a
// bounded float atlas, shared vertex-index streams, compact per-instance pose.
const ParkGpuCrowd=(()=>{
 const Settings=typeof ParkSettings!=='undefined'?ParkSettings:require('../persistence/settings.js');
 const Templates=typeof ParkCharacterTemplates!=='undefined'?ParkCharacterTemplates:require('../assets/models/characters/templates.js');
 const PAGE_SIZE=32,STRIDE=16,BUDGET=Settings.DEFAULT_ATLAS_BUDGET_MIB*1048576;
 const PAGE_OPTIONS=Object.freeze([32,64,128,256]),DESKTOP_PAGE_SIZE=128,COMPACT_LIMIT=8;
 const PAGE_CAPACITIES=Object.freeze([1,2,4,8,16,32,64,128,256]);
 const pageSizeOption=value=>PAGE_OPTIONS.includes(value)?value:PAGE_SIZE;
 const INSTANCE_ATTRIBUTES=[['aPose',4,0],['aWalk',3,16],['aRight',3,28],['aUp',3,40],['aForward',3,52]];
 const BUDGET_OPTIONS_MIB=Settings.ATLAS_BUDGET_OPTIONS_MIB;
 function budgetFromMiB(value){return Settings.atlasBudgetMiB(value)*1048576}
 const attributes=['aVertex','aPose','aWalk','aRight','aUp','aForward'];
 const atlasInputs=`attribute float aVertex; attribute vec4 aPose; attribute vec3 aWalk,aRight,aUp,aForward;
 uniform highp sampler2D uAtlas; uniform vec2 uAtlasSize; uniform float uAtlasRows;`;
 const poseSource=`
  float x=(aVertex+0.5)/uAtlasSize.x;
  float row=aPose.w*uAtlasRows;
  vec3 local=texture2D(uAtlas,vec2(x,(row+0.5)/uAtlasSize.y)).xyz;
  vec3 aColor=texture2D(uAtlas,vec2(x,(row+1.5)/uAtlasSize.y)).xyz;
  if(aWalk.z>0.0 && local.y<aWalk.z)
   local.z+=(local.x<0.0?aWalk.y:aWalk.x)*(1.0-local.y/aWalk.z);
  local.y+=0.10;
  vec3 p=aPose.xyz+aRight*local.x+aUp*local.y+aForward*local.z;
 `;
 const vertex=`precision highp float;
 ${atlasInputs}
 uniform vec2 uScale,uOffset; uniform vec4 uClip;
 uniform vec3 uRight,uUp,uForward,uCenter,uAmbient;
 varying mediump vec3 vColor;
 void main(){${poseSource}
  vec3 d=p-uCenter;float depth=-dot(d,uForward);
  gl_Position=vec4(dot(d,uRight)*uScale.x+uOffset.x,dot(d,uUp)*uScale.y+uOffset.y,depth*uClip.x+uClip.y,depth*uClip.z+uClip.w);
  vColor=aColor*uAmbient;
 }`;
 const fragment='precision mediump float; varying mediump vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.0);}';
 // Derive the enhanced variant from the authoritative world material shader.
 function enhancedSources(worldVertex,worldFragment){
  const header='attribute vec3 aPos; attribute vec3 aColor; attribute float aDelay;';
  const normalAttribute='attribute vec4 aNormalShade;';
  const beginning='void main(){vWaterDistance=aDelay;vec3 p=aPos;';
  const normalStart='vec3 normal=decodeNormal(aNormalShade.xy);';
  if(!worldVertex?.includes(header)||!worldVertex.includes(normalAttribute)||!worldVertex.includes(beginning)||!worldVertex.includes(normalStart)||!worldFragment)return null;
  const normalSource=`
   vec4 sourceNormal=texture2D(uAtlas,vec2(x,(row+2.5)/uAtlasSize.y));
   vec3 raw=aRight*sourceNormal.x+aUp*sourceNormal.y+aForward*sourceNormal.z;
   float len=abs(raw.x)+abs(raw.y)+abs(raw.z);
   vec2 oct=raw.xz/max(len,0.0000001);
   if(raw.y<0.0)oct=(1.0-abs(oct.yx))*mix(vec2(-1.0),vec2(1.0),step(vec2(0.0),oct));
   vec2 encoded=floor(127.5*(oct+1.0)+0.5)/255.0;
   float mat=floor(sourceNormal.w/2.0);
   vec4 aNormalShade=vec4(encoded,floor(255.0*(sourceNormal.w-2.0*mat)+0.5)/255.0,mat/255.0);
   vec3 normal=decodeNormal(aNormalShade.xy);
  `;
  return {vertex:'#define PARK_SUNLIGHT\nprecision highp float;\n'+worldVertex.replace(header,atlasInputs).replace(normalAttribute,'').replace(beginning,'void main(){float aDelay=0.0;vWaterDistance=aDelay;'+poseSource).replace(normalStart,normalSource),fragment:'#define PARK_SUNLIGHT\n'+worldFragment};
 }
 const finiteAxis=a=>a&&a.length===3&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&Number.isFinite(a[2]);
 function supportedPose(g){
  const basis=g.rideBasis??g.medicalBasis;
  return Number.isFinite(g.x)&&Number.isFinite(g.z)&&Number.isFinite(g.scale)&&g.scale>0&&Number.isFinite(g.y??0)&&
   (basis?Number.isFinite(g.y)&&finiteAxis(basis.right)&&finiteAxis(basis.up)&&finiteAxis(basis.forward):Number.isFinite(g.heading));
 }
 function writeInstance(dst,o,g,slot,animate){
  const basis=g.rideBasis??g.medicalBasis,walking=animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'&&!Templates.stationaryPose(g)&&Number.isFinite(g.walk);
  const phase=walking?Math.sin(g.walk):0;
  dst[o++]=g.x;dst[o++]=(g.y||0)+(basis?0:Math.abs(phase)*.055);dst[o++]=g.z;dst[o++]=slot;
  dst[o++]=phase*.11;dst[o++]=walking?Math.sin(g.walk+Math.PI)*.11:0;dst[o++]=walking?.48*g.scale:0;
  if(basis){for(const axis of [basis.right,basis.up,basis.forward])for(let i=0;i<3;i++)dst[o++]=axis[i]}
  else{const c=Math.cos(g.heading),s=Math.sin(g.heading);dst[o++]=c;dst[o++]=0;dst[o++]=-s;dst[o++]=0;dst[o++]=1;dst[o++]=0;dst[o++]=s;dst[o++]=0;dst[o++]=c}
  return o;
 }
 function create(gl,buffers,{vertexStride=10,budget=BUDGET,worldVertex,worldFragment}={}){
  let ext=null,maxSize=0,program=null,loc=null,instanceBuffer=null,atlasBytes=0,failed=false,validated=false,enhanced=false,rows=2,frame=0;
  const groups=new Map(),accepted=new Set(),candidates=new Map(),batches=[],visibleTemplates=new Set(),resolved=[];
  let textureAllocations=0,textureReleases=0;
  let instances=new Float32Array(0),scratch=new Float32Array(0);
  let consolidated=false,packing=false,pageSize=PAGE_SIZE,compactionMoves=0;
  // Retain ordered membership only, not moving transforms. Compare the same
  // inputs the grouping pass would consume; no simulation events or second
  // population owner. Arrays are bounded by the last submitted crowd.
  let retaining=false,retainedValid=false;
  const retainedPeople=[],retainedTemplates=[],retainedSupport=[];
  function invalidateMembership(){retainedValid=false;retainedPeople.length=retainedTemplates.length=retainedSupport.length=0}
  function membershipMatches(people,templates){
   if(!retainedValid||people.length!==retainedPeople.length)return false;
   for(let i=0;i<people.length;i++){
    const g=people[i];
    if(g!==retainedPeople[i]||templates[i]!==retainedTemplates[i]||!!supportedPose(g)!==retainedSupport[i])return false;
   }
   return true;
  }
  function initialize(){
   if(failed)return false;if(program)return true;
   const stages=[];
   try{
    ext=gl.getExtension('ANGLE_instanced_arrays');
    if(!ext||typeof ext.drawArraysInstancedANGLE!=='function'||!gl.getExtension('OES_texture_float')||gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<1||gl.getParameter(gl.MAX_VERTEX_ATTRIBS)<attributes.length)throw Error('Instancing or float vertex textures unavailable');
    maxSize=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(!(maxSize>=PAGE_SIZE*rows))throw Error('Texture capacity unavailable');
    const sources=enhanced?enhancedSources(worldVertex,worldFragment):{vertex,fragment};if(!sources)throw Error('Shared lighting shader unavailable');
    for(const [type,source] of [[gl.VERTEX_SHADER,sources.vertex],[gl.FRAGMENT_SHADER,sources.fragment]]){
     const sh=gl.createShader(type);if(!sh)throw Error('Shader allocation failed');stages.push(sh);gl.shaderSource(sh,source);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    }
    program=gl.createProgram();if(!program)throw Error('Program allocation failed');
    for(const sh of stages)gl.attachShader(program,sh);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    loc={};for(const k of attributes){loc[k]=gl.getAttribLocation(program,k);if(loc[k]<0)throw Error('Missing '+k)}
    for(const k of ['uAtlas','uAtlasSize','uAtlasRows','uScale','uOffset','uRight','uUp','uForward','uCenter','uAmbient','uClip','uBuildProgress','uWallClear','uSunEnabled','uSoftDiffuse','uSkyFill','uReflections','uSunLight','uGroundDetail'])loc[k]=gl.getUniformLocation(program,k);
    instanceBuffer=buffers.createBuffer();if(!instanceBuffer)throw Error('Buffer allocation failed');return true;
   }catch(error){if(program)gl.deleteProgram(program);program=null;failed=true;return false}
   finally{for(const sh of stages)gl.deleteShader(sh)}
  }
  function releasePage(page){gl.deleteTexture(page.texture);textureReleases++;atlasBytes-=page.bytes}
  function clear(){
   invalidateMembership();
   for(const group of groups.values()){for(const page of group.pages)releasePage(page);buffers.releaseBuffer(group.index)}
   groups.clear();candidates.clear();accepted.clear();visibleTemplates.clear();resolved.length=0;batches.length=0;atlasBytes=0;
   if(instanceBuffer){buffers.releaseBuffer(instanceBuffer);instanceBuffer=null}
   if(program){gl.deleteProgram(program);program=null}validated=false;
   instances=new Float32Array(0);scratch=new Float32Array(0);
  }
  function prune(active,mechanics){
   let removed=0;
   for(const [n,g] of groups){
    for(const [template,e] of g.entries)if(!active.has(e.id)||(typeof active.get==='function'&&active.get(e.id)!==e.guest)){e.page.free.push(e.slot);e.page.used--;g.entries.delete(template);if(mechanics)removed++}
    for(let i=g.pages.length-1;i>=0;i--)if(!g.pages[i].used){releasePage(g.pages[i]);g.pages.splice(i,1)}
    if(!g.pages.length){buffers.releaseBuffer(g.index);groups.delete(n)}
   }
   if(removed)mechanics.count('visitor.atlas-pruned',removed);
  }
  // A changed appearance retires only its obsolete templates, not the atlas
  // or population. Called before prepare(), so no live batch references the slot.
  function retireTemplate(template){
   const n=template.length/vertexStride,group=groups.get(n),entry=group?.entries.get(template);
   if(!entry)return false;
   invalidateMembership();
   const page=entry.page;group.entries.delete(template);page.free.push(entry.slot);page.used--;
   if(!page.used){releasePage(page);group.pages.splice(group.pages.indexOf(page),1)}
   if(!group.pages.length){buffers.releaseBuffer(group.index);groups.delete(n)}
   return true;
  }
  function groupFor(n){
   let group=groups.get(n);if(group)return group;
   const index=buffers.createBuffer();if(!index)return null;
   const data=new Float32Array(n);for(let i=0;i<n;i++)data[i]=i;
   buffers.bufferUpload(index,data,gl.STATIC_DRAW);
   group={n,index,pages:[],entries:new Map()};groups.set(n,group);return group;
  }
  // Reclaim wholly cold offscreen pages only when new demand exceeds the budget.
  function evictCold(bytes){
   if(atlasBytes+bytes<=budget)return;
   for(const group of groups.values()){
    for(let i=group.pages.length-1;i>=0&&atlasBytes+bytes>budget;i--){
     const page=group.pages[i];if(frame-page.lastSeen<120)continue;
     let visible=false;for(const [t,e] of group.entries)if(e.page===page&&visibleTemplates.has(t)){visible=true;break}
     if(visible)continue;
     for(const [t,e] of group.entries)if(e.page===page)group.entries.delete(t);
     releasePage(page);group.pages.splice(i,1);
    }
   }
  }
  function capacityLimit(){return Math.min(pageSize,2**Math.floor(Math.log2(Math.max(1,Math.floor(maxSize/rows)))))}
  function newPage(group,remaining){
   // Grow only when a group has exhausted its existing pages. An infrequent
   // geometry family starts small; gradual arrivals no longer produce endless
   // eight-slot pages. No extra atlas, migration or high-water state is needed.
   const cap=capacityLimit();
   let preferred=Math.max(packing?8:4,2**Math.ceil(Math.log2(Math.max(1,remaining))));
   if(packing)for(const page of group.pages)preferred=Math.max(preferred,2*page.height/rows);
   let slots=Math.min(cap,preferred),bytes=group.n*rows*slots*16;
   evictCold(bytes);
   while(slots>1&&atlasBytes+bytes>budget){slots/=2;bytes=group.n*rows*slots*16}
   if(atlasBytes+bytes>budget)return null;
   const height=rows*slots;
   const texture=gl.createTexture();if(!texture)return null;textureAllocations++;
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texture);
   for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,group.n,height,0,gl.RGBA,gl.FLOAT,null);
   if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(texture);textureReleases++;return null}
   const page={texture,height,bytes,used:0,visible:0,free:Array.from({length:slots},(_,i)=>slots-1-i),people:[],lastSeen:frame};
   group.pages.push(page);atlasBytes+=bytes;return page;
  }
  function uploadTemplate(group,page,t,prof){
   const n=group.n,length=n*4*rows;if(scratch.length<length)scratch=new Float32Array(length);
   for(let i=0,j=0;i<n;i++,j+=vertexStride){
    const o=i*4,c=(n+i)*4;
    scratch[o]=t[j];scratch[o+1]=t[j+1];scratch[o+2]=t[j+2];scratch[o+3]=1;
    scratch[c]=t[j+3];scratch[c+1]=t[j+4];scratch[c+2]=t[j+5];scratch[c+3]=1;
    if(enhanced){const q=(2*n+i)*4;scratch[q]=t[j+6];scratch[q+1]=t[j+7];scratch[q+2]=t[j+8];scratch[q+3]=t[j+9]}
   }
   const slot=page.free.pop();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,page.texture);
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,slot*rows,n,rows,gl.RGBA,gl.FLOAT,scratch.subarray(0,length));
   if(gl.getError()!==gl.NO_ERROR){page.free.push(slot);return null}
   prof?.count('uploadBytes',length*4);prof?.count('gpuTemplateUploadBytes',length*4);
   page.used++;page.lastSeen=frame;return slot;
  }
  function entry(group,t,g,prof,remaining){
   let e=group.entries.get(t);if(e){e.page.lastSeen=frame;return e}
   let page=null;
   if(packing){for(const p of group.pages)if(p.free.length&&(!page||p.visible>page.visible||p.visible===page.visible&&p.used>page.used))page=p}
   else page=group.pages.find(p=>p.free.length);
   page=page||newPage(group,remaining);if(!page)return null;
   const slot=uploadTemplate(group,page,t,prof);if(slot===null)return null;
   e={page,slot,id:g.id,guest:g};group.entries.set(t,e);if(packing)page.visible++;return e;
  }
  // Bounded maintenance: copy exact templates to existing pages, retaining old slots on failure.
  function compact(group,prof,limit){
   if(!limit||group.pages.length<2)return 0;
   let source=null,target=null;
   for(const p of group.pages){if(!p.used||p.used>limit||!p.free.length)continue;
    for(const q of group.pages)if(q!==p&&q.used>=p.used&&q.free.length>=p.used&&(!target||q.used>target.used)){source=p;target=q}}
   if(!source)return 0;
   let moved=0;
   for(const [t,e] of group.entries)if(e.page===source){
    const slot=uploadTemplate(group,target,t,prof);if(slot===null)break;
    source.free.push(e.slot);source.used--;e.page=target;e.slot=slot;moved++;
   }
   if(!source.used){releasePage(source);group.pages.splice(group.pages.indexOf(source),1)}
   return moved;
  }
  function prepare(people,templates,active,animate,prof,populationChanged=true){
   frame++;compactionMoves=0;
   if(!initialize()){invalidateMembership();accepted.clear();batches.length=0;prof?.count('gpuUnavailable',1);return accepted}
   const pruneMark=prof?.mark();
   if(populationChanged){invalidateMembership();prune(active,prof?.simulation);prof?.count('gpuPrunePasses',1)}
   prof?.end('gpuPrune',pruneMark);
   const groupMark=prof?.mark();
   // Keep the existing bounded compaction cadence and retry failed allocations
   // through the normal path. Stable frames replace grouping/assignment with
   // one ordered identity/template/pose-eligibility comparison.
   if(retaining&&!populationChanged&&frame%30!==0&&membershipMatches(people,templates)){
    for(const group of groups.values())for(const page of group.pages)if(page.people.length)page.lastSeen=frame;
    prof?.end('gpuGroup',groupMark);
    prof?.count('gpuBatchReuseFrames',1);prof?.count('gpuBatchReusedInstances',accepted.size);
    reportAtlas(prof);
    return accepted;
   }
   invalidateMembership();
   accepted.clear();batches.length=0;candidates.clear();visibleTemplates.clear();
   let retainable=retaining;
   prof?.count('gpuBatchRebuildFrames',1);
   for(const group of groups.values())for(const page of group.pages){page.people.length=0;page.visible=0}
   for(let i=0;i<people.length;i++){
    const g=people[i],t=templates[i],n=t.length/vertexStride,supported=!!supportedPose(g);
    if(retaining){retainedPeople.push(g);retainedTemplates.push(t);retainedSupport.push(supported)}
    if(!supported||!Number.isInteger(n)||n<3||n>maxSize)continue;
    if(!candidates.has(n))candidates.set(n,[]);candidates.get(n).push(i);visibleTemplates.add(t);
   }
   prof?.end('gpuGroup',groupMark);
   const assignMark=prof?.mark();
   try{
    for(const [n,ids] of candidates){
     if(ids.length<2)continue;
     const group=groupFor(n);if(!group){retainable=false;continue;}
     if(packing&&frame%30===0&&compactionMoves<COMPACT_LIMIT)compactionMoves+=compact(group,prof,COMPACT_LIMIT-compactionMoves);
     let missing=ids.length;
     // Resolve existing entries once. Only new templates need allocation.
     if(packing)for(const i of ids){const e=group.entries.get(templates[i]);resolved[i]=e;if(e){e.page.visible++;missing--}}
     for(let j=0;j<ids.length;j++){
      const i=ids[j],g=people[i],t=templates[i];
      let e=packing?resolved[i]:undefined;
      if(e)e.page.lastSeen=frame;
      else{e=entry(group,t,g,prof,packing?missing:ids.length-j);if(packing)missing--}
      if(e)e.page.people.push(g,e.slot);else retainable=false;
     }
     // Flat person/slot pairs reuse the page's existing array, avoiding one
     // temporary object per instance. Preserve the same batch/instance order.
     for(const page of group.pages)if(page.people.length>=4){batches.push({group,page});for(let i=0;i<page.people.length;i+=2)accepted.add(page.people[i])}
    }
   }catch(error){retainable=false;clear();failed=true;prof?.count('gpuUnavailable',1)}
   finally{resolved.length=0;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);prof?.end('gpuAssign',assignMark)}
   if(retainable)retainedValid=true;else invalidateMembership();
   reportAtlas(prof);
   return accepted;
  }
  function reportAtlas(prof){
   prof?.count('gpuAtlasBytes',atlasBytes);prof?.count('gpuAtlasBudgetBytes',budget);prof?.count('gpuEnhanced',enhanced?1:0);prof?.count('gpuInstances',accepted.size);prof?.count('gpuBatches',batches.length);
   if(prof){
    let pages=0,slots=0,used=0,partial=0,singletons=0,visiblePages=0;
    const sizes=Object.create(null);
    for(const group of groups.values())for(const page of group.pages){
     const capacity=page.height/rows;
     pages++;slots+=capacity;used+=page.used;if(page.free.length)partial++;if(page.people.length===2)singletons++;if(page.people.length)visiblePages++;
     sizes[capacity]=(sizes[capacity]??0)+1;
    }
    for(const size of PAGE_CAPACITIES)prof.count('gpuAtlasPages'+size,sizes[size]??0);
    prof.count('gpuGeometryGroups',groups.size);prof.count('gpuAtlasPages',pages);prof.count('gpuAtlasSlots',slots);prof.count('gpuAtlasUsedSlots',used);
    prof.count('gpuAtlasPartialPages',partial);prof.count('gpuAtlasVisiblePages',visiblePages);prof.count('gpuSingletonPages',singletons);prof.count('gpuAtlasCompactionMoves',compactionMoves);prof.count('gpuAtlasPageCapacity',capacityLimit());
   }
  }
  function ensureInstances(needed){if(instances.length<needed)instances=new Float32Array(Math.max(needed,instances.length*2,256))}
  function uploadInstances(needed,prof){
   const data=instances.subarray(0,needed),mark=prof?.mark();
   buffers.bufferUpload(instanceBuffer,data,gl.DYNAMIC_DRAW);prof?.end('gpuInstanceUpload',mark);prof?.count('gpuInstanceUploadBytes',data.byteLength);prof?.count('gpuInstanceUploadCalls',1);
  }
  function draw(view,width,height,ambient,animate,prof,restoreProgram,options={},pose=null){
   if(!batches.length||!program)return {triangles:0,drawCalls:0};
   let triangles=0,drawCalls=0,drawFailed=false;const mark=prof?.mark();
   try{
    gl.useProgram(program);
    if(options.perspective)view.applyProjection(gl,loc,width,height);else view.applyProjection(gl,loc,false,width,height);
    gl.uniform3f(loc.uAmbient,...ambient);gl.uniform1i(loc.uAtlas,1);gl.uniform1f(loc.uAtlasRows,rows);
    if(enhanced){
     const {graphics,sun,directional,reflection}=options;
     gl.uniform1f(loc.uBuildProgress,-1);gl.uniform1f(loc.uWallClear,-1);
     gl.uniform1f(loc.uSunEnabled,directional?1:0);gl.uniform1f(loc.uReflections,reflection||0);
     gl.uniform1f(loc.uGroundDetail,0);
     gl.uniform1f(loc.uSoftDiffuse,graphics?.softDiffuse?1:0);gl.uniform1f(loc.uSkyFill,graphics?.ambientFill??1);
     gl.uniform4f(loc.uSunLight,...sun.direction,sun.day*(graphics?.sunIntensity??.75));
    }
    gl.activeTexture(gl.TEXTURE1);
    let base=0;
    if(consolidated){
     const packMark=prof?.mark();let needed=0;for(const {page} of batches)needed+=page.people.length/2*STRIDE;
     ensureInstances(needed);let o=0;
     for(const {page} of batches)for(let i=0;i<page.people.length;i+=2)o=writeInstance(instances,o,pose?pose(page.people[i]):page.people[i],page.people[i+1],animate);
     prof?.end('gpuInstancePack',packMark);uploadInstances(needed,prof);
    }
    let boundGroup=null;
    for(const {group,page} of batches){
     const count=page.people.length/2,needed=count*STRIDE;
     if(!consolidated){const packMark=prof?.mark();ensureInstances(needed);let o=0;for(let i=0;i<page.people.length;i+=2)o=writeInstance(instances,o,pose?pose(page.people[i]):page.people[i],page.people[i+1],animate);prof?.end('gpuInstancePack',packMark);uploadInstances(needed,prof)}
     gl.bindTexture(gl.TEXTURE_2D,page.texture);gl.uniform2f(loc.uAtlasSize,group.n,page.height);
     if(!consolidated||boundGroup!==group){
      gl.bindBuffer(gl.ARRAY_BUFFER,group.index);gl.enableVertexAttribArray(loc.aVertex);gl.vertexAttribPointer(loc.aVertex,1,gl.FLOAT,false,4,0);ext.vertexAttribDivisorANGLE(loc.aVertex,0);boundGroup=group;
     }
     gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer);
     for(const [key,size,offset] of INSTANCE_ATTRIBUTES){const a=loc[key];gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,STRIDE*4,offset+base*4);ext.vertexAttribDivisorANGLE(a,1)}
     ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,group.n,count);triangles+=group.n*count/3;drawCalls++;
     if(consolidated)base+=needed;
    }
    if(!validated){if(gl.getError()!==gl.NO_ERROR)throw Error('GPU crowd draw validation failed');validated=true}
   }catch(error){drawFailed=true;failed=true}
   finally{
    for(const key of attributes){ext.vertexAttribDivisorANGLE(loc[key],0);gl.disableVertexAttribArray(loc[key])}
    gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(restoreProgram);prof?.end('gpuDraw',mark);
   }
   if(drawFailed)clear();return {triangles,drawCalls,failed:drawFailed};
  }
  function configure(value){value=!!value;if(value!==enhanced){clear();enhanced=value;rows=enhanced?3:2;failed=false}}
  // Raising the ceiling retains cached pages; lowering releases them only when necessary.
  function setBudget(value=BUDGET){
   const next=Number.isSafeInteger(value)&&value>0&&value<=1024*1048576?value:BUDGET;
   if(next===budget)return;
   invalidateMembership();budget=next;if(atlasBytes>budget)clear();
  }
  function setBatchOptions({singleUpload=false,pack=false,pageCapacity=PAGE_SIZE,retainMembership=false}={}){
   const next=pack?pageSizeOption(pageCapacity):PAGE_SIZE;
   if(next!==pageSize||!!pack!==packing){clear();pageSize=next;packing=!!pack}
   const retain=!!pack&&!!retainMembership;
   if(retain!==retaining){invalidateMembership();retaining=retain}
   consolidated=!!singleUpload;
  }
  function resources(){
   let slots=0,entries=0;
   for(const group of groups.values()){
    entries+=group.entries.size;
    for(const page of group.pages)slots+=page.height/rows;
   }
   return {pages:textureAllocations-textureReleases,slots,entries,batches:batches.length,
    retainedPeople:retainedPeople.length,instanceBytes:instances.byteLength,scratchBytes:scratch.byteLength,
    bytes:atlasBytes,textureAllocations,textureReleases};
  }
  return {resources,prepare,draw,clear,configure,setBudget,setBatchOptions,retireTemplate,get atlasBytes(){return atlasBytes},get budget(){return budget}};
 }
 return {create,supportedPose,writeInstance,enhancedSources,vertex,fragment,PAGE_SIZE,STRIDE,BUDGET,BUDGET_OPTIONS_MIB,budgetFromMiB,PAGE_OPTIONS,DESKTOP_PAGE_SIZE,pageSizeOption,PAGE_CAPACITIES};
})();
if(typeof module!=='undefined')module.exports=ParkGpuCrowd;
