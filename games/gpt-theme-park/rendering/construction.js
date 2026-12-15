'use strict';
const ParkConstructionRenderer=(()=>{
 function create(geo,ParkModel,{object,upload,replace,releaseMesh,progress}){
 const {box,rod,vertexCount}=geo;
 const constructionMeshes=new Map(),hoardingMeshes=new Map(),scaffoldHeights=new WeakMap();
 const HOARD_HEIGHT=2.65,HOARD_CLEAR=3.2;
 const CELEBRATION_LIMIT=3,CONFETTI_DURATION=6.1;
 const celebrations=new Map();
 const confettiColors=['#ffce45','#ff557e','#59e5ef','#a88cff','#70ef94','#fff5cc'];
 const isRide=b=>{const item=ParkModel.items[b.id];return item?.cat==='rides'||item?.catalogueCategory==='rides'};
 let barrierKey='',barrierRevision=-1,barrierCandidates=[],barrierMesh;
 // Shared low-poly cloud; no particle objects, recurring uploads or simulation state.
 const SMOKE_SITES=6,SMOKE_PUFFS=5,SMOKE_LIFE=6;
 const SMOKE_STYLE=Object.freeze({breakdown:{opacity:.58,scale:1},major_breakdown:{opacity:.73,scale:1.12},critical_breakdown:{opacity:.87,scale:1.26}});
 let smokeSites=[],smokeMesh=null,smokeVisible=false,smokeKey='';
 const smokePose={x:0,y:0,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]};
 function clearSmoke(){if(smokeMesh)releaseMesh(smokeMesh);smokeMesh=null;smokeSites=[];smokeKey='';smokeVisible=false;}
 function smokeAnimating(){return smokeVisible;}
 function smokeSource(b){
  const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),tile=ParkModel.TILE??2;
  return {style:SMOKE_STYLE[b.breakdownIncident?.severity]??SMOKE_STYLE.breakdown,x:(f.x+f.w/2)*tile,z:(f.z+f.h/2)*tile,y:Math.max(3.0,(ParkModel.items[b.id].height??5)*.72),phase:((Math.imul(b.x+1,73856093)^Math.imul(b.z+1,19349663))>>>0)/4294967296};
 }
 function drawSmoke(draw,minutes,animate,visible=null,mainView=true){
  if(mainView)smokeVisible=false;
  let sites=0;
  for(const s of smokeSites){
   if(visible&&!visible(s.x+1.8,s.y+3.5,s.z,6.7))continue;
   if(sites++>=SMOKE_SITES)break;
   if(mainView)smokeVisible=true;
   smokeMesh??=upload(()=>{
    geo.sphere(0,0,0,.58,.50,.55,'#303238',8,4,true);
    geo.sphere(-.34,.14,.04,.38,.38,.39,'#3a3c41',6,4,true);
    geo.sphere(.29,.18,-.13,.42,.42,.40,'#25272c',6,4,true);
   });
   const phase=animate?(((minutes/SMOKE_LIFE+s.phase)*SMOKE_PUFFS%1+1)%1)/SMOKE_PUFFS:.10;
   for(let i=SMOKE_PUFFS-1;i>=0;i--){
    const t=phase+i/SMOKE_PUFFS,opacity=s.style.opacity*Math.min(1,t/.10)*Math.pow(1-t,1.35);
    if(opacity<.018)continue;
    const scale=(.62+1.65*t)*s.style.scale,p=smokePose;
    p.x=s.x+3.6*t*t;p.y=s.y+6.8*t;p.z=s.z+.22*Math.sin(t*9+s.phase*6.28);
    p.side[0]=scale;p.up[1]=scale;p.forward[2]=scale;
    draw(smokeMesh,p,opacity);
   }
  }
 }
 function maintenanceBarrier(x,z,length,vertical=false){
  const piece=(offset,y,w,h,depth,color)=>{
   box(x+(vertical?0:offset),y,z+(vertical?offset:0),vertical?depth:w,h,vertical?w:depth,color);
  };
  for(const side of [-1,1]){
   piece(side*(length/2-.09),.03,.20,.12,.45,'#343d46');
   piece(side*(length/2-.09),.11,.11,.73,.12,'#cc7c33');
  }
  piece(0,.42,length,.27,.14,'#ec923b');
  const stripes=Math.max(2,Math.round(length/.42));
  for(let n=0;n<stripes;n+=2)piece((n+.5)*length/stripes-length/2,.43,length/stripes,.25,.152,'#fff2d7');
 }
 // One panel per perimeter tile, with all corners joined and no public tiles occupied.
 function hoardingPanels(b){
  const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),inset=.12;
  const x0=f.x*2+inset,x1=(f.x+f.w)*2-inset,z0=f.z*2+inset,z1=(f.z+f.h)*2-inset;
  const panels=[];
  for(const z of [z0,z1])for(let i=0;i<f.w;i++)panels.push({x:x0+(i+.5)*(x1-x0)/f.w,z,length:(x1-x0)/f.w,vertical:false});
  for(const x of [x0,x1])for(let i=0;i<f.h;i++)panels.push({x,z:z0+(i+.5)*(z1-z0)/f.h,length:(z1-z0)/f.h,vertical:true});
  // Deterministic shuffled pairs with tiny offsets; no per-frame random work.
  let seed=((b.x+1)*73856093^(b.z+1)*19349663^(b.rot+1)*83492791)>>>0;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const groups=Array.from({length:Math.ceil(panels.length/2)},(_,i)=>i);
  for(let i=groups.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[groups[i],groups[j]]=[groups[j],groups[i]]}
  return panels.map((panel,i)=>({...panel,delay:groups[Math.floor(i/2)]/Math.max(1,groups.length-1)*2.24+rnd()*.18}));
 }
 function hoarding(b,stagger=false){
  const delays=[];
  for(const [i,p] of hoardingPanels(b).entries()){
   const start=vertexCount();
   const piece=(offset,y,w,h,depth,color)=>box(p.x+(p.vertical?0:offset),y,p.z+(p.vertical?offset:0),p.vertical?depth:w,h,p.vertical?w:depth,color);
   // Solid industrial blue-grey panels with cream caps and a visible amber safety stripe.
   piece(0,.025,p.length,HOARD_HEIGHT,.16,i%3===0?'#647b89':'#778d99');
   piece(0,2.50,p.length,.16,.19,'#d7d5c8');
   piece(0,1.94,p.length,.19,.18,'#dca45c');
   piece(0,.06,p.length,.18,.19,'#3b4c58');
   piece(-p.length/2+.055,.025,.11,HOARD_HEIGHT,.22,'#4e6473');
   if(stagger)for(let v=start;v<vertexCount();v++)delays.push(p.delay);
  }
  return stagger?delays:undefined;
 }
 // Central fountain with an independent lifetime, cached mesh and isolated cosmetic RNG.
 function startCelebration(b,minutes){
  if(celebrations.size>=CELEBRATION_LIMIT||celebrations.has(b))return;
  const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),tile=ParkModel.TILE??2;
  const x=(f.x+f.w/2)*tile,z=(f.z+f.h/2)*tile;
  const height=ParkModel.items[b.id]?.height??Math.max(f.w,f.h)*tile*.48;
  const origin=Math.max(2.6,Math.min(23,height*.72));
  let seed=(Math.imul(b.x+1,73856093)^Math.imul(b.z+1,19349663)^Math.imul(Math.floor(minutes*100)+1,83492791))>>>0;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const bursts=[];
  const spray=upload(()=>{
   for(let i=0;i<11;i++){
    const angle=rnd()*Math.PI*2,r=.16+rnd()*.8;
    box(Math.cos(angle)*r,(rnd()-.5)*.82,Math.sin(angle)*r,.24+rnd()*.18,.11+rnd()*.18,.13+rnd()*.10,confettiColors[i%confettiColors.length]);
   }
  });
  for(let i=0;i<12;i++){
   const angle=(i+rnd())*Math.PI*2/12;
   bursts.push({angle,delay:i===0?0:rnd()*1.45,life:3.6+rnd()*1.05,
    reach:3.6+rnd()*6.4+Math.min(f.w,f.h)*.23,peak:7+rnd()*7,
    spin:(rnd()-.5)*7,scale:.80+rnd()*.65,drift:(rnd()-.5)*2});
  }
  celebrations.set(b,{mesh:spray,bursts,x,z,origin,start:minutes,age:0});
 }
 function clearCelebration(b){
  const site=celebrations.get(b);
  if(site){releaseMesh(site.mesh);celebrations.delete(b)}
 }
 function clearCelebrations(){for(const b of celebrations.keys())clearCelebration(b)}
 function celebrationAnimating(){return celebrations.size>0}
 function drawCelebration(mesh,site){
  for(const burst of site.bursts){
   const t=(site.age-burst.delay)/burst.life;
   if(t<0||t>=1)continue;
   const spread=(1-Math.exp(-2.5*t))/(1-Math.exp(-2.5));
   const dist=burst.reach*spread,a=burst.angle;
   const x=site.x+Math.cos(a)*dist+Math.sin(a)*burst.drift*t*t;
   const z=site.z+Math.sin(a)*dist-Math.cos(a)*burst.drift*t*t;
   const y=site.origin+4*burst.peak*t*(1-t)-site.origin*t*.68;
   const fade=Math.min(1,(1-t)*5),scale=burst.scale*(.48+1.35*spread)*fade;
   const spin=burst.spin*t,c=Math.cos(spin)*scale,q=Math.sin(spin)*scale;
   mesh(site.mesh,0,-1,0,[0,0],0,{x,y,z,side:[c,0,q],up:[0,scale,0],forward:[-q,0,c]});
  }
 }
 function hoardingAnimating(){for(const site of hoardingMeshes.values())if(site.wallTime!==site.target)return true;return false}
 function closedBuildingBarriers(b,r,broken=false){
  // Entrance safety barricade remains separate from the animated perimeter.
  const start=r?.lane?.pts[0],tile=ParkModel.TILE??2;
  let x,z,length,dx,dz;
  if(start&&r.entryKey>=0){
   const entry=ParkModel.tilePosition(r.entryKey),ex=(entry.x+.5)*tile-start.x,ez=(entry.z+.5)*tile-start.z;
   x=start.x;z=start.z;length=1.85;
   const vertical=Math.abs(ex)>Math.abs(ez);
   dx=vertical?(Math.sign(ex)||1):0;dz=vertical?0:(Math.sign(ez)||1);
  }else{
   const p=ParkModel.buildingPorts(b).find(port=>port.role==='entrance');
   if(!p)return;
   x=(p.x+.5)*tile;z=(p.z+.5)*tile;length=1.75;
   dx=p.dx||0;dz=p.dz||(!dx?1:0);
  }
  maintenanceBarrier(x,z,length,!!dx);
  if(!broken)return;
  const Props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../assets/models/library/props.js');
  const Railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('../assets/models/library/railings.js');
  const Signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../assets/models/library/signage.js');
  geo.appendPose(()=>{
   for(const side of [-1,1])box(side*(length/2-.09),.80,0,.11,.43,.12,'#cc7c33');
   Railings.warningTapeCross(geo,length);
   box(0,.72,.015,.075,.60,.075,'#343d46');
   Signage.doNotCross(geo,0,1.12,.10);
   Props.trafficCone(geo,length*.29,.045,.38);
  },{x,y:0,z,side:[dz,0,-dx],up:[0,1,0],forward:[dx,0,dz]});
 }
 function clearStages(){
  for(const parts of constructionMeshes.values())for(const mesh of Object.values(parts))releaseMesh(mesh);
  constructionMeshes.clear();
 }
 function prune(builds){
 for(const [b,parts] of constructionMeshes)if(!ParkModel.constructing(b)||!builds.includes(b)){
  for(const m of Object.values(parts))releaseMesh(m);
  constructionMeshes.delete(b);
 }
 }
 function update(builds,rides,carnivals,revision,minutes,placementMotion){
 if(barrierRevision!==revision){
  barrierRevision=revision;barrierCandidates=builds.filter(b=>ParkModel.items[b.id].cat!=='paths');
 }
 const closed=barrierCandidates.filter(b=>ParkModel.isDown(b)&&['closed','broken','hazard'].includes(ParkModel.buildingState(b,rides.get(ParkModel.ownerKey(b))||carnivals?.get(ParkModel.ownerKey(b)))));
 const broken=barrierCandidates.filter(b=>isRide(b)&&!ParkModel.constructing(b)&&ParkModel.hasBreakdown?.(b)===true);
 const closedSet=new Set(closed),brokenSet=new Set(broken),nextBarrierKey=revision+':'+closed.map(b=>ParkModel.ownerKey(b)+(brokenSet.has(b)?'!':'')).join(',');
 if(barrierKey!==nextBarrierKey){
  barrierKey=nextBarrierKey;
  barrierMesh=replace(barrierMesh,()=>{for(const b of closed)closedBuildingBarriers(b,rides.get(ParkModel.ownerKey(b)),brokenSet.has(b))});
 }
 if(broken.length){
  const key=revision+':'+broken.map(b=>ParkModel.ownerKey(b)+':'+(b.breakdownIncident?.severity??'breakdown')).join(',');
  if(key!==smokeKey){smokeKey=key;smokeSites=broken.map(smokeSource);}
 }else if(smokeSites.length||smokeMesh)clearSmoke();
 // One cached, reversible perimeter animation for construction, setup and closure.
 // wallTime is the existing sink shader's timeline: 0 = up; HOARD_CLEAR = hidden.
 // The rise runs that timeline backwards, faster, and reversals never jump.
 const liveBuilds=new Set(barrierCandidates);
 const needsHoarding=b=>ParkModel.constructing(b)||(!!ParkModel.items[b.id]?.ride&&rides.get(ParkModel.ownerKey(b))?.ready===false);
 for(const [b,site] of celebrations){
  site.age=minutes-site.start;
  if(!placementMotion||!liveBuilds.has(b)||closedSet.has(b)||needsHoarding(b)||site.age<0||site.age>=CONFETTI_DURATION)clearCelebration(b);
 }
 for(const [b,site] of hoardingMeshes){
  if(!liveBuilds.has(b)){clearCelebration(b);releaseMesh(site.mesh);hoardingMeshes.delete(b);continue}
  const target=needsHoarding(b)||closedSet.has(b)?0:HOARD_CLEAR;
  if(ParkModel.constructing(b)&&isRide(b))site.pendingCelebration=true;
  if(target===HOARD_CLEAR&&site.target===0&&site.pendingCelebration){
   site.pendingCelebration=false;
   if(placementMotion)startCelebration(b,minutes);
  }
  if(target===0||!placementMotion)clearCelebration(b);
  const dt=site.target===target?Math.max(0,minutes-site.last):0;
  site.target=target;site.last=minutes;
  const stage=ParkModel.constructionStatus(b,minutes);
  if(!placementMotion)site.wallTime=target;
  else if(stage&&target===0)site.wallTime=HOARD_CLEAR*(1-stage.wallRise);
  else if(target===0)site.wallTime=Math.max(0,site.wallTime-dt*HOARD_CLEAR/ParkModel.HOARD_RISE);
  else site.wallTime=Math.min(HOARD_CLEAR,site.wallTime+dt);
  if(Math.abs(site.wallTime-target)<1e-8)site.wallTime=target;
  if(site.wallTime===HOARD_CLEAR&&target===HOARD_CLEAR){releaseMesh(site.mesh);hoardingMeshes.delete(b)}
 }
 for(const b of barrierCandidates)if((needsHoarding(b)||closedSet.has(b))&&!hoardingMeshes.has(b)){
  const stage=ParkModel.constructionStatus(b,minutes);
  const wallTime=!placementMotion?0:stage?HOARD_CLEAR*(1-stage.wallRise):HOARD_CLEAR;
  hoardingMeshes.set(b,{mesh:upload(()=>hoarding(b,true)),wallTime,target:0,last:minutes,pendingCelebration:isRide(b)&&ParkModel.constructing(b)});
 }
 }
 // Generic site geometry is world-aligned to the rotated footprint; no model-specific
 // stages or extra persisted state. Cap bays and tiers to bound mesh cost.
 function genericSite(b){
  const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),tile=ParkModel.TILE??2;
  const w=f.w*tile,d=f.h*tile,x=(f.x+f.w/2)*tile,z=(f.z+f.h/2)*tile;
  const height=Math.min(12,Math.max(1.8,ParkModel.items[b.id].height??Math.min(w,d)*.65));
  return {x,z,w,d,height};
 }
 function footprintPad(s){
  // Above grass (.045), below authored site floors and most footing geometry.
  box(s.x,.025,s.z,s.w-.18,.041,s.d-.18,'#bcb19a');
 }
 function genericScaffold(s){
  const x0=s.x-s.w/2+.38,x1=s.x+s.w/2-.38,z0=s.z-s.d/2+.38,z1=s.z+s.d/2-.38;
  const tiers=Math.min(4,Math.max(1,Math.ceil(s.height/2.7))),steel='#9b8764',brace='#b8a17a',deck='#87765a';
  const sides=[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]];
  for(const [a,b] of sides){
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),bays=Math.min(6,Math.max(1,Math.ceil(length/2.8)));
   const at=(i,y)=>[a[0]+dx*i/bays,y,a[1]+dz*i/bays];
   for(let i=0;i<bays;i++){
    const p=at(i,.13);
    box(p[0],.13,p[2],.13,s.height,.13,steel);
    for(let t=0;t<tiers;t++){
     const lo=.16+t*s.height/tiers,hi=.13+(t+1)*s.height/tiers;
     rod(at(i,hi),at(i+1,hi),.045,steel,4);
     rod(at(i,lo),at(i+1,hi),.033,brace,4);
     rod(at(i,hi),at(i+1,lo),.033,brace,4);
    }
   }
   // Narrow work platforms along the perimeter, inside the temporary walls.
   for(let t=1;t<=tiers;t++){
    const y=.13+t*s.height/tiers-.08;
    box((a[0]+b[0])/2,y,(a[1]+b[1])/2,dx?length:.22,.08,dz?length:.22,deck);
   }
  }
 }
 const verticalPose=y=>({x:0,y,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]});
 const smooth=t=>t*t*(3-2*t);
 function drawGeneric(mesh,parts,stage,selection,placementMotion,lift,scaffoldHeight){
  if(stage.wallRise<1&&placementMotion)return;
  if(stage.shell<1||placementMotion&&stage.finish<1){
   const sink=placementMotion?-scaffoldHeight*smooth(stage.finish):0;
   mesh(parts.scaffold,0,-1,0,[0,0],0,verticalPose(sink));
  }
  if(placementMotion||stage.shell>=1)
   mesh(parts.station,0,-1,0,[0,0],selection?.20:0,verticalPose(placementMotion?-lift*(1-smooth(stage.shell)):0));
 }
 function drawBuilding(mesh,b,park,selection,minutes,placementMotion){
  const config=ParkModel.items[b.id]?.construction;
  let parts=constructionMeshes.get(b);
  if(!parts){
   const paving=ParkModel.shopPaving(park,b,ParkModel.occupancy(park));
   const site=genericSite(b);
   // The foundation stays at ground level throughout construction, including
   // wall-rise and finishing. It is never part of a sinking mesh.
   if(config?.geometry==='generic'){
    parts={station:upload(()=>object(b,paving)),foundation:upload(()=>footprintPad(site)),scaffold:upload(()=>genericScaffold(site))};
    scaffoldHeights.set(parts.scaffold,site.height+.15);
   }else{
    parts={station:upload(()=>object(b,paving,null,'station')),foundation:upload(()=>footprintPad(site))};
    if(config?.profile){
     // Legacy assembly sites only emitted a pad; reuse the common foundation.
     if(config.style!=='assembly')parts.site=upload(()=>object(b,null,null,'site'));
     parts.track=upload(()=>object(b,null,null,'track'));
    }
   }
   constructionMeshes.set(b,parts);
  }
  const stage=ParkModel.constructionStatus(b,minutes)||{wallRise:1,shell:1,finish:1};
  mesh(parts.foundation);
  if(config?.geometry==='generic'){
   drawGeneric(mesh,parts,stage,b===selection,placementMotion,config.lift,scaffoldHeights.get(parts.scaffold));
   return;
  }
  const lift=stage.shell*stage.shell*(3-2*stage.shell);
  if(stage.shell<1&&parts.site)mesh(parts.site);
  if(stage.wallRise>=1&&(placementMotion||stage.shell>=1))mesh(parts.station,0,-1,0,[0,0],b===selection?.20:0,
   {x:0,y:placementMotion?-(ParkModel.items[b.id]?.construction?.lift??5.4)*(1-lift):0,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]});
  if(stage.finish>0)mesh(parts.track,0,progress(stage.finish,config),0,[0,0],b===selection?.20:0,null,placementMotion?1:0);
 }
 function drawBarriers(mesh){
  mesh(barrierMesh);
  for(const site of hoardingMeshes.values()){
   mesh(site.mesh,0,-1,0,[0,0],0,null,1,site.wallTime===0?-1:site.wallTime);
  }
  for(const site of celebrations.values())drawCelebration(mesh,site);
 }
 return {hoardingPanels,hoardingAnimating,celebrationAnimating,clearCelebrations,clearStages,prune,update,drawBuilding,drawBarriers,drawSmoke,smokeAnimating,clearSmoke};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkConstructionRenderer;
