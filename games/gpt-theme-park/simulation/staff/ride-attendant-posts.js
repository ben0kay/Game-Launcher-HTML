'use strict';

// Optional visible stationary posts. No ride admission or queue rules are changed.
const ParkRideAttendantPosts=(()=>{
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 function create(M){
  let sites=new Map();
  const available=site=>sites.get(site.build)===site&&!!site.route&&!!site.ride?.ready&&!site.ride.evacuating&&
   M.operationalAvailable(site.build);
  function worldPoint(build,local){
   const f=M.footprint(build.id,build.x,build.z,build.rot??0);
   let x=local.x,z=local.z;
   for(let i=0;i<(build.rot??0);i++)[x,z]=[-z,x];
   return {x:(f.x+f.w/2)*M.TILE+x,y:local.y,z:(f.z+f.h/2)*M.TILE+z};
  }
  function sync(builds,net,rides){
   const next=new Map(),routes=new Map();
   for(const build of builds){
    const post=M.items[build.id]?.attendantPost;
    if(!post)continue;
    const port=M.buildingPorts(build).find(p=>p.role===post.access);
    const entry=port&&M.inside(port.x,port.z)?M.tileKey(port):null;
    const ride=rides?.get(M.ownerKey(build));
    let route=null;
    if(entry!==null&&net.paths.has(entry)&&net.distance[entry]>=0){
     if(!routes.has(entry))routes.set(entry,RouteChoice.routeMap(net,entry));
     route=routes.get(entry);
    }
    const prior=sites.get(build),revision=M.ownerKey(build)+':'+(build.rot??0);
    let site;
    if(prior&&prior.revision===revision&&prior.entry===entry){site=prior;}
    else{
     site={build,revision,entry};
     const standing={...worldPoint(build,post),heading:post.facing-(build.rot??0)*Math.PI/2};
     site.target={key:'attendant:'+revision,build,entry,route:null,
      waypoints:[...post.approach.map(p=>worldPoint(build,p)),standing],
      exitPoint:entry===null?null:{...Movement.center(entry),y:0},
      safe:()=>available(site)};
    }
    site.ride=ride;site.route=route;site.target.route=route;next.set(build,site);
   }
   sites=next;
  }
  const provider={id:'ride-attendant-post',roleIds:['ride_attendant'],label:'Attending',stationary:true,
   workStage:'staffIdle',safeDismissal:true,sync,
   *sites(){for(const site of sites.values())if(available(site))yield site.target;},
   target:post=>post};
  return {provider,worldPoint};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkRideAttendantPosts;
