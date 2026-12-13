'use strict';

const ParkResearchPosts=(()=>{
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 function create(M){
  let centres=new Map();
  const available=site=>M.operationalAvailable(site.build,!!site.route);
  function status(operation){
   if(operation.constructing)return 'Under construction';
   if(operation.down)return 'Closed';
   if(!operation.connected)return 'Connect the entrance to the park gate';
   return 'Operational';
  }
  const offset=(tile,front)=>Math.abs((tile.x+.5)*M.TILE-front.x)+Math.abs((tile.z+.5)*M.TILE-front.z);
  function sync(builds,net){
   centres=new Map();
   for(const build of builds){
    const capacity=M.items[build.id].researchPosts;
    if(!capacity)continue;
    const front=M.shopFront(build);
    const candidates=M.frontageTiles(front).sort((a,b)=>offset(a,front)-offset(b,front));
    const access=candidates.find(p=>M.inside(p.x,p.z)&&net.distance[M.tileKey(p)]>=0);
    const entry=access?M.tileKey(access):null;
    const route=entry===null?null:RouteChoice.routeMap(net,entry);
    const point=(offset,forward)=>({x:front.x+front.dx*forward-front.dz*offset,z:front.z+front.dz*forward+front.dx*offset});
    const door=point(0,front.edge-2.2);
    const site={build,capacity,entry,route};
    site.posts=Array.from({length:capacity},(_,index)=>({
     key:'research:'+M.ownerKey(build)+':'+index,build,entry,route,
     waypoints:[point(0,front.edge-.12),door,point((index-(capacity-1)/2)*1.4,0)],interiorWaypoint:1,
     safe:()=>available(site),post:index+1
    }));
    centres.set(build,site);
   }
  }
  const provider={id:'research-post',roleIds:['scientist'],sync,label:'At a lab post in',stationary:true,workStage:'staffLab',
   *sites(){for(const site of centres.values())if(available(site))yield* site.posts;},
   target:post=>post};
  function info(build,jobs){
   const site=centres.get(build);
   if(!site)return null;
   const postJobs=new Map();
   for(const job of jobs.values())if(job.provider.id===provider.id&&job.target.build===build)postJobs.set(job.target.post,job);
   const operational=M.operationalState(build,{connected:!!site.route});
   return {capacity:site.capacity,status:status(operational),operational,posts:site.posts.map(post=>{
    const job=postJobs.get(post.post);
    return {post:post.post,worker:job?.worker,phase:job?.phase};
   })};
  }
  return {sync,provider,info};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkResearchPosts;
