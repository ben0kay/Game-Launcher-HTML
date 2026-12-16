'use strict';

const ParkVisitorPlay=(()=>{
 const startingMoney=50;
 const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
 const finitePose=p=>p&&[p.x,p.y,p.z,p.heading,p.pitch].every(Number.isFinite);

 // Frames use the footprint center and the building's outward +Z direction.
 const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 const optionalFinite=value=>value===undefined||Number.isFinite(value);
 const localPose=p=>record(p)&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&
  [p.y,p.heading,p.pitch].every(optionalFinite);
 const rectangle=b=>record(b)&&[b.minX,b.maxX,b.minZ,b.maxZ].every(Number.isFinite)&&
  b.minX<b.maxX&&b.minZ<b.maxZ;
 function space(config){
  if(!record(config))return null;
  const {mode,frame,entry,exit,look={},bounds,obstacles=[],points=[],seat,entrance}=config;
  if(!['fixed','walkable','moving'].includes(mode)||!record(frame)||
   ![frame.x,frame.z,frame.dx,frame.dz].every(Number.isFinite)||!optionalFinite(frame.y)||
   !((Math.abs(frame.dx)===1&&frame.dz===0)||(Math.abs(frame.dz)===1&&frame.dx===0)))return null;
  if((mode!=='moving'||entry!==undefined)&&!localPose(entry))return null;
  if(exit!==undefined&&!localPose(exit))return null;
  if(!record(look)||![look.yaw,look.minPitch,look.maxPitch].every(optionalFinite)||
   (look.yaw!==undefined&&(look.yaw<0||look.yaw>Math.PI))||
   (look.minPitch??-Math.PI*5/12)<-Math.PI/2||(look.maxPitch??Math.PI*5/12)>Math.PI/2||
   (look.minPitch??-Math.PI*5/12)>(look.maxPitch??Math.PI*5/12))return null;
  if(!Array.isArray(obstacles)||!obstacles.every(rectangle)||!Array.isArray(points)||
   !points.every(p=>record(p)&&localPose(p.anchor)&&
    (p.exit===true||(typeof p.action==='string'&&p.action.length>0))&&
    (p.instructions===undefined||typeof p.instructions==='string')))return null;
  if(mode==='walkable'&&!rectangle(bounds))return null;
  // Bridge only an authored frontage opening, never the entire footprint.
  if(entrance!==undefined&&(mode!=='walkable'||!record(entrance)||
   !Number.isFinite(entrance.halfWidth)||entrance.halfWidth<=ParkFreeWalk.radius||
   !Number.isFinite(frame.edge)||frame.edge<bounds.maxZ||frame.edge-bounds.maxZ>1||
   -entrance.halfWidth<bounds.minX||entrance.halfWidth>bounds.maxX))return null;
  const heading=Math.atan2(frame.dx,frame.dz);
  const world=p=>({
   x:frame.x+frame.dz*p.x+frame.dx*p.z,y:(frame.y??0)+(p.y??0),
   z:frame.z-frame.dx*p.x+frame.dz*p.z,heading:wrap(heading+(p.heading??0)),pitch:p.pitch??0
  });
  const position=entry&&world(entry);
  if((entry!==undefined&&!finitePose(position))||(mode==='moving'?typeof seat!=='function':!finitePose(position)))return null;
  const surface=mode==='walkable'?{
   canStand(x,z){
    const dx=x-frame.x,dz=z-frame.z;
    const localX=dx*frame.dz-dz*frame.dx,localZ=dx*frame.dx+dz*frame.dz,r=ParkFreeWalk.radius;
    return localX>=bounds.minX+r&&localX<=bounds.maxX-r&&localZ>=bounds.minZ+r&&localZ<=bounds.maxZ-r&&
     !obstacles.some(b=>localX>b.minX-r&&localX<b.maxX+r&&localZ>b.minZ-r&&localZ<b.maxZ+r);
   },
   height:()=>position.y
  }:null;
  if(surface&&!surface.canStand(position.x,position.z))return null;
  const targets=points.map(point=>({candidate:{...point,point:world(point.anchor)}}));
  if(!targets.every(target=>finitePose(target.candidate.point)))return null;
  const returnPoint=exit&&world(exit);
  if(exit&&!finitePose(returnPoint))return null;
  const portal=entrance?{
   contains(x,z){
    const dx=x-frame.x,dz=z-frame.z,u=dx*frame.dz-dz*frame.dx,v=dx*frame.dx+dz*frame.dz;
    return Math.abs(u)<=entrance.halfWidth-ParkFreeWalk.radius&&
     v>=bounds.maxZ-ParkFreeWalk.radius-.16&&v<=frame.edge+.45;
   },
   outside(x,z){const u=(x-frame.x)*frame.dz-(z-frame.z)*frame.dx;
    return world({x:u,z:frame.edge+.35});}
  }:null;
  return {mode,position,surface,targets,portal,exit:returnPoint,
   sample(){
    const next=mode==='moving'?seat():null;
    if(!next||![next.x,next.y,next.z,next.heading].every(Number.isFinite))return null;
    const pose={x:next.x,y:next.y,z:next.z,heading:wrap(next.heading+(entry?.heading??0)),pitch:entry?.pitch??0};
    return finitePose(pose)?pose:null;
   },
   limit(p,base){
    const center=base.heading;
    const yaw=wrap(p.heading-center);
    p.heading=wrap(center+Math.max(-(look.yaw??Math.PI),Math.min(look.yaw??Math.PI,yaw)));
    p.pitch=Math.max(look.minPitch??-Math.PI*5/12,Math.min(look.maxPitch??Math.PI*5/12,p.pitch));
   }};
 }
 function walkableShop({model,getShops,isOpen},{id,L,halfWidth,placeName,product,action:pointAction,obstacles}){
  const name=model.items[id].name;
  let indexed=null,byNode=new Map();
  function nearby(pose){
   const tile={x:Math.floor(pose.x/model.TILE),z:Math.floor(pose.z/model.TILE)};
   if(!model.inside(tile.x,tile.z))return [];
   const shops=getShops().shops;
   // Rebuild only on shop topology replacement, and only when player targeting runs.
   if(shops!==indexed){
    indexed=shops;byNode=new Map();
    for(const shop of shops.values()){
     if(shop.build.id!==id||!shop.access)continue;
     for(const node of new Set([shop.access.entry,shop.access.exit])){
      if(!byNode.has(node))byNode.set(node,[]);
      byNode.get(node).push(shop);
     }
    }
   }
   const node=model.tileKey(tile);
   return (byNode.get(node)??[]).map(shop=>{
    const f=shop.front,lateral=(pose.x-f.x)*f.dz-(pose.z-f.z)*f.dx;
    return {shop,node,point:{x:f.x+f.dz*lateral+f.dx*(f.edge-.35),z:f.z-f.dx*lateral+f.dz*(f.edge-.35),y:1.6}};
   });
  }
  function available({shop,node}){
   return isOpen()&&getShops().shops.get(shop.id)===shop&&
    (shop.access?.entry===node||shop.access?.exit===node)&&model.operationalAvailable(shop.build,!!shop.access);
  }
  function quote(candidate){
   return {name,price:candidate.inside?(model.guestPrice(candidate.shop.build)??candidate.shop.def.price):null,
    reason:available(candidate)?null:(id==='restaurant'?'Restaurant':name)+' unavailable',instructions:candidate.inside?'E to see '+product+' price':'E to enter '+placeName+' · Free'};
  }
  function placement({shop}){
   return space({mode:'walkable',frame:shop.front,entry:L.entry,bounds:L.bounds,
    obstacles:obstacles(shop),points:L.points});
  }
  function walkable(candidate){
   if(!available(candidate))return null;
   const {shop}=candidate,{x,z,rot}=shop.build;
   const area=space({mode:'walkable',frame:shop.front,entry:L.entry,bounds:L.bounds,
    obstacles:obstacles(shop),entrance:{halfWidth}});
   return {space:area,valid:()=>available(candidate)&&shop.build.x===x&&shop.build.z===z&&shop.build.rot===rot};
  }
  function walkTarget(candidate){
   const f=candidate.shop.front,p=L.points[0].anchor;
   return {...candidate,inside:true,point:{x:f.x+f.dz*p.x+f.dx*p.z,z:f.z-f.dx*p.x+f.dz*p.z,y:(f.y??0)+p.y}};
  }
  function start(candidate){
   if(!available(candidate))return null;
   const {shop}=candidate,{x,z,rot}=shop.build;
   let menu=false;
   return {
    valid:()=>available(candidate)&&shop.build.x===x&&shop.build.z===z&&shop.build.rot===rot,
    view:()=>({name:menu?name+' · '+product[0].toUpperCase()+product.slice(1)+' price':name,price:menu?(model.guestPrice(shop.build)??shop.def.price):null,
     instructions:'WASD to explore '+placeName+' · Esc to leave'}),
    input(action){if(action!==pointAction)return false;menu=true;return true;},
    result:()=>null,cancel(){}
   };
  }
  return {id,nearby,quote,space:placement,start,walkable,walkTarget,walkAction:()=> product[0].toUpperCase()+product.slice(1)+' price shown above'};
 }
 function aim(pose,candidates,hit){
  if(!finitePose(pose)||!Number.isFinite(pose.eyeHeight))return null;
  let closest=null,score=.86;
  const dx=Math.sin(pose.heading)*Math.cos(pose.pitch),dz=Math.cos(pose.heading)*Math.cos(pose.pitch),dy=Math.sin(pose.pitch);
  for(const target of candidates){
   const point=target?.candidate?.point;
   if(!point||![point.x,point.y,point.z].every(Number.isFinite))continue;
   const x=point.x-pose.x,z=point.z-pose.z,y=point.y-pose.y-pose.eyeHeight;
   const distance=Math.hypot(x,y,z);
   if(distance<.1||distance>4)continue;
   const angle=(dx*x+dy*y+dz*z)/distance;
   const shape=target.candidate.hitShape;
   if((shape&&hit?hit(point,shape):angle>score&&(!hit||hit(point)))&&(!closest||angle>score)){
    closest=target;score=angle;
   }
  }
  return closest;
 }
 // Bounded world-space ray vs authored capsules (not a scene/mesh raycast).
 function rayHit(pose,shape){
  if(!finitePose(pose)||!Number.isFinite(pose.eyeHeight)||!Array.isArray(shape?.segments))return false;
  const d=[Math.sin(pose.heading)*Math.cos(pose.pitch),Math.sin(pose.pitch),Math.cos(pose.heading)*Math.cos(pose.pitch)];
  const o=[pose.x,pose.y+pose.eyeHeight,pose.z],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  for(const {a,b,radius} of shape.segments){
   if(!Number.isFinite(radius)||radius<=0||![a.x,a.y,a.z,b.x,b.y,b.z].every(Number.isFinite))continue;
   const q=[a.x-o[0],a.y-o[1],a.z-o[2]],e=[b.x-a.x,b.y-a.y,b.z-a.z];
   const ee=dot(e,e),de=dot(d,e),dq=dot(d,q),eq=dot(e,q),den=ee-de*de;
   let u=den>1e-8?Math.max(0,Math.min(1,(de*dq-eq)/den)):0;
   const t=Math.max(0,Math.min(4,dq+de*u));
   if(ee>1e-8)u=Math.max(0,Math.min(1,(de*t-eq)/ee));
   const along=Math.max(0,Math.min(4,dq+de*u));
   if(along>.05&&Math.hypot(q[0]+e[0]*u-d[0]*along,q[1]+e[1]*u-d[1]*along,q[2]+e[2]*u-d[2]*along)<=radius)return true;
  }
  return false;
 }
 // CSS-pixel projection of a legacy authored handle/head segment; no scene raycast.
 function pointerHit(target,project,x,y){
  if(!target||!Number.isFinite(x)||!Number.isFinite(y))return false;
  const a=project(target.a.x,target.a.y,target.a.z),b=project(target.b.x,target.b.y,target.b.z);
  if(!a||!b)return false;
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));
  const tolerance=Math.max(12,Math.min(42,Math.hypot(dx,dy)*.22));
  return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)<=tolerance;
 }
 function create({providers,paint}){
  const registry=new Map();
  for(const provider of providers){
   if(registry.has(provider.id))throw new Error('Duplicate immersive interaction provider: '+provider.id);
   registry.set(provider.id,provider);
  }
  let money,tickets,active=null,enabled=false,message='',previousView=null,highlight=null;
  let placement=null,current=null,base=null,returnPose=null,lookOffset=0,lookPitch=0;
  // Player walking is independent of activity admission and available in either POV.
  let walking=false,region=null,lastPublic=null;
  function beginWalking(){walking=true;region=null;lastPublic=null;}
  function endWalking(){walking=false;region=null;lastPublic=null;}
  function checkWalking(publicSurface,pose){
   if(!region)return 'ok';
   if(region.valid()&&lastPublic&&publicSurface.canStand(lastPublic.x,lastPublic.z))return 'ok';
   cancel();region=null;
   if(!lastPublic||!publicSurface.canStand(lastPublic.x,lastPublic.z))return 'invalid';
   Object.assign(pose,lastPublic,{y:publicSurface.height(lastPublic.x,lastPublic.z)});
   return 'returned';
  }
  function walkSurface(publicSurface,pose,discover=true){
   if(!walking)return publicSurface;
   const onPath=publicSurface.canStand(pose.x,pose.z);
   if(!region&&!discover)return publicSurface;
   if(onPath)lastPublic={...pose};
   const choices=region?[region]:[];
   if(!region&&onPath){
    for(const provider of registry.values()){
     if(!provider.walkable)continue;
     for(const candidate of provider.nearby(pose)){
      const area=provider.walkable(candidate);
      if(area?.space?.portal&&area.valid())choices.push({...area,provider,candidate});
     }
    }
   }
   if(!choices.length)return publicSurface;
   function bridge(area,x,z){
    if(!area.space.portal.contains(x,z))return false;
    const outside=area.space.portal.outside(x,z);
    return publicSurface.canStand(outside.x,outside.z);
   }
   function at(x,z){return choices.find(a=>a.space.surface.canStand(x,z)||bridge(a,x,z));}
   return {
    canStand(x,z){return publicSurface.canStand(x,z)?!region||bridge(region,x,z):!!at(x,z);},
    height(x,z){return publicSurface.canStand(x,z)?publicSurface.height(x,z):at(x,z)?.space.surface.height(x,z)??pose.y;},
    finish(){
     if(publicSurface.canStand(pose.x,pose.z)){lastPublic={...pose};region=null;}
     else region=at(pose.x,pose.z)??region;
    }
   };
  }
  const wallet={get money(){return money},spend(cost){
   if(!Number.isFinite(cost)||cost<0||cost>money)return false;
   money=Math.round((money-cost)*100)/100;
   return true;
  }};
  function reset(){
   stop();money=startingMoney;tickets=0;
  }
  function stop(){
   cancel();endWalking();returnPose=null;enabled=false;message='';previousView=null;highlight=null;paint(null);
  }
  function end(){
   returnPose=placement?.exit??null;
   active=null;placement=null;current=null;base=null;
  }
  function cancel(){
   if(!active)return false;
   if(!settle()){active.cancel();end();message='Round cancelled';}
   return true;
  }
  function* nearby(pose){
   if(walking&&region){
    if(region.valid()){
     const candidate=region.provider.walkTarget?.(region.candidate);
     if(candidate)yield {provider:region.provider,candidate};
    }
    return;
   }
   for(const provider of registry.values()){
    if(walking&&provider.walkable)continue;
    for(const candidate of provider.nearby(pose))yield {provider,candidate};
   }
  }
  function internal(pose,hit){
   return aim(pose,placement.targets,hit)?.candidate;
  }
  function interact(pose,canReturn=()=>true,hit,directPointer=false){
   if(!enabled)return false;
   if(active){
    if(directPointer||!placement?.surface)return false;
    const point=internal(pose,hit);
    if(!point||(active.valid&&!active.valid()))return false;
    if(point.exit){cancel();message='';}
    else active.input(point.action);
    return true;
   }
   const target=aim(pose,nearby(pose),hit);
   if(!target)return false;
   const {provider,candidate}=target;
   if(directPointer&&!candidate.directPointer)return false;
   const quote=provider.quote(candidate,wallet);
   if(quote.reason)return false;
   if(walking&&region&&provider.walkAction){
    message=provider.walkAction(candidate,wallet)??'';return true;
   }
   const next=provider.space?.(candidate,pose);
   if(provider.space&&!next){message='This interaction is unavailable';return false;}
   if(!canReturn(next?.exit??pose))return false;
   const start=next?.mode==='moving'?next.sample():next?.position;
   if(next&&!start)return false;
   active=provider.start(candidate,wallet);
   if(active){
    message='';placement=next??null;base=start??null;
    current=start?{...start}:active.position??null;
    if(placement)placement.limit(current,base);
    lookOffset=0;lookPitch=0;
    if(directPointer)active.pointer?.('down',true);
   }
   return !!active;
  }
  function settle(){
   const result=active?.result();
   if(!result)return false;
   tickets+=result.tickets??0;
   message=result.message;end();
   return true;
  }
  function step(){
   if(!active)return;
   if(active.valid&&!active.valid()){
    active.cancel();end();message='This building is unavailable';return;
   }
   settle();
   if(placement?.mode!=='moving')return;
   base=placement.sample();
   if(!base){active.cancel();end();message='This position is unavailable';return;}
   Object.assign(current,base,{heading:base.heading+lookOffset,pitch:base.pitch+lookPitch});
   placement.limit(current,base);
  }
  function look(dx,dy){
   if(!placement||!ParkFreeWalk.look(current,dx,dy))return false;
   placement.limit(current,base);
   lookOffset=wrap(current.heading-base.heading);lookPitch=current.pitch-base.pitch;
   return true;
  }
  function update(pose,interactive=true,hit){
   if(!enabled)return;
   if(placement?.mode!=='moving')step();
   const target=active||!interactive?null:aim(pose,nearby(pose),hit);
   const point=interactive&&placement?.surface?internal({...current,eyeHeight:pose.eyeHeight},hit):null;
   const details=active?.view()??target?.provider.quote(target.candidate,wallet);
   const view={money,tickets,message,name:details?.name??'',price:details?.price??null,
    instructions:point?.instructions??details?.reason??details?.instructions??(interactive?'Aim at an interaction · E to use · Esc to exit':'Walk and explore · Mini-games on desktop'),progress:details?.progress??null};
   if(!previousView||Object.keys(view).some(key=>view[key]!==previousView[key])){
    previousView=view;paint(view);
   }
   highlight=target?target.candidate.highlight??null:null;
   return !!(point||target&&!details?.reason);
  }
  reset();
  return {enter(){enabled=true},beginWalking,endWalking,checkWalking,walkSurface,stop,reset,cancel,interact,update,input(action){return active&&(!active.valid||active.valid())?active.input(action):false},
   pointer(action,hit=false){return active&&(!active.valid||active.valid())?active.pointer?.(action,hit)??false:false},
   pointerTarget(){return active?.pointerTarget?.()??null},get highlight(){return highlight},get pointerMode(){return typeof active?.pointer==='function'},
   step,look,get moving(){return placement?.mode==='moving'},get surface(){return placement?.surface??null},get position(){return current},
   takeReturn(){const pose=returnPose;returnPose=null;return pose}};
 }
 function hud({root,wallet,tickets,name,instructions,result,progress}){
  const money=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});
  const setText=(element,value)=>{if(element.textContent!==value)element.textContent=value};
  return view=>{
   root.hidden=!view;
   if(!view)return;
   setText(wallet,money.format(view.money));
   setText(tickets,String(view.tickets));
   setText(name,view.price===null?view.name:view.name+' · '+money.format(view.price));
   setText(instructions,view.instructions);
   setText(result,view.message);
   progress.hidden=view.progress===null;
   if(!progress.hidden&&progress.value!==view.progress)progress.value=view.progress;
  };
 }
 return {create,hud,space,walkableShop,pointerHit,rayHit};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorPlay;
