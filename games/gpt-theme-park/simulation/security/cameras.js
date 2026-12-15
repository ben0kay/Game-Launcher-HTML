'use strict';
// SEC-02B.1: explicit office links, cached radial deterrence and time-based directional detection.
const ParkSecurityCameras=(()=>{
 const keyValid=v=>typeof v==='string'&&/^-?\d+:-?\d+$/.test(v)&&v.length<=40;
 function copyLink(build,source,items){
  if(items[build.id]?.securityCamera&&keyValid(source.securityOfficeKey))build.securityOfficeKey=source.securityOfficeKey;
 }
 function clearRemoved(builds,removed,items,key){
  const lost=new Set(removed.filter(b=>items[b.id]?.securityOffice).map(key));
  if(lost.size)for(const b of builds)if(items[b.id]?.securityCamera&&lost.has(b.securityOfficeKey))delete b.securityOfficeKey;
 }
 function remapOffice(builds,from,to,items,key){
  if(!items[from.id]?.securityOffice||!items[to.id]?.securityOffice)return;
  const old=key(from),next=key(to);
  for(const b of builds)if(items[b.id]?.securityCamera&&b.securityOfficeKey===old)b.securityOfficeKey=next;
 }
 function sanitize(builds,items,key){
  const valid=new Set(builds.filter(b=>items[b.id]?.securityOffice).map(key));
  for(const b of builds)if(items[b.id]?.securityCamera&&!valid.has(b.securityOfficeKey))delete b.securityOfficeKey;
 }
 function scanHeading(build,config,seconds,phaseOffset=0){
  const step=config.scanStepDegrees*Math.PI/180,span=config.scanHoldSeconds+config.scanTurnSeconds,cycle=span*(360/config.scanStepDegrees);
  const t=((seconds+phaseOffset)%cycle+cycle)%cycle,index=Math.floor(t/span);
  const blend=Math.max(0,Math.min(1,(t-index*span-config.scanHoldSeconds)/config.scanTurnSeconds));
  const smooth=blend*blend*(3-2*blend);
  // Placed models rotate +Z toward -X for positive quarter-turns.
  return -(build.rot??0)*Math.PI/2+(index+smooth)*step;
 }
 function offsetFor(build,config){
  const hash=(Math.imul(build.x,73856093)^Math.imul(build.z,19349663))>>>0;
  return hash/4294967296*(config.scanHoldSeconds+config.scanTurnSeconds)*(360/config.scanStepDegrees);
 }
 function create(model,offices,coverage,{powered=()=>true,clock=()=>0,phaseOffset=offsetFor}={}){
  const Optics=typeof ParkPerspectiveCamera!=='undefined'?ParkPerspectiveCamera:require('../../rendering/pov/perspective-camera.js');
  let cameras=[],officeBuilds=[],officeMap=new Map(),rows=new Map(),counts=new Map(),activeCounts=new Map(),tiles=new Map(),signature='';
  let sources=new Map();
  const isCamera=b=>!!model.items[b?.id]?.securityCamera;
  const isOffice=b=>!!model.items[b?.id]?.securityOffice;
  function sync(builds){
   cameras=builds.filter(isCamera).sort((a,b)=>model.ownerKey(a).localeCompare(model.ownerKey(b)));
   officeBuilds=builds.filter(isOffice);officeMap=new Map(officeBuilds.map(b=>[model.ownerKey(b),b]));
   const live=new Set(cameras);if([...sources.keys()].some(b=>!live.has(b)))signature='!';
   sample();
  }
  function sample(){
   const next=new Map(),used=new Map(),live=new Map(),active=[];
   for(const b of cameras){
    const office=officeMap.get(b.securityOfficeKey),o=offices.info(office),key=b.securityOfficeKey;
    const assigned=office?(used.get(key)??0)+1:0;
    if(office)used.set(key,assigned);
    const config=model.items[b.id].securityCamera;
    const status=!office?'Unassigned':!o||!o.available?'Office offline':assigned>o.capacity?'Office full':!model.operationalAvailable(b)||!powered(b)?'Camera offline':'Active';
    const enabled=status==='Active';
    if(enabled){active.push(b);live.set(key,(live.get(key)??0)+1);}
    next.set(b,Object.freeze({office,key:model.ownerKey(b),status,active:enabled,radius:config.radius,deterrence:config.deterrence}));
   }
   rows=next;counts=used;activeCounts=live;
   const rev=active.map(b=>model.ownerKey(b)+':'+b.id+':'+(b.rot??0)).join('|');
   if(rev!==signature){
    signature=rev;const map=new Map(),nextSources=new Map();
    for(const b of active){
     const c=model.items[b.id].securityCamera,r=c.radius;
     const halfFov=Optics.horizontalFov(c.viewFov,c.viewAspect)/2;
     const source={b,c,offset:phaseOffset(b,c),halfFov,halfCos:Math.cos(halfFov),time:NaN,heading:0,sin:0,cos:1};nextSources.set(b,source);
     for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
      if(dx*dx+dz*dz>r*r||!model.inside(b.x+dx,b.z+dz))continue;
      const k=model.tileKey({x:b.x+dx,z:b.z+dz});
      let cell=map.get(k);if(!cell){cell={deterrence:0,sources:[]};map.set(k,cell);}
      cell.deterrence=Math.max(cell.deterrence,c.deterrence);
      cell.sources.push(source);
     }
    }
    tiles=map;sources=nextSources;
   }
  }
  function targets(camera){
   if(!cameras.includes(camera))return [];
   return officeBuilds.filter(b=>{
    const o=offices.info(b),key=model.ownerKey(b);
    return o?.available&&((counts.get(key)??0)-(camera.securityOfficeKey===key?1:0))<o.capacity;
   });
  }
  function assign(camera,office){
   if(!targets(camera).includes(office))return {ok:false,reason:'Choose an operational Security Office with a free camera slot'};
   camera.securityOfficeKey=model.ownerKey(office);sample();return {ok:true};
  }
  function unassign(camera){if(!cameras.includes(camera))return false;delete camera.securityOfficeKey;sample();return true;}
  function direction(source,time){
   if(source.time!==time){
    source.time=time;source.heading=scanHeading(source.b,source.c,time,source.offset);
    source.sin=Math.sin(source.heading);source.cos=Math.cos(source.heading);
   }
   return source;
  }
  // Presentation reads the same active sources, scan clock and horizontal FOV
  // as incident detection. Reuse caller-owned rows; no new tile scans.
  function coverageView(selected,out,pool){
   let n=0;const time=clock();
   function add(source){
    if(!source)return;
    const {b,c,halfFov}=source,row=pool[n]??(pool[n]={});
    row.x=(b.x+.5)*model.TILE;row.z=(b.z+.5)*model.TILE;
    row.radius=c.radius*model.TILE;row.deterrence=c.deterrence;
    row.heading=direction(source,time).heading;row.halfFov=halfFov;
    out[n++]=row;
   }
   if(selected)add(sources.get(selected));else for(const source of sources.values())add(source);
   out.length=n;return out;
  }
  coverage.registerCategory({id:'cctv',capacity:()=>tiles.size,query(x,z,out){
   const cell=tiles.get(model.tileKey({x,z}));
   out.deterrence=cell?.deterrence??0;out.detection=false;
   if(!cell)return;
   const time=clock();
   for(const source of cell.sources){
    const dx=x-source.b.x,dz=z-source.b.z,len=Math.hypot(dx,dz);
    const d=direction(source,time);
    if(!len||(dx*d.sin+dz*d.cos)>=len*source.halfCos){out.detection=true;break;}
   }
  }});
  return Object.freeze({sync,sample,targets,assign,unassign,info:b=>rows.get(b)??null,
   assigned:office=>counts.get(model.ownerKey(office))??0,active:office=>activeCounts.get(model.ownerKey(office))??0,
   camerasFor:office=>cameras.filter(b=>b.securityOfficeKey===model.ownerKey(office)),
   hasActive:()=>sources.size>0,coverageView,
   feedPose(b){const c=model.items[b?.id]?.securityCamera;if(!c)return null;
    const source=sources.get(b),heading=source?direction(source,clock()).heading:-(b.rot??0)*Math.PI/2;
    const pivotX=(b.x+.5)*model.TILE,pivotZ=(b.z+.5)*model.TILE;
    return {pivotX,pivotZ,x:pivotX+Math.sin(heading)*c.viewOffset,y:c.viewHeight,z:pivotZ+Math.cos(heading)*c.viewOffset,
     heading,pitch:c.viewPitch,fov:Optics.resolveVerticalFov(c.viewFov),aspect:c.viewAspect,active:!!source};
   }});
 }
 return {create,copyLink,clearRemoved,remapOffice,sanitize,scanHeading,offsetFor};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityCameras;
