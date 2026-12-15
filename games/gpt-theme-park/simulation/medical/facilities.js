'use strict';
const ParkMedicalFacilities=(()=>{
 const Routes=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const D=typeof ParkMedicalDefinitions!=='undefined'?ParkMedicalDefinitions:require('./definitions.js');
 function create(M){
  let sites=new Map(),network=null;
  const occupied=new Set();
  const ready=site=>M.operationalAvailable(site.build,site.connected);
  function sync(builds,net){
   const next=new Map();network=net;
   for(const build of builds){
    const def=M.items[build.id]?.medicalFacility;
    if(!def)continue;
    const id=M.ownerKey(build),old=sites.get(id),front=M.shopFront(build);
    const entry=M.frontageAccessTiles(build).filter(p=>M.inside(p.x,p.z)).map(M.tileKey).find(k=>net.paths.has(k)&&net.distance[k]>=0);
    const connected=entry!==undefined;
    const transform=a=>Object.freeze({x:front.x+a.x*front.dz+a.z*front.dx,y:a.y,z:front.z-a.x*front.dx+a.z*front.dz});
    const site=old?.build===build&&old.rot===(build.rot??0)&&old.x===build.x&&old.z===build.z?old:{
     id,build,x:build.x,z:build.z,rot:build.rot??0,def,door:transform(def.door),beds:Object.freeze(def.beds.map(transform)),
     standby:Object.freeze(def.standby.map(transform)),claims:Array(def.capacity).fill(null),care:null
    };
    const routeChanged=site.entry!==entry||site.paths!==net.paths;
    if(routeChanged)site.route=null;
    Object.assign(site,{entry,exit:entry,connected,paths:net.paths});
    next.set(id,site);
   }
   sites=next;
  }
  function reserve(incident,entry,saved=null){
   let best=null;
   for(const site of saved?[sites.get(saved.owner)]:sites.values()){
    if(!site||!site.def.severities.includes(incident.severity)||(!saved&&!ready(site)))continue;
    if(saved&&(site.build.id!==saved.assetId||site.rot!==saved.rotation))continue;
    const bed=saved?saved.bed:site.claims.indexOf(null);
    if(bed<0||site.claims[bed]!==null)continue;
    const route=site.connected?(site.route??=Routes.routeMap(network,site.entry)):null;
    let distance=0,node=entry;
    if(!saved){
     while(node!==site.entry&&node>=0&&distance<=network.paths.size){node=route?.[node]??-1;distance++}
     if(node!==site.entry||best&&distance>=best.distance)continue;
    }
    best={site,bed,distance,route,incident,occupied:false};
   }
   if(best)best.site.claims[best.bed]=best;
   return best;
  }
  const retained=claim=>!!claim&&sites.get(claim.site.id)===claim.site&&claim.site.claims[claim.bed]===claim;
  const valid=claim=>retained(claim)&&ready(claim.site);
  function admit(claim){
   if(!valid(claim)||claim.occupied)return false;
   claim.occupied=true;occupied.add(claim.site);return true;
  }
  function release(claim){
   if(!claim)return;
   const {site,bed}=claim;
   if(site.claims[bed]===claim)site.claims[bed]=null;
   if(!site.claims.some(c=>c?.occupied))occupied.delete(site);
  }
  const careReady=site=>{
   const job=site.care;
   return ready(site)&&job?.phase==='work'&&site.careOnPost&&job.worker&&!job.worker.payrollPaused&&!job.worker.pendingDismissal?job.worker:null;
  };
  function describe(site){
   const {id,build,def,entry,exit,door,beds,standby,connected}=site;
   const occupied=site.claims.filter(c=>c?.occupied).length,reserved=site.claims.filter(c=>c&&!c.occupied).length;
   const open=ready(site),full=occupied+reserved>=def.capacity;
   return {id,assetId:build.id,build,kind:'medical',price:0,duration:0,effects:{},capacity:def.capacity,
    slots:beds,door,standby,severities:def.severities,entry,exit,connected,ready:open,occupied,reserved,
    bedStatus:site.claims.map((c,index)=>({index,state:c?(c.occupied?'occupied':'reserved'):'available',
     patient:c?.incident.guest.name,patientId:c?.incident.patientId,severity:c?.incident.severity,
     phase:c?.incident.phase,progress:c?.incident.recovery,recoveryTime:c?.incident.recoveryTime})),
    status:!connected?'disconnected':!open?'unavailable':full?'full':'available',
    careStaff:careReady(site)?.name,careStaffId:careReady(site)?.id,available:open&&!full,busy:full,eligible:()=>false};
  }
  const provider={id:'medical',find:id=>sites.get(id),records:()=>sites.values(),sync,describe,
   operational:site=>({connected:site.connected,ready:site.connected}),
   admit:()=>false,cancel:()=>false,
   protects:(build,alternate)=>[...occupied].some(site=>site.build===build||
    alternate&&(!alternate.paths.has(site.exit)||alternate.distance[site.exit]<0))};
  const assigned=(worker,site)=>worker.record.assignment?.provider==='medical-centre'&&worker.record.assignment.owner===site.id;
  function* requests(workers){
   for(const site of occupied)if(ready(site)&&!site.care)yield {site};
   const counts=new Map();
   for(const worker of workers){
    const site=sites.get(worker.record.assignment?.owner);
    if(!site||!assigned(worker,site)||worker.pendingDismissal)continue;
    const index=counts.get(site)??0;
    counts.set(site,index+1);
    if(index<site.standby.length&&ready(site)&&!worker.job&&!worker.rest&&!worker.routes)yield {site,worker,index};
   }
  }
  const staffProvider={
   id:'medical-centre',label:'On duty at',roleIds:['medic'],priority:65,yieldToRequested:true,
   requested:{limit:8,routeBudget:512,travelTime:true,interruptIdle:true},requests,
   assignmentTargets(worker){
    return [...sites.values()].filter(site=>ready(site)&&site.build&&
     (assigned(worker,site)||(site.route??=Routes.routeMap(network,site.entry))[worker.target??worker.node]>=0))
     .map(site=>site.build);
   },
   eligible:(worker,target)=>!target.worker||target.worker===worker,
   target({site,worker,index}){
    const anchor=worker?site.standby[index]:site.door;
    return {key:worker?'standby:'+worker.record.id:'care:'+site.id,entry:site.entry,build:site.build,worker,
     canInterrupt:job=>!worker&&job.target.standby,standby:!!worker,routeCache:worker?undefined:site,
     safe:()=>sites.get(site.id)===site&&ready(site)&&(worker?assigned(worker,site):occupied.has(site)),
     assignmentChanged(job){
      if(!worker){site.care=job;if(job?.phase!=='work')site.careOnPost=false;}
     },
     advance(person,minutes){
      if(anchor){
       const arrived=Movement.walkDistance(person,anchor,minutes*D.defaults.departurePace);
       if(!worker)site.careOnPost=arrived;
       person.y=anchor.y;
      }
      return false;
     },
     cancel(person){if(anchor&&network.paths.has(site.entry)){person.target=site.entry;person.y=0;}}
    };
   }
  };
  function restore(incident,entry,saved,admitted){
   const claim=reserve(incident,entry,saved);
   if(claim&&admitted){claim.occupied=true;occupied.add(claim.site);}
   return claim;
  }
  return {provider,staffProvider,ready,careReady,reserve,restore,retained,valid,admit,release,
   info:build=>{const site=sites.get(M.ownerKey(build));return site?describe(site):null}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalFacilities;
