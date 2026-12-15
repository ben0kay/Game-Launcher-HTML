'use strict';
// Requested jobs own exclusive worker claims. This controller groups their
// slots and moves the assembled team using one public route and one position.
const ParkCoordinatedJob=(()=>{
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 function create(id,requiredStaff){
  const jobs=Array(requiredStaff).fill(null);
  let motion=null;
  const key=slot=>id+':'+slot;
  function attach(slot,job){jobs[slot]=job;}
  const ready=()=>jobs.every(job=>job?.phase==='work');
  function start(person,next,destination,offsets){
   motion={x:person.x,z:person.z,heading:person.heading??0,walk:person.walk??0,node:person.node,
    target:person.node,next,destination,offsets,moving:false};
  }
  function step(dt,speed,finalPoint){
   const p=motion;
   const point=p.target!==null?Movement.center(p.target):finalPoint;
   p.moving=true;
   if(!Movement.walkDistance(p,point,dt*speed))return false;
   if(p.target===null){p.moving=false;return true;}
   p.node=p.target;
   p.target=p.node===p.destination?null:p.next[p.node];
   return false;
  }
  function position(person,side=0,forward=0){
   const p=motion,sin=Math.sin(p.heading),cos=Math.cos(p.heading);
   Object.assign(person,{x:p.x+side*cos+forward*sin,z:p.z-side*sin+forward*cos,
    heading:p.heading,node:p.node,target:null,walk:p.walk});
  }
  function stop(){motion=null;}
  return {id,requiredStaff,jobs,key,attach,ready,start,step,position,stop,get motion(){return motion}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCoordinatedJob;
