'use strict';
const ParkImmersiveDetail=(()=>{
 const TILE=2,RESELECT_MS=150,SEARCH_PADDING=2*TILE,HYSTERESIS=TILE;
 const profiles=Object.freeze([
  null,
  Object.freeze({staticTiles:12,animatedTiles:0,objects:8,uploads:1,cache:24,vertices:3000}),
  Object.freeze({staticTiles:24,animatedTiles:12,objects:16,uploads:2,cache:32,vertices:6000}),
  Object.freeze({staticTiles:24,animatedTiles:12,objects:24,uploads:3,cache:48,vertices:12000})
 ]);
 const eligible=(intent,menu,capturing)=>!menu&&!capturing&&(intent==='visitor-walking'||intent==='free-walking');
 const within=(distanceSq,tiles,retained)=>tiles>0&&distanceSq<=(tiles*TILE+(retained?HYSTERESIS:0))**2;
 function create({model,visuals,buildMesh,release}){
  const cache=new Map(),nearby=[],pivot=[0,0],layerIds=new WeakMap();
  let nextLayerId=0;
  const pose={x:0,y:0,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]};
  const offset={x:0,y:0,z:0,yaw:0,pitch:0};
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
  function cached(layer,profile,building,park,services){
   // Opt-in: identical stable builders share actual cached buffers across assets.
   let key=layer.sharedMesh?layer.build:layer,value;
   if(layer.variant){
    value=layer.variant(building,park,services);
    if(typeof value!=='string'&&!(typeof value==='number'&&Number.isFinite(value)))return null;
    let id=layerIds.get(key);
    if(id===undefined){id=++nextLayerId;layerIds.set(key,id)}
    key=id+':'+typeof value+':'+value;
   }
   let entry=cache.get(key);
   if(!entry){
    if(!uploadsLeft){pending=true;return null}
    uploadsLeft--;
    if(cache.size>=profile.cache){
     let oldest,age=Infinity;
     for(const [key,value] of cache)if(value.used<age){oldest=key;age=value.used}
     release(cache.get(oldest).mesh);cache.delete(oldest);
    }
    entry={mesh:buildMesh(layer.variant?()=>layer.build(value):layer.build,profile.vertices),used:frame};
    cache.set(key,entry);
   }
   entry.used=frame;
   return entry.mesh;
  }
  function submit(mesh,buffer,x,y,z,angle,pitch=0){
   const c=Math.cos(angle),s=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
   pose.x=x;pose.y=y;pose.z=z;
   pose.side[0]=c;pose.side[2]=s;
   pose.up[0]=-s*sp;pose.up[1]=cp;pose.up[2]=c*sp;
   pose.forward[0]=s?-s*cp:0;pose.forward[1]=pitch?-sp:0;pose.forward[2]=c*cp;
   mesh(buffer,0,-1,0,pivot,0,pose);
  }
  // A rest-capable cosmetic attachment remains visible on static-only tiers
  // and with motion disabled. Its pose callback runs only in animation range.
  function drawLayer(layer,animated,moving,profile,building,park,services,minutes,mesh,x,y,z,yaw){
   if(!layer||animated&&!moving&&!layer.rest||layer.visible?.(building,park,services)===false)return 0;
   const buffer=cached(layer,profile,building,park,services);
   if(!buffer)return 0;
   const anchor=layer.anchor;
   offset.x=anchor?.x??0;offset.y=anchor?.y??0;offset.z=anchor?.z??0;offset.yaw=offset.pitch=0;
   if(animated&&moving&&layer.pose){layer.pose(offset,building,park,minutes,services);animating=true}
   const c=Math.cos(yaw),s=Math.sin(yaw);
   submit(mesh,buffer,x+offset.x*c-offset.z*s,y+offset.y,z+offset.x*s+offset.z*c,yaw+offset.yaw,offset.pitch);
   return 1;
  }
  function draw({camera,buildings,layout,width,height,level,motion,now,minutes,park,services,mesh,prof}){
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
    if(!visible(x,y+height,z,radius)||detail.visible?.(building,park,services)===false)continue;
    let count=drawLayer(detail.static,false,moving,profile,building,park,services,minutes,mesh,x,y,z,yaw);
    count+=drawLayer(detail.animated,true,moving,profile,building,park,services,minutes,mesh,x,y,z,yaw);
    if(detail.attachments)for(const layer of detail.attachments)count+=drawLayer(layer,!!layer.pose,moving,profile,building,park,services,minutes,mesh,x,y,z,yaw);
    if(count){objects++;layers+=count}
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
