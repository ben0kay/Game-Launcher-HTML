'use strict';
const ParkConstructionRenderer=(()=>{
 function create(geo,ParkModel,{object,upload,replace,releaseMesh,progress}){
 const {box,rod,vertexCount}=geo;
 const constructionMeshes=new Map(),hoardingMeshes=new Map(),scaffoldHeights=new WeakMap();
 const HOARD_HEIGHT=2.65,HOARD_CLEAR=3.2;
 const CELEBRATION_LIMIT=3,CONFETTI_LIFE=1.65;
 const confettiColors=['#ffce45','#ff557e','#59e5ef','#a88cff','#70ef94','#fff5cc'];
 const isRide=b=>{const item=ParkModel.items[b.id];return item?.cat==='rides'||item?.catalogueCategory==='rides'};
 let barrierKey='',barrierRevision=-1,barrierCandidates=[],barrierMesh;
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
 // A transient, cached local-space spray for the first construction reveal.
 // Two emitters per side (one on a single-tile side); reuse the rotated wall
 // panels and their timing. No simulation RNG, shader changes or per-frame uploads.
 function startCelebration(b){
  let active=0;for(const site of hoardingMeshes.values())if(site.celebration)active++;
  if(active>=CELEBRATION_LIMIT)return null;
  const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),panels=hoardingPanels(b),bursts=[];
  let offset=0;
  for(const length of [f.w,f.w,f.h,f.h]){
   const count=Math.min(2,length);
   for(let k=0;k<count;k++){
    const index=offset+Math.floor((k+.5)*length/count),p=panels[index];
    const mesh=upload(()=>{
     for(let i=0;i<9;i++){
      const angle=i*2.399963+index*.71,r=.35+(i%4)*.29;
      const x=Math.cos(angle)*r,z=Math.sin(angle)*r,y=((i*7+index)%11)*.12-.35;
      const w=.12+(i%3)*.065;
      box(x,y,z,w,.08+(i%2)*.16,.11+(i%3)*.035,confettiColors[(i+index)%confettiColors.length]);
     }
    });
    bursts.push({mesh,x:p.x,z:p.z,delay:p.delay*.61,spin:index%2?1:-1});
   }
   offset+=length;
  }
  return bursts;
 }
 function clearCelebration(site){
  if(!site.celebration)return;
  for(const burst of site.celebration)releaseMesh(burst.mesh);
  site.celebration=null;
 }
 function drawCelebration(mesh,site){
  for(const burst of site.celebration||[]){
   const t=(site.wallTime-burst.delay)/CONFETTI_LIFE;
   if(t<=0||t>=1)continue;
   const scatter=.18+1.65*t,fade=Math.min(1,(1-t)*5);
   const a=burst.spin*t*2.4,c=Math.cos(a)*scatter*fade,s=Math.sin(a)*scatter*fade;
   const y=2.25+11*t*(1-t)-1.9*t;
   mesh(burst.mesh,0,-1,0,[0,0],0,{x:burst.x,y,z:burst.z,side:[c,0,s],up:[0,scatter*fade,0],forward:[-s,0,c]});
  }
 }
 function hoardingAnimating(){for(const site of hoardingMeshes.values())if(site.wallTime!==site.target)return true;return false}
 function closedBuildingBarriers(b,r){
  // Entrance safety barricade remains separate from the animated perimeter.
  const start=r?.lane?.pts[0];
  if(start&&r.entryKey>=0){
   const entry=ParkModel.tilePosition(r.entryKey);
   maintenanceBarrier(start.x,start.z,1.85,Math.abs(start.x-(entry.x*2+1))>Math.abs(start.z-(entry.z*2+1)));
  }else{
   const p=ParkModel.buildingPorts(b).find(port=>port.role==='entrance');
   if(p)maintenanceBarrier(p.x*2+1,p.z*2+1,1.75,!!p.dx);
  }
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
 const closedSet=new Set(closed),nextBarrierKey=revision+':'+closed.map(ParkModel.ownerKey).join(',');
 if(barrierKey!==nextBarrierKey){
  barrierKey=nextBarrierKey;
  barrierMesh=replace(barrierMesh,()=>{for(const b of closed)closedBuildingBarriers(b,rides.get(ParkModel.ownerKey(b)))});
 }
 // One cached, reversible perimeter animation for construction, setup and closure.
 // wallTime is the existing sink shader's timeline: 0 = up; HOARD_CLEAR = hidden.
 // The rise runs that timeline backwards, faster, and reversals never jump.
 const liveBuilds=new Set(barrierCandidates);
 const needsHoarding=b=>ParkModel.constructing(b)||(!!ParkModel.items[b.id]?.ride&&rides.get(ParkModel.ownerKey(b))?.ready===false);
 for(const [b,site] of hoardingMeshes){
  if(!liveBuilds.has(b)){clearCelebration(site);releaseMesh(site.mesh);hoardingMeshes.delete(b);continue}
  const target=needsHoarding(b)||closedSet.has(b)?0:HOARD_CLEAR;
  if(ParkModel.constructing(b)&&isRide(b))site.pendingCelebration=true;
  if(target===HOARD_CLEAR&&site.target===0&&site.pendingCelebration){
   site.pendingCelebration=false;
   if(placementMotion)site.celebration=startCelebration(b);
  }
  if(target===0||!placementMotion)clearCelebration(site);
  const dt=site.target===target?Math.max(0,minutes-site.last):0;
  site.target=target;site.last=minutes;
  const stage=ParkModel.constructionStatus(b,minutes);
  if(!placementMotion)site.wallTime=target;
  else if(stage&&target===0)site.wallTime=HOARD_CLEAR*(1-stage.wallRise);
  else if(target===0)site.wallTime=Math.max(0,site.wallTime-dt*HOARD_CLEAR/ParkModel.HOARD_RISE);
  else site.wallTime=Math.min(HOARD_CLEAR,site.wallTime+dt);
  if(Math.abs(site.wallTime-target)<1e-8)site.wallTime=target;
  if(site.wallTime===HOARD_CLEAR&&target===HOARD_CLEAR){clearCelebration(site);releaseMesh(site.mesh);hoardingMeshes.delete(b)}
 }
 for(const b of barrierCandidates)if((needsHoarding(b)||closedSet.has(b))&&!hoardingMeshes.has(b)){
  const stage=ParkModel.constructionStatus(b,minutes);
  const wallTime=!placementMotion?0:stage?HOARD_CLEAR*(1-stage.wallRise):HOARD_CLEAR;
  hoardingMeshes.set(b,{mesh:upload(()=>hoarding(b,true)),wallTime,target:0,last:minutes,pendingCelebration:isRide(b)&&ParkModel.constructing(b),celebration:null});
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
   if(site.celebration)drawCelebration(mesh,site);
  }
 }
 return {hoardingPanels,hoardingAnimating,clearStages,prune,update,drawBuilding,drawBarriers};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkConstructionRenderer;
