'use strict';
const ParkImmersiveDetail=(()=>{
 const TILE=2,RESELECT_MS=150,SEARCH_PADDING=2*TILE,HYSTERESIS=TILE;
 const profiles=Object.freeze([
  null,
  Object.freeze({staticTiles:12,animatedTiles:0,objects:8,uploads:1,cache:16,vertices:3000}),
  Object.freeze({staticTiles:24,animatedTiles:12,objects:16,uploads:2,cache:32,vertices:6000}),
  Object.freeze({staticTiles:24,animatedTiles:12,objects:24,uploads:3,cache:48,vertices:12000})
 ]);
 const eligible=(intent,menu,capturing)=>!menu&&!capturing&&(intent==='visitor-walking'||intent==='free-walking');
 const within=(distanceSq,tiles,retained)=>tiles>0&&distanceSq<=(tiles*TILE+(retained?HYSTERESIS:0))**2;
 function create({model,visuals,buildMesh,release}){
  const cache=new Map(),nearby=[],pivot=[0,0];
  const pose={x:0,y:0,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]};
  const offset={x:0,y:0,z:0,yaw:0};
  let source=null,revision=null,quality=null,selectedAt=0,originX=0,originZ=0;
  let history=new WeakMap(),pending=false,animating=false,frame=0,uploadsLeft=0;
  function clear(){
   for(const entry of cache.values())release(entry.mesh);
   cache.clear();nearby.length=0;history=new WeakMap();
   source=revision=quality=null;pending=animating=false;
  }
  function select(buildings,layout,camera,now,profile){
   const limit=profile.staticTiles*TILE+HYSTERESIS+SEARCH_PADDING;
   nearby.length=0;
   for(const building of buildings){
    const detail=visuals[building.id]?.immersive;
    if(!detail)continue;
    const f=model.footprint(building.id,building.x,building.z,building.rot);
    const x=(f.x+f.w/2)*TILE,z=(f.z+f.h/2)*TILE;
    const distanceSq=(x-camera.x)**2+(z-camera.z)**2;
    if(distanceSq>limit**2){history.delete(building);continue}
    nearby.push({building,detail,x,z,distanceSq,yaw:(building.rot??0)*Math.PI/2});
   }
   nearby.sort((a,b)=>a.distanceSq-b.distanceSq);
   source=buildings;revision=layout;selectedAt=now;originX=camera.x;originZ=camera.z;
  }
  function cached(layer,profile){
   let entry=cache.get(layer);
   if(!entry){
    if(!uploadsLeft){pending=true;return null}
    uploadsLeft--;
    if(cache.size>=profile.cache){
     let oldest,age=Infinity;
     for(const [key,value] of cache)if(value.used<age){oldest=key;age=value.used}
     release(cache.get(oldest).mesh);cache.delete(oldest);
    }
    entry={mesh:buildMesh(layer.build,profile.vertices),used:frame};
    cache.set(layer,entry);
   }
   entry.used=frame;
   return entry.mesh;
  }
  function submit(mesh,buffer,x,y,z,angle){
   const c=Math.cos(angle),s=Math.sin(angle);
   pose.x=x;pose.y=y;pose.z=z;
   pose.side[0]=c;pose.side[2]=s;pose.forward[0]=-s;pose.forward[2]=c;
   mesh(buffer,0,-1,0,pivot,0,pose);
  }
  function draw({camera,buildings,layout,width,height,level,motion,now,minutes,park,mesh,prof}){
   const profile=profiles[level];
   if(quality!==level){clear();quality=level}
   if(!profile)return;
   const mark=prof?.mark(),movementSq=(camera.x-originX)**2+(camera.z-originZ)**2;
   if(source!==buildings||revision!==layout||movementSq>=SEARCH_PADDING**2||(movementSq>=1&&now-selectedAt>=RESELECT_MS)){
    select(buildings,layout,camera,now,profile);
   }
   frame++;pending=animating=false;
   const visible=camera.sphereVisibility(width,height);
   uploadsLeft=profile.uploads;
   let objects=0,layers=0;
   for(const entry of nearby){
    const {building,detail,x,z,yaw}=entry;
    const distanceSq=(x-camera.x)**2+(z-camera.z)**2,previous=history.get(building)??0;
    const close=within(distanceSq,profile.staticTiles,previous&1);
    const moving=motion&&within(distanceSq,profile.animatedTiles,previous&2);
    history.set(building,(close?1:0)|(moving?2:0));
    if(!close||objects>=profile.objects||model.constructing(building))continue;
    const y=detail.elevation?.(building,park)??0;
    const {height,radius}=detail.bounds;
    if(!visible(x,y+height,z,radius)||detail.visible?.(building,park)===false)continue;
    const base=detail.static&&cached(detail.static,profile);
    const animated=moving&&detail.animated&&detail.animated.visible?.(building,park)!==false&&cached(detail.animated,profile);
    if(!base&&!animated)continue;
    objects++;
    if(base){submit(mesh,base,x,y,z,yaw);layers++}
    if(animated){
     offset.x=offset.y=offset.z=offset.yaw=0;
     detail.animated.pose?.(offset,building,park,minutes);
     const c=Math.cos(yaw),s=Math.sin(yaw);
     submit(mesh,animated,x+offset.x*c-offset.z*s,y+offset.y,z+offset.x*s+offset.z*c,yaw+offset.yaw);
     layers++;
     animating||=!!detail.animated.pose;
    }
   }
   prof?.end('immersiveDetail',mark);
   prof?.count('immersiveObjects',objects);
   prof?.count('immersiveLayers',layers);
   prof?.count('immersiveBuilds',profile.uploads-uploadsLeft);
   prof?.count('immersiveCached',cache.size);
  }
  return {draw,clear,get pending(){return pending},get animating(){return animating}};
 }
 return {create,eligible};
})();
if(typeof module!=='undefined')module.exports=ParkImmersiveDetail;
