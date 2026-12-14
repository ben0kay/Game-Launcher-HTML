'use strict';

const ParkCoasterConstruction=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const Profiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('./profiles.js');
 const Core=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('./track-core.js');
 const Clearance=typeof ParkTrackClearance!=='undefined'?ParkTrackClearance:require('./clearance.js');
 const VERSION=1;
 const empty=Object.freeze({version:VERSION,pillars:Object.freeze([]),closed:false});
 const reject=(reason,diagnostics=[])=>({ok:false,reason,diagnostics});
 const sectionId=(a,b)=>(a.id??'@exit')+':'+(b.id??'@entry');
 const location=(a,b,interval=[0,1])=>({
  sectionId:sectionId(a,b),pillarIds:[a.id,b.id].filter(Boolean),interval
 });
 const failure=(code,reason,where,details)=>reject(reason,[{code,reason,...where,...details}]);
 function pillarLocations(route,point){
  const i=route.pillars.indexOf(point);
  const a=route.pillars[i-1]??{},next=route.pillars[i+1]??(route.closed?{}:null);
  return [location(a,point),...(next?[location(point,next)]:[])];
 }
 const pillarFailure=(route,point,code,reason)=>reject(reason,
  pillarLocations(route,point).map(where=>({code,reason,...where})));
 const stable=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,40}$/.test(id);
 const freeze=Object.freeze;
 const TAU=2*Math.PI;
 function create({items,tile,inside,owned,reserved,tileKey,legacyTracks,fixed,footprint,sceneryRandomizable}){
  const profile=b=>items[b.id]?.coasterTrackProfile??null;
  const coverage=Clearance.create(tile).coverage;
  const history=new WeakMap(),routeCache=new WeakMap(),socketCache=new WeakMap();
  function sockets(b){
   const p=profile(b);
   if(!p)return null;
   const cached=socketCache.get(b);
   if(cached&&cached.x===b.x&&cached.z===b.z&&cached.rot===b.rot&&cached.profile===p)return cached.ends;
   const f=footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*tile,z=(f.z+f.h/2)*tile;
   const angle=b.rot*Math.PI/2,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
   const transform=a=>freeze({...a,x:x+a.x*c-a.z*s,z:z+a.x*s+a.z*c,
    yaw:((a.yaw-angle+3*Math.PI)%TAU)-Math.PI,bank:a.bank??0});
   const {entry,exit}=items[b.id].coasterStation.track.anchors;
   const result=freeze({entry:transform(entry),exit:transform(exit)});
   socketCache.set(b,{x:b.x,z:b.z,rot:b.rot,profile:p,ends:result});
   return result;
  }
  function normalize(b,raw,invalid=()=>null){
   const p=profile(b);
   if(!p||!raw||raw.version!==VERSION||typeof raw.closed!=='boolean'||!Array.isArray(raw.pillars)||
    raw.pillars.length>p.limits.maxPillars||raw.closed&&raw.pillars.length<2)return null;
   const ids=new Set(),prior=new Map((b.coasterRoute?.pillars??[]).map(point=>[point.id,point]));
   const pillars=[];
   for(const point of raw.pillars){
    if(!stable(point?.id)||ids.has(point.id)||!Profiles.validPose(p,point)||
     !inside(Math.floor(point.x/tile),Math.floor(point.z/tile))||
     point.handle!==undefined&&(!Number.isFinite(point.handle)||point.handle<=0||point.handle>p.span.max))return invalid(point);
    ids.add(point.id);
    const clean={id:point.id,x:point.x,y:point.y,z:point.z,yaw:point.yaw,pitch:point.pitch,bank:point.bank??0};
    if(point.handle!==undefined)clean.handle=point.handle;
    const old=prior.get(point.id);
    pillars.push(old&&Object.keys(clean).every(key=>clean[key]===old[key])&&clean.handle===old.handle?old:freeze(clean));
   }
   const handles=raw.sectionHandles;
   if(handles!==undefined&&(!handles||typeof handles!=='object'||Array.isArray(handles)))return null;
   const current=b.coasterRoute,sectionHandles={};
   const points=[{},...pillars,...(raw.closed?[{}]:[])];
   for(let i=1;i<points.length;i++){
    const id=sectionId(points[i-1],points[i]),value=handles?.[id];
    if(value===undefined)continue;
    if(!value||typeof value!=='object'||![value.start,value.end].every(h=>
     h===undefined||Number.isFinite(h)&&h>0&&h<=p.span.max))return null;
    if(value.start===undefined&&value.end===undefined)continue;
    const old=current?.sectionHandles?.[id];
    sectionHandles[id]=old?.start===value.start&&old?.end===value.end?old:freeze({
     ...(value.start===undefined?{}:{start:value.start}),...(value.end===undefined?{}:{end:value.end})
    });
   }
   const keys=Object.keys(sectionHandles);
   if(current?.closed===raw.closed&&current.pillars.length===pillars.length&&
    pillars.every((point,index)=>point===current.pillars[index])&&
    keys.length===Object.keys(current.sectionHandles??{}).length&&keys.every(id=>sectionHandles[id]===current.sectionHandles[id]))return current;
   return freeze({version:VERSION,closed:raw.closed,pillars:freeze(pillars),...(keys.length?{sectionHandles:freeze(sectionHandles)}:{})});
  }
  function compile(b,route){
   const p=profile(b),ends=sockets(b),cached=routeCache.get(route);
   if(cached?.build===b&&cached.ends===ends)return cached;
   const points=[ends.exit,...route.pillars],atEntry=route.closed;
   if(atEntry)points.push(ends.entry);
   const candidate=routeCache.get(b.coasterRoute),prior=candidate?.build===b&&candidate.ends===ends?candidate:null,index={coverage},segments=[];
   let cost=route.pillars.length*p.supportCost;
   if(p.supportHeightCost)for(const pillar of route.pillars)cost+=pillar.y*p.supportHeightCost;
   for(let i=1;i<points.length;i++){
    const a=points[i-1],end=points[i],id=sectionId(a,end),supports=end.id?[end]:[];
    const handles=route.sectionHandles?.[id];
    const previous=prior?.byId.get(id);
    if(previous?.a===a&&previous.end===end&&previous.handles===handles){segments.push(previous);cost+=previous.cost;continue}
    const startPose=handles?.start===undefined?a:{...a,handle:handles.start};
    const endPose=handles?.end===undefined?end:{...end,handle:handles.end};
    let section;
    try{section=freeze(Profiles.pillarSection(p,id,startPose,endPose,{supports}));}
    catch(error){
     if(error instanceof RangeError)error.trackDiagnostic={code:'section-limits',reason:error.message,...location(a,end)};
     throw error;
    }
    let sectionCost=0;
    for(let j=1;j<section.samples.length;j++){
     const left=section.samples[j-1],right=section.samples[j];
     sectionCost+=p.cost*Math.hypot(right.x-left.x,right.y-left.y,right.z-left.z);
    }
    const limits=p.constructionClearance;
    const groundLimit=section.deviation+(limits?.staticRadius??p.rail.radius)-1e-8;
    const low=section.samples.findIndex(point=>point.y<groundLimit),groundClear=low<0;
    const steps=section.samples.length-1;
    const diagnostic=!groundClear?{code:'ground',reason:'Track dips below ground; raise the pillar or adjust its pitch',
     ...location(a,end,[Math.max(0,low-1)/steps,Math.min(steps,low+1)/steps])}:
     limits&&!Core.stationJoin(startPose,endPose)?{code:'station-join',reason:'Station connection is misaligned',...location(a,end)}:null;
    const shape=limits&&!diagnostic?Core.pillarDiagnostic(startPose,endPose,limits):null;
    const issue=diagnostic??(shape?{code:'curve-limits',reason:shape.reason,...location(a,end,shape.interval)}:null);
    segments.push({section,a,end,handles,cost:sectionCost,issue:issue?.reason??'',diagnostic:issue,groundClear});
    cost+=sectionCost;
   }
   const result={build:b,ends,index,segments,byId:new Map(segments.map(record=>[record.section.id,record])),cost:Math.ceil(cost)};
   routeCache.set(route,result);
   return result;
  }
  function restore(b,raw){
   const route=normalize(b,raw);
   if(!route)return null;
   try{compile(b,route);}catch(error){
    if(error instanceof RangeError)return null;
    throw error;
   }
   return route;
  }
  function strictTiles(builds){
   const result=new Set();
   for(const b of builds){
    if(!b.coasterRoute?.pillars.length)continue;
    const {segments,index}=compile(b,b.coasterRoute);
    for(const {section} of segments)for(const cell of index.coverage(section))result.add(tileKey(cell));
   }
   return result;
  }
  const parks=new WeakMap();
  function spatial(s){
   let cache=parks.get(s);
   if(!cache){cache={index:Clearance.create(tile,coverage),routes:new Map()};parks.set(s,cache)}
   const {index,routes}=cache,active=new Set();
   for(const b of s.builds){
    if(!b.coasterRoute?.pillars.length)continue;
    active.add(b);
    const previous=routes.get(b),route=b.coasterRoute;
    const ends=sockets(b);
    if(previous?.route===route&&previous.compiled.ends===ends)continue;
    const compiled=compile(b,route),vertical=!!profile(b).constructionClearance;
    for(const id of previous?.compiled.byId.keys()??[])if(!compiled.byId.has(id))index.remove(b,id);
    for(const {section} of compiled.segments)index.set(b,section,{vertical});
    routes.set(b,{route,compiled});
   }
   for(const [b,{compiled}] of routes)if(!active.has(b)){
    for(const id of compiled.byId.keys())index.remove(b,id);
    routes.delete(b);
   }
   return index;
  }
  function eachTile(volume,visit){
   for(let z=Math.floor(volume.minZ/tile);z<Math.ceil(volume.maxZ/tile);z++)
    for(let x=Math.floor(volume.minX/tile);x<Math.ceil(volume.maxX/tile);x++)
     if(inside(x,z)&&visit(x,z))return true;
   return false;
  }
  function volumesFor(build,placement=false){
   const item=items[build.id],scenery=item.cat==='scenery';
   const volumes=fixed(build,{protectedAccess:true,headroom:2.5,paved:scenery});
   if(!volumes)return [];
   if(placement&&sceneryRandomizable(build.id)){
    const f=footprint(build.id,build.x,build.z,build.rot),padding=item.clearancePadding??0;
    const radius=Math.hypot(f.w*tile/2+padding,f.h*tile/2+padding);
    volumes.push(Clearance.box((f.x+f.w/2)*tile-radius,(f.z+f.h/2)*tile-radius,radius*2,radius*2,0,item.height*1.1+.14));
   }
   return volumes;
  }
  function footprintBlocked(build,index){
   return index.size>0&&volumesFor(build,true).some(volume=>eachTile(volume,(x,z)=>index.any(x,z,record=>
    !record.vertical||record.support||Clearance.overlaps(record,volume))));
  }
  function near(cell,point,radius){
   const dx=Math.max(cell.x*tile-point.x,0,point.x-(cell.x+1)*tile);
   const dz=Math.max(cell.z*tile-point.z,0,point.z-(cell.z+1)*tile);
   return Math.hypot(dx,dz)<=radius+1e-8;
  }
  function environment(s){
   const volumes=new Map();
   for(const other of s.builds)for(const volume of volumesFor(other)){
    eachTile(volume,(x,z)=>{
     const key=tileKey({x,z});
     if(!volumes.has(key))volumes.set(key,[]);
     volumes.get(key).push({other,volume});
     return false;
    });
   }
   return {volumes,flat:legacyTracks(s.builds),index:spatial(s)};
  }
  function validate(s,b,route,world,{restorePaid=false,affectedOnly=false}={}){
   let compiled;
   try{compiled=compile(b,route);}catch(error){
    if(error instanceof RangeError)return reject(error.message,error.trackDiagnostic?[error.trackDiagnostic]:[]);
    throw error;
   }
   if(!compiled.segments.length)return {ok:true,route,cost:0};
   const p=profile(b),tiles=new Map(),station=fixed(b)[0],vertical=!!p.constructionClearance;
   const paid=routeCache.get(b.coasterRoute);
   const completing=route.closed&&!b.coasterRoute?.closed;
   const {volumes,flat,index}=world??environment(s);
   if(affectedOnly&&world)spatial(s);
   let warning='';
   function overlapsSection(record,cell,other,otherCell){
    if(record===other)return false;
    // The later span's track can share a join with the earlier span's
    // support. Its own support remains subject to the ordinary collision test.
    if(other.end===record.a&&!cell.support&&near(cell,record.a,record.section.radius+record.section.deviation))return false;
    if(record.end===other.a&&!otherCell.support&&near(otherCell,other.a,other.section.radius+other.section.deviation))return false;
    return !vertical||Clearance.overlaps(cell,otherCell);
   }
   for(const record of compiled.segments){
    const {section,a,end}=record,joinRadius=section.radius+section.deviation;
    const unchanged=!completing&&paid?.byId.get(section.id)===record;
    if(affectedOnly&&unchanged)continue;
    const at=cell=>location(a,end,[cell.t0,cell.t1]);
    if(record.issue){
     if(!restorePaid&&!unchanged)return reject(record.issue,[record.diagnostic]);
     warning ||= record.issue;
    }
    const stationSample=section.samples.findIndex(point=>point.x>station.minX+1e-8&&point.x<station.maxX-1e-8&&
     point.z>station.minZ+1e-8&&point.z<station.maxZ-1e-8);
    if(stationSample>=0){
     const t=stationSample/(section.samples.length-1);
     return failure('station-footprint','Route the track outside the station',location(a,end,[t,t]));
    }
    for(const cell of compiled.index.coverage(section)){
     const {x,z}=cell;
     if(!inside(x,z)||!owned(s,x,z)||reserved(x,z))return failure('land','Outside owned land or inside the gate at '+x+', '+z,at(cell),{tile:{x,z}});
     const key=tileKey(cell);
     if(flat.has(key)||index.any(x,z,other=>other.owner!==b&&(!vertical||!other.vertical||Clearance.overlaps(cell,other)))){
      const issue='Track or support intersects another ride at '+x+', '+z;
      if(!unchanged||restorePaid)return failure('ride-collision',issue,at(cell),{tile:{x,z},support:cell.support});
      warning ||= issue;
     }
     for(const {other,volume} of volumes.get(key)??[]){
      const socket=!a.id?a:!end.id?end:null;
      if(other===b&&volume.minX===station.minX&&volume.maxX===station.maxX&&
       volume.minZ===station.minZ&&volume.maxZ===station.maxZ&&!cell.support&&socket&&near(cell,socket,joinRadius))continue;
      if(vertical&&!cell.support&&!Clearance.overlaps(cell,volume))continue;
      const issue='Insufficient clearance above '+items[other.id].name+' or its access at '+x+', '+z;
      if(!unchanged||restorePaid)return failure('structure-clearance',issue,at(cell),{tile:{x,z},support:cell.support});
      warning ||= issue;
     }
     const existing=tiles.get(key)??[];
     let blocker;
     if(affectedOnly)index.any(x,z,other=>{
      if(other.owner!==b)return false;
      const preserved=paid?.byId.get(other.section);
      if(!preserved||compiled.byId.get(other.section)!==preserved||!overlapsSection(record,cell,preserved,other))return false;
      blocker={record:preserved,cell:other};
      return true;
     });
     const conflicts=prior=>overlapsSection(record,cell,prior.record,prior.cell);
     blocker??=existing.find(prior=>conflicts(prior)&&(!unchanged||restorePaid||paid?.byId.get(prior.record.section.id)!==prior.record));
     if(!blocker&&unchanged&&existing.some(conflicts))warning ||= 'Track or support overlaps another section outside a compatible join';
     if(blocker){
      const issue='Track or support overlaps another section outside a compatible join';
      if(!unchanged||restorePaid||paid?.byId.get(blocker.record.section.id)!==blocker.record)
       return failure('section-collision',issue,at(cell),{tile:{x,z},support:cell.support,
        other:location(blocker.record.a,blocker.record.end,[blocker.cell.t0,blocker.cell.t1])});
      warning ||= issue;
     }
     existing.push({record,cell});
     tiles.set(key,existing);
    }
   }
   return {ok:true,route,cost:compiled.cost,warning};
  }
  function planGeometry(s,b,raw,world,options){
   if(!s.builds.includes(b)||!profile(b))return reject('Select a custom coaster station');
   let invalidPoint;
   const route=normalize(b,raw,point=>{invalidPoint=point;return null});
   if(!route){
    if(!invalidPoint?.id)return reject('Invalid coaster route');
    const outside=Number.isFinite(invalidPoint.x)&&Number.isFinite(invalidPoint.z)&&
     !inside(Math.floor(invalidPoint.x/tile),Math.floor(invalidPoint.z/tile));
    const reason=outside?'Pillar is outside the map':'Invalid coaster route';
    return pillarFailure(raw,invalidPoint,outside?'land':'pillar-limits',reason);
   }
   if(b.coasterRoute)compile(b,b.coasterRoute);
   const result=validate(s,b,route,world,options);
   const compiled=routeCache.get(route);
   const previous=b.coasterRoute?compile(b,b.coasterRoute).cost:0;
   const change=compiled?compiled.cost-previous:null;
   if(!result.ok)return {...result,route,change};
   return {...result,change,groundRepair:compiled.segments.some(record=>!record.groundClear)};
  }
  const affordability=(s,result)=>result.ok&&result.change>s.cash?{...result,ok:false,reason:'Not enough cash'}:result;
  function plan(s,b,raw,world){
   return affordability(s,planGeometry(s,b,raw,world));
  }
  function apply(s,b,result){
   Finance.change(s,'construction',-result.change);
   b.coasterRoute=result.route;
   return result;
  }
  function commit(s,b,result){
   if(!result.ok||result.route===b.coasterRoute)return result;
   history.set(b,{park:s,previous:b.coasterRoute??empty,current:result.route});
   return apply(s,b,result);
  }
  const edit=(s,b,raw)=>commit(s,b,plan(s,b,raw));
  function undo(s,b){
   const entry=history.get(b);
   if(entry?.park!==s||entry.current!==b.coasterRoute)return reject('No coaster edit to undo');
   const result=affordability(s,planGeometry(s,b,entry.previous,undefined,{restorePaid:true}));
   if(!result.ok)return result;
   history.delete(b);
   return apply(s,b,result);
  }
  function geometry(b,route=b.coasterRoute){
   return route?.pillars.length?compile(b,route).segments:[];
  }
  function preview(s,b,raw,world,{geometryOnly=false,affectedOnly=false}={}){
   const geometry=planGeometry(s,b,raw,world,{affectedOnly});
   const result=geometryOnly?geometry:affordability(s,geometry);
   const current=routeCache.get(b.coasterRoute);
   const compiled=routeCache.get(result.route);
   const changed=compiled?.segments.filter(record=>current?.byId.get(record.section.id)!==record)??[];
   return {...result,sections:changed.map(record=>record.section),
    tiles:changed.flatMap(record=>compiled.index.coverage(record.section))};
  }
  function readiness(s,b,world){
   const route=b.coasterRoute;
   if(!route?.pillars.length)return {closed:false,valid:false,operational:false,reason:'Build the circuit'};
   const result=validate(s,b,route,world,{restorePaid:true});
   const warning=result.warning||result.reason;
   return {closed:route.closed,valid:result.ok&&!warning,operational:false,
    warning,diagnostics:result.diagnostics??[],reason:warning||(route.closed?'Production train clearance has not been certified':'Complete the circuit')};
  }
  // Selection is bound to an immutable paid revision. Coordinates and handle
  // lengths use world units; angles use radians. A null handle resets that
  // endpoint to its legacy pillar handle (or the original automatic length).
  function select(b,kind,id){
   const route=b?.coasterRoute;
   if(!route)return null;
   if(kind==='pillar'){
    const pillar=route.pillars.find(point=>point.id===id);
    return pillar?freeze({build:b,route,kind,id,pillar}):null;
   }
   if(kind!=='section')return null;
   const record=compile(b,route).byId.get(id);
   if(!record)return null;
   const auto=Math.hypot(record.end.x-record.a.x,record.end.y-record.a.y,record.end.z-record.a.z)/3;
   return freeze({build:b,route,kind,id,handles:freeze({
    start:record.handles?.start??record.a.handle??auto,end:record.handles?.end??record.end.handle??auto
   })});
  }
  function proposal(b,target,patch){
   if(!target||target.build!==b||target.route!==b.coasterRoute||!patch||typeof patch!=='object')return null;
   const {route,kind,id}=target;
   if(kind==='pillar'){
    const old=route.pillars.find(point=>point.id===id);
    if(!old)return null;
    const next={...old};
    for(const key of ['x','y','z','yaw','pitch','bank'])if(Object.hasOwn(patch,key)){
     if(!Number.isFinite(patch[key]))return {invalidPillar:old};
     next[key]=patch[key];
    }
    return {...route,pillars:route.pillars.map(point=>point===old?next:point)};
   }
   if(kind!=='section'||!compile(b,route).byId.has(id))return null;
   const handles={...route.sectionHandles?.[id]};
   for(const key of ['start','end'])if(Object.hasOwn(patch,key)){
    if(patch[key]===null)delete handles[key];
    else handles[key]=patch[key];
   }
   return {...route,sectionHandles:{...route.sectionHandles,[id]:handles}};
  }
  // Runtime callers supply the configured train certificate and guard occupancy
  // before calling. Preview may reuse a world snapshot; commit always reads live.
  function previewAdjustment(s,b,target,patch,certify,world){
   const raw=proposal(b,target,patch);
   if(!raw)return reject('Select a pillar or section on the current track');
   if(raw.invalidPillar)return pillarFailure(target.route,raw.invalidPillar,'pillar-limits','Pillar adjustment must be a finite number');
   if(target.kind==='section'&&['start','end'].some(key=>Object.hasOwn(patch,key)&&patch[key]!==null&&
    (!Number.isFinite(patch[key])||patch[key]<=0||patch[key]>profile(b).span.max))){
    const {a,end}=compile(b,target.route).byId.get(target.id);
    return failure('section-limits','Pillar handle outside span limits',location(a,end));
   }
   const result=preview(s,b,raw,world,{affectedOnly:true});
   if(!result.ok||!result.sections.length)return result;
   const diagnostic=certify(b,result.route);
   if(!diagnostic)return result;
   const diagnostics=diagnostic.sectionId!==undefined?[diagnostic]:result.sections.map(section=>{
    const {a,end}=routeCache.get(result.route).byId.get(section.id);
    return {...diagnostic,...location(a,end)};
   });
   return {...result,...reject(diagnostic.reason,diagnostics)};
  }
  const adjust=(s,b,target,patch,certify)=>commit(s,b,previewAdjustment(s,b,target,patch,certify));
  const canUndo=(s,b)=>history.get(b)?.park===s&&history.get(b)?.current===b.coasterRoute;
  return {empty,profile,stationLane:b=>items[b.id]?.coasterStation?.runningLane,sockets,restore,strictTiles,spatial,footprintBlocked,validate,plan,edit,undo,canUndo,environment,geometry,preview,readiness,select,previewAdjustment,adjust};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCoasterConstruction;
