'use strict';
const ParkCrowdRenderer=(()=>{
 const visibleGuest=g=>!g.rideUnloading&&!(g.externalDelay>0)&&(g.stage!=='shopInside'||g.shopSeat!=null||!!g.shopWalkthrough||!!g.shopPair)&&g.stage!=='staffResting'&&!g.staffInterior&&!g.medicalIndoor&&!g.hidden;
 // Conservative local sphere encloses current standing/seated bodies, walking
 // offsets, wheelchairs and held tools. Orthonormal ride bases preserve it.
 // Extend the envelope and regression tests for future larger character art.
 const characterRadius=g=>Number.isFinite(g.scale)&&g.scale>0?2.5*Math.max(1,g.scale):Infinity;
 const inView=(g,test)=>!test||test(g.x,g.y??0,g.z,characterRadius(g));
 // A camera-level switch, not a fourth per-character template or queue.
 // The compass reports 100 * minimum camera span / current span.
 const overviewZoomThresholds=Object.freeze({enter:4.5,exit:5.5});
 const overviewDetail=(zoomPercent,previous=false)=>Number.isFinite(zoomPercent)&&zoomPercent>0&&(previous?zoomPercent<overviewZoomThresholds.exit:zoomPercent<=overviewZoomThresholds.enter);
 // Estimated CSS-pixel body height, independent of device pixel ratio.
 const lodThresholds=Object.freeze({high:40,medium:16,hysteresis:.15});
 // Bound camera-driven changes, not first appearances or protected close-up poses.
 const lodTransitionLimit=12;
 function chooseLOD(pixels,previous,thresholds=lodThresholds){
  if(!Number.isFinite(pixels)||pixels<0)return 'high';
  const {high,medium,hysteresis:h}=thresholds;
  if(previous==='high'&&pixels>=high*(1-h))return 'high';
  if(previous==='low'&&pixels<medium*(1+h))return 'low';
  if(previous==='medium'){
   if(pixels>=high*(1+h))return 'high';
   if(pixels<medium*(1-h))return 'low';
   return 'medium';
  }
  if(previous==='low'&&pixels<high*(1+h))return 'medium';
  return pixels>=high?'high':pixels>=medium?'medium':'low';
 }
 function protectedDetail(g,selected){
  // Only explicit selection overrides projected size; seat bases and equipment are supported by every mesh profile.
  return !!selected?.includes(g.id);
 }
 function create(buffers,usage,Geometry,Templates,{vertexStride,gpuStride,writeNormal}){
 const {createBuffer,bufferUpload}=buffers;
 let mesh;
 // Reuse small low-poly visitor templates; upload one dynamic crowd batch.
 const characterTemplates=Templates.create(Geometry,vertexStride);
 const {guestTemplate}=characterTemplates,gestureCoverage={};
 let crowdData=new Float32Array(0),crowdBytes=new Uint8Array(0);
 // Keep the same float layout, triangle order, colors and seated basis as the
 // reference path. Cache walking weights against the actual immutable CPU template.
 const weightCache=new WeakMap(),people=[],templates=[],active=new Map();
 let lodHistory=new WeakMap(),lodCursor=0,lodPending=0;
 let overviewUsed=false;
 let lodEpoch=0,lodMode=null,lodFactor=null,lodThresholdSet=null,lodTime=-Infinity,zoomPending=false;
 function clear(){overviewUsed=false;characterTemplates.clear();active.clear();people.length=templates.length=0;lodHistory=new WeakMap();lodCursor=lodPending=0;lodEpoch=0;lodMode=lodFactor=lodThresholdSet=null;lodTime=-Infinity;zoomPending=false;}
 // One shared camera sample, no visitor timer or extra update pass. The existing
 // transition redraw signal also guarantees a final zoom sample when input stops.
 function sampleLOD(lod){
  if(lod?.advance===false)return null;
  const mode=!lod?.projectedHeight?'off':!Number.isFinite(lod.now)?'legacy':lod.orthographicScale!==undefined?'overhead':'perspective';
  const thresholds=lod?.thresholds??lodThresholds,changed=mode!==lodMode||thresholds!==lodThresholdSet;
  if(changed){lodMode=mode;lodThresholdSet=thresholds;lodTime=-Infinity;lodEpoch++;}
  zoomPending=false;
  if(mode==='overhead'||mode==='perspective'){
   const due=changed||lod.now<lodTime||lod.now-lodTime>=100;
   if(mode==='perspective'||lodFactor!==lod.orthographicScale||changed){
    if(due){lodFactor=lod.orthographicScale;lodTime=lod.now;lodEpoch++;}
    else if(mode==='overhead')zoomPending=true;
   }
   return mode;
  }
  return null;
 }
 function weights(t,scale){
  let cached=weightCache.get(t);if(cached?.scale===scale)return cached.data;
  const data=new Float64Array(t.length/vertexStride),limit=.48*scale;
  for(let i=0,j=0;i<t.length;i+=vertexStride,j++)data[j]=t[i+1]<limit?1-t[i+1]/limit:0;
  weightCache.set(t,{scale,data});return data;
 }
 function packOriginal(people,templates,animate,directional,pose){
  let o=0;
  for(let k=0;k<people.length;k++){const g=pose?pose(people[k]):people[k],t=templates[k],a=g.heading,c=Math.cos(a),s=Math.sin(a),bob=animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'&&!Templates.stationaryPose?.(g)?Math.abs(Math.sin(g.walk))*.055:0;
   const basis=g.rideBasis??g.medicalBasis;
   for(let i=0;i<t.length;i+=vertexStride){
    const x=t[i],y=t[i+1],nx=t[i+6],ny=t[i+7],nz=t[i+8];
    let z=t[i+2];
    if(animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'&&!Templates.stationaryPose?.(g)&&y<.48*g.scale){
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
 }
 function packOptimized(people,templates,animate,directional,pose,offset=0){
  const dst=crowdData,bytes=crowdBytes,vs=vertexStride,gs=gpuStride;
  let o=offset;
  for(let k=0;k<people.length;k++){
   const g=pose?pose(people[k]):people[k],t=templates[k],gx=g.x,gy=g.y,gz=g.z,basis=g.rideBasis??g.medicalBasis;
   const walking=animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'&&!Templates.stationaryPose?.(g);
   const phase=walking?Math.sin(g.walk):0,positive=phase*.11,negative=walking?Math.sin(g.walk+Math.PI)*.11:0;
   const bob=walking?Math.abs(phase)*.055:0,w=walking?weights(t,g.scale):null;
   if(basis){
    const {right:r,up:u,forward:f}=basis;
    const r0=r[0],r1=r[1],r2=r[2],u0=u[0],u1=u[1],u2=u[2],f0=f[0],f1=f[1],f2=f[2];
    for(let i=0,j=0;i<t.length;i+=vs,j++,o+=gs){
     const x=t[i],y=t[i+1]+.10;let z=t[i+2];
     if(w&&w[j])z+=(x<0?negative:positive)*w[j];
     dst[o]=gx+x*r0+y*u0+z*f0;dst[o+1]=gy+x*r1+y*u1+z*f1;dst[o+2]=gz+x*r2+y*u2+z*f2;
     if(directional){const nx=t[i+6],ny=t[i+7],nz=t[i+8];writeNormal(bytes,o*4+24,nx*r0+ny*u0+nz*f0,nx*r1+ny*u1+nz*f1,nx*r2+ny*u2+nz*f2,t[i+9])}
     dst[o+3]=t[i+3];dst[o+4]=t[i+4];dst[o+5]=t[i+5];
    }
   }else{
    const c=Math.cos(g.heading),s=Math.sin(g.heading),height=gy||0;
    // Common performance-preset path: no normal packing or ride-basis branch.
    if(!directional){
     if(w){
      for(let i=0,j=0;i<t.length;i+=vs,j++,o+=gs){
       const x=t[i],y=t[i+1],z=t[i+2]+(x<0?negative:positive)*w[j];
       dst[o]=gx+x*c+z*s;dst[o+1]=y+.10+height+bob;dst[o+2]=gz-x*s+z*c;
       dst[o+3]=t[i+3];dst[o+4]=t[i+4];dst[o+5]=t[i+5];
      }
     }else{
      for(let i=0;i<t.length;i+=vs,o+=gs){
       const x=t[i],y=t[i+1],z=t[i+2];
       dst[o]=gx+x*c+z*s;dst[o+1]=y+.10+height+bob;dst[o+2]=gz-x*s+z*c;
       dst[o+3]=t[i+3];dst[o+4]=t[i+4];dst[o+5]=t[i+5];
      }
     }
    }else{
     for(let i=0,j=0;i<t.length;i+=vs,j++,o+=gs){
      const x=t[i],y=t[i+1],nx=t[i+6],ny=t[i+7],nz=t[i+8];let z=t[i+2];
      if(w&&w[j])z+=(x<0?negative:positive)*w[j];
      dst[o]=gx+x*c+z*s;dst[o+1]=y+.10+height+bob;dst[o+2]=gz-x*s+z*c;
      writeNormal(bytes,o*4+24,nx*c+nz*s,ny,-nx*s+nz*c,t[i+9]);
      dst[o+3]=t[i+3];dst[o+4]=t[i+4];dst[o+5]=t[i+5];
     }
    }
   }
  }
 }
 // The overview bypasses mesh resolution, atlas preparation and per-person
 // frustum math. The world shader clips the three-triangle markers at screen edges.
 // Selected people retain their regular high-detail mesh in the same buffer.
 function uploadOverview(guests,animate,directional,prof,gpu,lod,hiddenId,pose,minute,entertainment){
  const mark=prof?.mark(),packMark=prof?.mark(),b=lod.billboard,gs=gpuStride;
  overviewUsed=true;lodPending=0;zoomPending=false;
  people.length=templates.length=0;
  let changed=active.size!==guests.length,eligible=0,markers=0,selectedCount=0;
  const selected=lod.selected?.some(id=>id!=null)?lod.selected:null;
  const capacity=guests.length*9*gs;
  if(crowdData.length<capacity){crowdData=new Float32Array(Math.max(capacity,crowdData.length*2,1024));crowdBytes=new Uint8Array(crowdData.buffer)}
  const bits=new Uint32Array(crowdData.buffer);
  let normal=0;
  if(capacity&&directional){writeNormal(crowdBytes,24,b.nx,b.ny,b.nz,1);normal=bits[6]}
  let o=0;
  for(const g of guests){
   if(!changed&&active.get(g.id)!==g)changed=true;
   if(g.id===hiddenId||!visibleGuest(g))continue;
   eligible++;
   if(selected?.includes(g.id)){
    const gesture=g.uniform?.gesture?(Templates.gestureFrame?.(g,minute,animate,'high',entertainment,gestureCoverage)??0):0;
    const t=guestTemplate(g,'high',gpu?.retireTemplate,gesture,undefined,minute,animate);
    people.push(g);templates.push(t);selectedCount+=t.length/vertexStride*gs;continue;
   }
   const q=pose?pose(g):g,s=Number.isFinite(g.scale)&&g.scale>0?g.scale:1;
   const x=q.x,y=(q.y||0)+.75*s,z=q.z;
   if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)){eligible--;continue;}
   const w=Math.max(.40*s,b.minW),h=Math.max(.80*s,b.minH),rx=b.rx*w,rz=b.rz*w,ux=b.ux*h,uy=b.uy*h,uz=b.uz*h;
   const color=g.role?(g.uniform?.shirt??g.shirt):(g.merchandise?.top?.color??g.appearance?.topColor??g.shirt);
   const parsed=typeof color==='string'&&color.length===7&&color[0]==='#'?parseInt(color.slice(1),16):NaN;
   const rgb=Number.isFinite(parsed)?parsed:0x7898ae,red=(rgb>>>16&255)/255,green=(rgb>>>8&255)/255,blue=(rgb&255)/255;
   for(let j=0;j<6;j++){
    const side=j===0||j===3||j===5?-1:1,vertical=j<2||j===3?-1:1;
    crowdData[o]=x+side*rx+vertical*ux;crowdData[o+1]=y+vertical*uy;crowdData[o+2]=z+side*rz+vertical*uz;
    crowdData[o+3]=red;crowdData[o+4]=green;crowdData[o+5]=blue;bits[o+6]=normal;o+=gs;
   }
   // One matching-winding triangle above the clothing quad; actual hair colour.
   const hair=g.appearance?.hairColor??g.hair;
   const hairParsed=typeof hair==='string'&&hair.length===7&&hair[0]==='#'?parseInt(hair.slice(1),16):NaN;
   const hairRgb=Number.isFinite(hairParsed)?hairParsed:0x4d392f,hr=(hairRgb>>>16&255)/255,hg=(hairRgb>>>8&255)/255,hb=(hairRgb&255)/255;
   for(let j=0;j<3;j++){
    const side=j===0?-1:j===1?1:0,vertical=j===2?1.5:1;
    crowdData[o]=x+side*rx+vertical*ux;crowdData[o+1]=y+vertical*uy;crowdData[o+2]=z+side*rz+vertical*uz;
    crowdData[o+3]=hr;crowdData[o+4]=hg;crowdData[o+5]=hb;bits[o+6]=normal;o+=gs;
   }
   markers++;
  }
  if(changed){const reconcileMark=prof?.mark();active.clear();for(const g of guests)active.set(g.id,g);characterTemplates.prune(active);prof?.end('crowdReconcile',reconcileMark);prof?.count('crowdPopulationChanges',1);prof?.simulation?.count('visitor.cache-reconciliations')}
  const count=o+selectedCount;
  if(count>crowdData.length){const next=new Float32Array(Math.max(count,crowdData.length*2));new Uint32Array(next.buffer).set(bits.subarray(0,o));crowdData=next;crowdBytes=new Uint8Array(next.buffer)}
  if(selectedCount)packOptimized(people,templates,animate,directional,pose,o);
  prof?.count('eligiblePeople',eligible);prof?.count('visiblePeople',markers+people.length);prof?.count('culledPeople',0);
  prof?.count('lodUltraPeople',markers);prof?.count('lodUltraTriangles',markers*3);
  prof?.count('lodHighPeople',people.length);prof?.count('lodHighTriangles',selectedCount/gs/3);
  prof?.count('characterTriangles',count/gs/3);prof?.count('cpuInstances',markers+people.length);
  prof?.count('gpuAtlasBytes',gpu?.atlasBytes??0);prof?.count('gpuAtlasBudgetBytes',gpu?.budget??0);
  // Fused eligibility and packing are measured together.
  prof?.end('crowdPack',packMark);prof?.end('crowd',mark);
  if(!count){if(mesh)mesh.count=0;return mesh??null}
  if(!mesh)mesh={buffer:createBuffer(),count:0};
  const uploadMark=prof?.mark();bufferUpload(mesh.buffer,crowdBytes.subarray(0,count*4),usage);prof?.end('crowdUpload',uploadMark);
  mesh.count=count/gs;return mesh;
 }
 function upload(guests,animate,directional,prof,optimized=true,frustum=null,gpu=null,lod=null,hiddenId=null,pose=null,minute=0,entertainment=null){
  if(lod?.billboard)return uploadOverview(guests,animate,directional,prof,gpu,lod,hiddenId,pose,minute,entertainment);
  const mark=prof?.mark(),visibilityMark=prof?.mark();
  people.length=0;templates.length=0;let count=0,eligible=0,culled=0;
  // Prune the retained atlas when returning from the overview.
  let changed=overviewUsed||active.size!==guests.length;overviewUsed=false;
  for(const g of guests){
   if(!changed&&active.get(g.id)!==g)changed=true;
   if(g.id===hiddenId||!visibleGuest(g))continue;
   eligible++;if(frustum&&!inView(pose?pose(g):g,frustum)){culled++;continue}
   people.push(g);
  }
  // Retain off-screen and temporarily hidden guests; prune only departures.
  // Compare the existing membership map while collecting visible people.
  // Cache pruning is lifecycle work, not camera or animation work.
  if(changed){const reconcileMark=prof?.mark();active.clear();for(const g of guests)active.set(g.id,g);characterTemplates.prune(active);prof?.end('crowdReconcile',reconcileMark);prof?.count('crowdPopulationChanges',1);prof?.simulation?.count('visitor.cache-reconciliations')}
  prof?.end('crowdVisibility',visibilityMark);
  const templateMark=prof?.mark(),lodCounts=prof?[0,0,0]:null,lodTriangles=prof?[0,0,0]:null;
  const limit=lod?.advance===false?0:lodTransitionLimit,mode=sampleLOD(lod);
  let switched=0,pending=0,nextCursor=lodCursor;
  const total=people.length,start=total?lodCursor%total:0;
  // Circular traversal prevents the same early entries monopolizing the budget.
  // Keep submission order stable by writing templates back at their original index.
  for(let step=0;step<total;step++){
   const index=(start+step)%total,g=people[index],history=lodHistory.get(g),previous=history?.detail;
   let detail='high',wanted='high',epoch=-1;
   if(lod?.projectedHeight&&!protectedDetail(g,lod.selected)){
    if(mode){
     epoch=lodEpoch;
     if(history?.epoch===epoch&&history.scale===g.scale)wanted=history.wanted;
     else{
      // Orthographic size depends on zoom/viewport and immutable body scale,
      // not position, ride rotation or camera panning.
      const pixels=mode==='overhead'?(g.scale>0?lodFactor*g.scale:Infinity):lod.projectedHeight(pose?pose(g):g);
      wanted=chooseLOD(pixels,previous,lod.thresholds);
     }
    }else wanted=chooseLOD(lod.projectedHeight(pose?pose(g):g),previous,lod.thresholds);
    detail=wanted;
    if(previous&&previous!==wanted){
     if(switched<limit){switched++;nextCursor=(index+1)%total}
     else{detail=previous;pending++}
    }
   }
   // CCTV and the GPU fallback pass never overwrite the main view's history.
   if(lod?.advance!==false){
    if(!history)lodHistory.set(g,{detail,wanted,epoch,scale:g.scale});
    else if(history.detail!==detail||history.wanted!==wanted||history.epoch!==epoch||history.scale!==g.scale){
     history.detail=detail;history.wanted=wanted;history.epoch=epoch;history.scale=g.scale;
    }
   }
   const gesture=g.uniform?.gesture?(Templates.gestureFrame?.(g,minute,animate,detail,entertainment,gestureCoverage)??0):0;
   const t=guestTemplate(g,detail,gpu?.retireTemplate,gesture,undefined,minute,animate);
   if(prof){const i=detail==='high'?0:detail==='medium'?1:2;lodCounts[i]++;lodTriangles[i]+=t.length/vertexStride/3}
   templates[index]=t;count+=t.length/vertexStride*gpuStride;
  }
  if(lod?.advance!==false){lodCursor=nextCursor;lodPending=pending;}
  prof?.count('lodTransitions',switched);prof?.count('lodPending',pending);
  if(prof)for(const [i,detail] of ['High','Medium','Low'].entries()){
   prof.count('lod'+detail+'People',lodCounts[i]);prof.count('lod'+detail+'Triangles',lodTriangles[i]);
  }
  prof?.count('eligiblePeople',eligible);prof?.count('culledPeople',culled);
  prof?.count('visiblePeople',people.length);prof?.count('characterTriangles',count/gpuStride/3);
  prof?.end('crowdTemplates',templateMark);
  if(gpu){
   const gpuMark=prof?.mark(),accepted=gpu.prepare(people,templates,active,animate,prof,changed);prof?.end('gpuPrepare',gpuMark);
   const fallbackMark=prof?.mark();
   let kept=0;count=0;
   if(accepted.size!==people.length)for(let i=0;i<people.length;i++)if(!accepted.has(people[i])){people[kept]=people[i];templates[kept]=templates[i];count+=templates[i].length/vertexStride*gpuStride;kept++}
   people.length=templates.length=kept;
   if(prof?.recording)prof.count('cpuFallbackInstances',kept);
   prof?.end('crowdFallback',fallbackMark);
  }
  prof?.count('cpuInstances',people.length);
  if(!count){if(mesh)mesh.count=0;prof?.end('crowd',mark);return mesh??null}
  const packMark=prof?.mark();guests=people;
  if(crowdData.length<count){crowdData=new Float32Array(Math.max(count,crowdData.length*2,1024));crowdBytes=new Uint8Array(crowdData.buffer)}
  if(optimized)packOptimized(guests,templates,animate,directional,pose);else packOriginal(guests,templates,animate,directional,pose);
  if(!mesh)mesh={buffer:createBuffer(),count:0};
  prof?.end('crowdPack',packMark);prof?.end('crowd',mark);
  const uploadMark=prof?.mark();bufferUpload(mesh.buffer,crowdBytes.subarray(0,count*4),usage);prof?.end('crowdUpload',uploadMark);
  mesh.count=count/gpuStride;
  return mesh;
 }
 return {resources:()=>({templateOwners:characterTemplates.cache.size,templates:characterTemplates.meshCount,people:people.length,
  activeIndex:active.size,cpuCapacityBytes:crowdData.byteLength}),upload,clear,transitioning:()=>lodPending>0||zoomPending};
 }
 return {create,visibleGuest,characterRadius,inView,chooseLOD,overviewDetail,protectedDetail,lodThresholds,lodTransitionLimit};
})();
if(typeof module!=='undefined')module.exports=ParkCrowdRenderer;
