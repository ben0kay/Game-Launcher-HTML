'use strict';
// Presentation-only walker; derived path surface is cached by world revision.
const ParkFreeWalk=(()=>{
 const speed=3.2,radius=.16,maxStep=.10,queueHalfWidth=.54;
 const probes=[[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const axes={arrowup:'forward',w:'forward',arrowdown:'back',s:'back',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 function segmentDistance2(x,z,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);
  return (x-a.x-dx*t)**2+(z-a.z-dz*t)**2;
 }
 function surface(M,park,occupied,entryFor,centerline){
  const tiles=new Map(),size=M.TILE,owners=new Set();
  for(const b of park.builds){
   if(M.publicPath(b.id))tiles.set(M.tileKey(b),{public:true,x:b.x,z:b.z});
   else if(b.id==='queue')owners.add(b.owner);
  }
  for(const owner of owners){
   const q=M.queueInfo(park,owner,occupied);if(!q)continue;
   const preferred=entryFor?.(owner),entry=preferred>=0?M.tilePosition(preferred):null;
   const connection=entry&&q.connections?.some(p=>p.x===entry.x&&p.z===entry.z)?entry:q.connection;
   for(let i=0;i<q.chain.length;i++){
    const b=q.chain[i],prev=q.chain[i-1]||{x:b.x-q.entry.dx,z:b.z-q.entry.dz};
    const next=q.chain[i+1]||(i===q.chain.length-1?connection:null);
    const link={a:[prev.x-b.x,prev.z-b.z],b:next?[next.x-b.x,next.z-b.z]:null};
    const points=centerline((b.x+.5)*size,(b.z+.5)*size,link);
    tiles.set(M.tileKey(b),{public:false,x:b.x,z:b.z,points});
   }
  }
  function tile(x,z){const tx=Math.floor(x/size),tz=Math.floor(z/size);return M.inside(tx,tz)?tiles.get(M.tileKey({x:tx,z:tz})):null;}
  function contains(x,z){
   const t=tile(x,z);if(!t)return false;if(t.public)return true;
   const points=t.points;for(let i=1;i<points.length;i++)if(segmentDistance2(x,z,points[i-1],points[i])<=queueHalfWidth**2)return true;
   return false;
  }
  function canStand(x,z){
   if(!Number.isFinite(x)||!Number.isFinite(z)||!contains(x,z))return false;
   for(const [dx,dz] of probes)if(!contains(x+dx*radius,z+dz*radius))return false;
   return true;
  }
  function spawn(x,z){
   if(!Number.isFinite(x)||!Number.isFinite(z))return null;
   const t=tile(x,z);if(!t)return null;
   const pos=t.public?{x:(t.x+.5)*size,z:(t.z+.5)*size}:t.points[Math.floor(t.points.length/2)];
   return canStand(pos.x,pos.z)?{x:pos.x,z:pos.z,y:t.public?.15:.125,heading:0,pitch:0}:null;
  }
  return {canStand,spawn,height:(x,z)=>tile(x,z)?.public?.15:.125};
 }
 function look(p,dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||(!dx&&!dy))return false;
  p.heading=Math.atan2(Math.sin(p.heading-dx*.0027),Math.cos(p.heading-dx*.0027));
  p.pitch=clamp(p.pitch-dy*.0027,-75*Math.PI/180,75*Math.PI/180);return true;
 }
 function move(p,keys,dt,paths){
  if(!paths.canStand(p.x,p.z))return false;
  const f=Number(keys.has('forward'))-Number(keys.has('back')),r=Number(keys.has('right'))-Number(keys.has('left'));
  const magnitude=Math.hypot(f,r);if(!magnitude||!Number.isFinite(dt)||dt<=0)return false;
  const distance=speed*Math.min(dt,.15)/magnitude,sin=Math.sin(p.heading),cos=Math.cos(p.heading);
  const dx=(f*sin-r*cos)*distance,dz=(f*cos+r*sin)*distance;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/maxStep)),sx=dx/steps,sz=dz/steps;
  const x=p.x,z=p.z;
  for(let i=0;i<steps;i++){
   if(paths.canStand(p.x+sx,p.z+sz)){p.x+=sx;p.z+=sz;continue}
   if(sx&&paths.canStand(p.x+sx,p.z))p.x+=sx;
   if(sz&&paths.canStand(p.x,p.z+sz))p.z+=sz;
  }
  p.y=paths.height(p.x,p.z);
  return p.x!==x||p.z!==z;
 }
 return {surface,look,move,axes,speed,radius};
})();
if(typeof module!=='undefined')module.exports=ParkFreeWalk;
