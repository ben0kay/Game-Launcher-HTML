'use strict';

const ParkTrackProfiles=(()=>{
 const freeze=Object.freeze;
 const stationDesign=freeze({id:'custom_coaster_station',w:8,h:5,height:5.3,
  ports:freeze([freeze({role:'entrance',x:1,z:5,dx:0,dz:1,apron:2}),freeze({role:'exit',x:6,z:5,dx:0,dz:1,apron:2})]),
  runningLane:freeze({halfWidth:1.12,left:3.7,right:6.3,floor:.31,ceiling:3.38,roof:5.3}),
  track:freeze({gauge:.86,railRadius:.105,railY:1.05,centerZ:-1.3,
   anchors:freeze({entry:freeze({socket:'steel_standard',x:-8,y:1.05,z:-1.3,yaw:Math.PI/2,pitch:0}),exit:freeze({socket:'steel_standard',x:8,y:1.05,z:-1.3,yaw:Math.PI/2,pitch:0})})})});
 const finitePositive=n=>Number.isFinite(n)&&n>0;
 function validatePillarMetadata(source){
  const {limits,rail,train,support,slots,anchors,span,placementRadius,envelope}=source;
  if(!limits||!['height','pitch','yaw','bank'].every(key=>{
   const v=limits[key];return v&&Number.isFinite(v.min)&&Number.isFinite(v.max)&&v.min<=v.max&&finitePositive(v.step);
  })||limits.height.min<0||limits.pitch.min<=-Math.PI/2||limits.pitch.max>=Math.PI/2||
   limits.bank.min<=-Math.PI/2||limits.bank.max>=Math.PI/2||
   !Number.isSafeInteger(limits.maxPillars)||limits.maxPillars<3||limits.maxPillars>512||
   !rail||!finitePositive(rail.gauge)||!finitePositive(rail.radius)||rail.gauge/2+rail.radius>placementRadius||
   !support||!finitePositive(support.columnRadius)||support.columnRadius*2>Math.min(support.width,support.depth)||
   !train||!Number.isSafeInteger(train.cars)||train.cars<1||train.cars>8||
   !finitePositive(train.carSpacing)||!finitePositive(train.halfWidth)||!finitePositive(train.halfLength)||
   !finitePositive(train.above)||!finitePositive(train.below)||
   !slots?.length||slots.some(slot=>!Number.isInteger(slot.car)||slot.car<0||slot.car>=train.cars||
      Math.abs(slot.forward)>train.halfLength||Math.abs(slot.lateral)>train.halfWidth||slot.y<0||slot.y>train.above)||
   !Number.isFinite(source.supportCost)||source.supportCost<0||
   !['entry','exit'].every(role=>validPose({limits},anchors[role]))||
   Math.min(envelope.radius,envelope.below,envelope.above)<Math.hypot(train.halfWidth,train.halfLength,Math.max(train.above,train.below)))
   throw new Error('Invalid detailed pillar profile: '+source.id);
 }
 function validPose(profile,p){
  if(!p||![p.x,p.y,p.z,p.yaw,p.pitch,p.bank??0].every(Number.isFinite))return false;
  const {limits}=profile;
  if(!limits)return true;
  return [['height',p.y],['yaw',p.yaw],['pitch',p.pitch],['bank',p.bank??0]].every(([key,v])=>v>=limits[key].min&&v<=limits[key].max);
 }
 function freezeLimits(limits){
  return freeze({...limits,...Object.fromEntries(['height','pitch','yaw','bank'].map(k=>[k,freeze({...limits[k]})]))});
 }
 function create(definitions){
  const profiles=new Map();
  for(const source of definitions){
   const {id,mode,sockets,envelope,placementRadius,span,cost,support,slots,editor,anchors}=source;
   if(typeof id!=='string'||!/^[a-z][a-z0-9_]*$/.test(id)||profiles.has(id)||
    !['flat-channel','pillar'].includes(mode)||!Array.isArray(sockets)||!sockets.length||
    sockets.some(socket=>typeof socket!=='string'||!socket)||new Set(sockets).size!==sockets.length||
    !envelope||!['radius','below','above'].every(key=>Number.isFinite(envelope[key])&&envelope[key]>=0)||!finitePositive(envelope.radius)||
    !span||!finitePositive(span.min)||!finitePositive(span.max)||span.min>span.max||
    !Number.isFinite(cost)||cost<0||!finitePositive(placementRadius)||placementRadius>envelope.radius||
    support!=null&&(!finitePositive(support.width)||!finitePositive(support.depth))||
    slots!==undefined&&(!Array.isArray(slots)||slots.some(slot=>!slot||![slot.forward,slot.lateral,slot.y].every(Number.isFinite)))||
    mode==='pillar'&&(!anchors||!['entry','exit'].every(role=>{
     const p=anchors[role];
     return p&&sockets.includes(p.socket)&&[p.x,p.y,p.z,p.yaw,p.pitch].every(Number.isFinite);
    }))||
    !Array.isArray(editor)||editor.some(parameter=>!['position','height','pitch','yaw','bank','autoHeading','autoGrade','reset'].includes(parameter)))
    throw new Error('Invalid track profile: '+id);
   // Legacy minimal profiles remain accepted. Detailed draft profiles opt into
   // the shared validated editor/rail/train contract.
   if(source.limits!==undefined||source.rail!==undefined||source.train!==undefined)validatePillarMetadata(source);
   if(source.visual!==undefined&&(!source.visual||typeof source.visual!=='object'||!['rail','spine','tie','column','collar','foot'].every(key=>/^#[0-9a-fA-F]{6}$/.test(source.visual[key]))))throw new Error('Invalid track visual palette: '+id);
   if(source.visual?.assemblyLength!==undefined&&(!Number.isFinite(source.visual.assemblyLength)||source.visual.assemblyLength<0))throw new Error('Invalid track assembly length: '+id);
   const c=source.constructionClearance;
   if(c!==undefined&&(!c||mode!=='pillar'||!source.train||
    !['staticRadius','margin','minRadius','maxGrade','maxBankRate'].every(key=>finitePositive(c[key]))||
    c.staticRadius<Math.max(.385,Math.hypot(source.rail.gauge/2+.04,.085)+.072,source.rail.gauge/2+source.rail.radius)||
    c.staticRadius>Math.min(envelope.radius,envelope.below,envelope.above)))
    throw new Error('Invalid track construction clearance: '+id);
   if(source.supportHeightCost!==undefined&&(!Number.isFinite(source.supportHeightCost)||source.supportHeightCost<0))
    throw new Error('Invalid height-related support cost: '+id);
   const motion=source.trainMotion;
   if(motion!==undefined&&(!motion||mode!=='pillar'||!source.train||!['uphill','downhill','flat','min','departure','arrival','stationSpeed'].every(k=>finitePositive(motion[k]))||!Number.isFinite(motion.upGrade)||!Number.isFinite(motion.downGrade)||motion.upGrade<=motion.downGrade||motion.min>Math.min(motion.uphill,motion.downhill,motion.flat,motion.stationSpeed)))throw new Error('Invalid train motion profile: '+id);
   if(motion&&(motion.momentum!==undefined&&typeof motion.momentum!=='boolean'||motion.momentum===true&&
    (!['acceleration','deceleration','stationBrake','uphillAngle','downhillAngle'].every(k=>finitePositive(motion[k]))||
     motion.uphillAngle>90||motion.downhillAngle>90||motion.uphill>motion.flat||motion.downhill<motion.flat)))
    throw new Error('Invalid slope momentum profile: '+id);
   const trainClearance=source.trainClearance;
   if(trainClearance!==undefined&&(!c||!source.trainMotion||
    !['halfWidth','halfLength','below','above','supportGap'].every(key=>finitePositive(trainClearance[key]))||
    (['checkStation','checkAdjacentCars','checkSupports'].some(key=>trainClearance[key]!==undefined&&typeof trainClearance[key]!=='boolean'))||
    (trainClearance.adjacentOverlap!==undefined&&(!Number.isFinite(trainClearance.adjacentOverlap)||trainClearance.adjacentOverlap<0||trainClearance.adjacentOverlap>.35))||
    trainClearance.halfWidth>source.train.halfWidth||trainClearance.halfLength>source.train.halfLength||
    trainClearance.below>source.train.below||trainClearance.above>source.train.above||
    Math.hypot(trainClearance.halfWidth,trainClearance.halfLength,trainClearance.above)>Math.min(envelope.radius,envelope.above,envelope.below)))
    throw new Error('Invalid train clearance contract: '+id);
   profiles.set(id,Object.freeze({...source,...(motion?{trainMotion:freeze({...motion})}:{}),...(trainClearance?{trainClearance:freeze({...trainClearance})}:{}),...(c?{constructionClearance:freeze({...c})}:{}),...(source.visual?{visual:freeze({...source.visual})}:{}),...(source.limits?{limits:freezeLimits(source.limits),rail:freeze({...source.rail}),train:freeze({...source.train})}:{}),sockets:Object.freeze([...sockets]),envelope:Object.freeze({...envelope}),
    span:Object.freeze({...span}),anchors:anchors?Object.freeze({entry:Object.freeze({...anchors.entry}),exit:Object.freeze({...anchors.exit})}):null,support:support?Object.freeze({...support}):null,
    slots:slots?Object.freeze(slots.map(slot=>Object.freeze({...slot}))):null,editor:Object.freeze([...editor])}));
  }
  return Object.freeze({get:id=>profiles.get(id),list:Object.freeze([...profiles.values()])});
 }

 // Placement radius is the historic channel rule. The larger envelope encloses
 // the authored cross-section and measured carrier/passenger sweep.
 const builtins=create([{id:'splash_channel',mode:'flat-channel',sockets:['channel'],span:{min:2,max:32},
  cost:0,editor:['position'],placementRadius:.79,envelope:{radius:2,below:2,above:2.34}}]);
 // Construction profiles are registered without enabling ride operation.
 const degrees=n=>n*Math.PI/180;
 const draftSlots=Array.from({length:12},(_,i)=>({car:Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.63,accessible:false}));
 const drafts=create([{id:'custom_steel_coaster',mode:'pillar',sockets:['steel_standard'],
  anchors:stationDesign.track.anchors,editor:['position','height','pitch','yaw','bank','autoHeading','autoGrade','reset'],
  rail:{gauge:stationDesign.track.gauge,radius:stationDesign.track.railRadius},
  visual:{rail:'#a5da37',spine:'#29373f',tie:'#8ab23d',column:'#34434d',collar:'#818f96',foot:'#a2a8a1',assemblyLength:2.4},
  span:{min:3,max:26},placementRadius:.65,
  support:{width:1.2,depth:1.2,columnRadius:.20},cost:110,supportCost:65,
  limits:{height:{min:1,max:36,step:.5},pitch:{min:degrees(-80),max:degrees(80),step:degrees(5)},
   yaw:{min:-Math.PI,max:Math.PI,step:degrees(5)},bank:{min:degrees(-65),max:degrees(65),step:degrees(5)},maxPillars:128},
  train:{cars:3,carSpacing:2.65,halfWidth:.9,halfLength:1.15,above:2.1,below:.3},slots:draftSlots,
  trainMotion:{uphill:2.3,downhill:22,flat:5.6,min:.85,upGrade:.18,downGrade:-.15,departure:4,arrival:5,stationSpeed:1.8,
   momentum:true,uphillAngle:60,downhillAngle:80,acceleration:9,deceleration:3,stationBrake:12},
  // Provisional enclosing sphere for arbitrary pose orientations, including
  // passenger allowance. Station-lane and production carrier art still require
  // independent certification; this is not a clearance approval.
  // Construction-only clearance uses a conservative carrier reservation.
  // Static rail/spine/tie bound covers every orientation and detail level.
  // Temporary owner-approved playtest: station, adjacent-car and train-to-support checks do not block this profile.
   trainClearance:{halfWidth:.84,halfLength:1.13,below:.19,above:2.02,supportGap:.32,adjacentOverlap:.35,checkStation:false,checkAdjacentCars:false,checkSupports:false},
  constructionClearance:{staticRadius:.60,margin:.15,minRadius:.5,maxGrade:Math.tan(degrees(80)),maxBankRate:degrees(30)},
  envelope:{radius:2.7,below:2.7,above:2.7}}]);
 function straightLoadingLane({entry,exit},profile,item){
  const dx=exit.x-entry.x,dz=exit.z-entry.z,heading=Math.atan2(dx,dz);
  const level=p=>p.pitch===0&&(p.bank??0)===0&&Math.cos(p.yaw-heading)>1-1e-8;
  const halfWidth=Math.max(profile.train.halfWidth,profile.rail.gauge/2+profile.rail.radius);
  return level(entry)&&level(exit)&&(dx===0?Math.abs(entry.x)+halfWidth<=item.w:dz===0&&Math.abs(entry.z)+halfWidth<=item.h);
 }
 function validRunningLane(lane){
  return !!lane&&['halfWidth','left','right','floor','ceiling','roof'].every(key=>Number.isFinite(lane[key])&&lane[key]>0)&&
   lane.left>=lane.halfWidth&&lane.right>=lane.halfWidth&&lane.ceiling>lane.floor&&lane.roof>=lane.ceiling;
 }
 function resolveStation(item,profile){
  const design=item.coasterStation,track=design?.track;
  if(!design||design.id!==item.id||item.cat!=='rides'||item.track||(!item.ride||item.ride.operational!==false&&(!profile?.trainClearance||item.ride.motion!=='pillar-coaster'||!validRunningLane(design.runningLane)))||
   !profile?.limits||profile.mode!=='pillar'||!track||
   item.w!==design.w||item.h!==design.h||item.height!==design.height||
   !Array.isArray(design.ports)||!Array.isArray(item.ports)||design.ports.length!==item.ports.length||
   !design.ports.every((port,i)=>port&&['role','x','z','dx','dz','apron'].every(key=>port[key]===item.ports[i]?.[key]))||
   track.gauge!==profile.rail.gauge||track.railRadius!==profile.rail.radius||
   !['entry','exit'].every(role=>{
    const anchor=track.anchors?.[role],expected=profile.anchors[role];
    const outward=role==='exit'?1:-1;
    const dx=Math.sin(anchor?.yaw)*outward,dz=Math.cos(anchor?.yaw)*outward;
    return validPose(profile,anchor)&&anchor.socket===expected.socket&&
     anchor.y===track.railY&&anchor.y+profile.train.above<=item.height&&anchor.y>=profile.train.below&&
     (Math.abs(anchor.x)===item.w&&anchor.x*dx>0.999||Math.abs(anchor.z)===item.h&&anchor.z*dz>0.999)&&
     Math.abs(anchor.x)<=item.w&&Math.abs(anchor.z)<=item.h&&
     (Math.abs(anchor.x)===item.w||Math.abs(anchor.z)===item.h);
   })||!straightLoadingLane(track.anchors,profile,item)||
   Math.hypot(track.anchors.entry.x-track.anchors.exit.x,track.anchors.entry.z-track.anchors.exit.z)<
    (profile.train.cars-1)*profile.train.carSpacing+2*profile.train.halfLength)
   throw new Error('Invalid construction-only coaster station: '+item.id);
  return freeze({...design,...(design.runningLane?{runningLane:freeze({...design.runningLane})}:{}),ports:freeze(design.ports.map(port=>freeze({...port}))),
   track:freeze({...track,anchors:freeze({entry:freeze({...track.anchors.entry}),exit:freeze({...track.anchors.exit})})})});
 }
 function compatible(a,b){return a.profile.sockets.includes(a.socket)&&b.profile.sockets.includes(b.socket)&&
  a.socket===b.socket&&[a.x,a.y,a.z].every(Number.isFinite)&&a.x===b.x&&a.y===b.y&&a.z===b.z;}
 // Refine the broad spherical fallback using the actual train pose basis.
 // Keep the original envelope on section for compatible-join handling.
 function precisionEnvelope(profile,geometry,start,end,Core){
  if(!profile.constructionClearance||!profile.trainClearance)return null;
  const body=profile.trainClearance,margin=profile.constructionClearance.margin,staticRadius=profile.constructionClearance.staticRadius;
  const samples=geometry.samples,tangent=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
  const frames=samples.map((p,i)=>Core.sampleFrame({...p,...(i===0?{tangentHint:tangent(start)}:i===samples.length-1?{tangentHint:tangent(end)}:{})},samples[Math.max(0,i-1)],samples[Math.min(samples.length-1,i+1)]));
  if(frames.some(f=>[f.tangent,f.side,f.up].some(v=>!v.every(Number.isFinite)||Math.abs(Math.hypot(...v)-1)>1e-7)))return null;
  const flat=frames.every(f=>Math.abs(f.y-start.y)<1e-8&&Math.abs(f.tangent[1])<1e-8&&Math.abs(f.side[1])<1e-8&&f.up[1]>1-1e-8);
  const first=frames[0].tangent;
  // A straight, level span has an exact transverse half-width. Keep the
  // longitudinal car overhang separately, including at either endpoint.
  if(flat&&frames.every(f=>Math.hypot(...f.tangent.map((v,i)=>v-first[i]))<1e-8&&Math.abs((f.x-start.x)*first[2]-(f.z-start.z)*first[0])<1e-8)){
   const radius=Math.max(staticRadius,body.halfWidth)+margin+1e-6,axial=body.halfLength;
   if(radius+axial<=profile.envelope.radius+margin)
    return freeze({radius,axial,deviation:1e-6,below:Math.min(profile.envelope.below,Math.max(staticRadius,body.below))+margin+1e-6,above:Math.min(profile.envelope.above,Math.max(staticRadius,body.above))+margin+1e-6});
  }
  const extents=frames.map(f=>{
   let radius=staticRadius,below=staticRadius,above=staticRadius;
   for(const w of [-body.halfWidth,body.halfWidth])for(const l of [-body.halfLength,body.halfLength])for(const h of [-body.below,body.above]){
    const v=f.side.map((n,i)=>n*w+f.tangent[i]*l+f.up[i]*h);
    radius=Math.max(radius,Math.hypot(v[0],v[2]));below=Math.max(below,-v[1]);above=Math.max(above,v[1]);
   }
   return {radius,below,above};
  });
  const result={radius:staticRadius,below:staticRadius,above:staticRadius};
  for(let i=1;i<frames.length;i++){
   // Every interpolated pose is within half the interval's orientation
   // variation of one endpoint; the raster separately encloses position.
   const variation=Core.frameSweepBound(frames[i-1],frames[i],body);
   if(!Number.isFinite(variation))return null;
   const pad=flat?0:variation/2;
   for(const key of ['radius','below','above'])result[key]=Math.max(result[key],extents[i-1][key]+pad,extents[i][key]+pad);
  }
  for(const key of ['radius','below','above'])result[key]=Math.min(profile.envelope[key],result[key]+1e-6)+margin;
  return freeze(result);
 }
 function section(profile,id,geometry,supports=[]){
  const margin=profile.constructionClearance?.margin??0;
  const {radius,below,above}=profile.envelope;
  return {radius:radius+margin,below:below+margin,above:above+margin,id,samples:geometry.samples,deviation:geometry.deviation??0,supports};
 }
 function pillarSection(profile,id,start,end,{steps=24,supports=[]}={}){
  if(profile.mode!=='pillar')throw new Error('Expected a pillar track profile');
  if(!validPose(profile,start)||!validPose(profile,end))throw new RangeError('Pillar pose outside profile limits');
  const span=Math.hypot(end.x-start.x,end.y-start.y,end.z-start.z);
  if(!Number.isFinite(span)||span<profile.span.min||span>profile.span.max)
   throw new RangeError('Pillar span is outside track profile limits');
  if(profile.limits){
   for(const point of [start,end])if(point.handle!==undefined&&(!finitePositive(point.handle)||point.handle>span))throw new RangeError('Pillar handle outside span limits');
   if(!Number.isSafeInteger(steps)||steps<1||steps>256)throw new RangeError('Pillar sample count outside profile limits');
  }
  const Core=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('./track-core.js');
  const geometry=Core.pillarClearance(start,end,steps);
  const bases=supports.map(({x,y,z,ground=0})=>{
   if(!profile.support||![x,y,z,ground].every(Number.isFinite)||y<ground)throw new Error('Invalid pillar base');
   const {width,depth}=profile.support;
   return {minX:x-width/2,maxX:x+width/2,minZ:z-depth/2,maxZ:z+depth/2,minY:ground,maxY:y};
  });
  const result=section(profile,id,geometry,bases),precision=precisionEnvelope(profile,geometry,start,end,Core);
  return precision?{...result,precision}:result;
 }
 return {create,builtins,drafts,stationDesign,resolveStation,validPose,compatible,section,pillarSection};
})();
if(typeof module!=='undefined')module.exports=ParkTrackProfiles;
