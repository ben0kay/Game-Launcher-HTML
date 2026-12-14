'use strict';
const ParkVirtualWaitingZone=(()=>{
 // Transient random standing-space reservations and one arrival-ordered FIFO.
 // No clock, movement, needs, DOM or per-tick work. Caller owns transitions.
 function create(positions,{random=Math.random}={}){
  if(!Array.isArray(positions)||positions.length>4096||new Set(positions.map(p=>p?.id)).size!==positions.length||
   positions.some(p=>!p||typeof p.id!=='string'||!Number.isFinite(p.x)||!Number.isFinite(p.z)))throw Error('Invalid virtual waiting positions');
  const slots=Object.freeze(positions.map(p=>Object.freeze({...p}))),free=slots.map((_,i)=>i),claims=new Map(),servers=new Map();
  let head=null,tail=null,waiting=0;
  const publicClaim=c=>Object.freeze({guestId:c.id,state:c.state,position:c.slot===null?null:slots[c.slot],serverId:c.server});
  function unlink(c){
   if(c.prev)c.prev.next=c.next;else head=c.next;
   if(c.next)c.next.prev=c.prev;else tail=c.prev;
   c.prev=c.next=null;waiting--;
  }
  function freeSpot(c){if(c.slot!==null){free.push(c.slot);c.slot=null}}
  function reserve(id){
   if(id===null||id===undefined)return null;
   if(claims.has(id))return publicClaim(claims.get(id));
   if(!free.length)return null;
   const r=random(),i=Math.min(free.length-1,Math.max(0,Math.floor((Number.isFinite(r)?r:0)*free.length)));
   const slot=free[i];free[i]=free[free.length-1];free.pop();
   const c={id,slot,state:'approaching',server:null,prev:null,next:null};claims.set(id,c);return publicClaim(c);
  }
  function arrive(id){
   const c=claims.get(id);if(!c||c.state!=='approaching')return false;
   c.state='waiting';c.prev=tail;if(tail)tail.next=c;else head=c;tail=c;waiting++;return true;
  }
  function callNext(serverId){
   if(serverId===null||serverId===undefined||servers.has(serverId)||!head)return null;
   const c=head;unlink(c);c.state='called';c.server=serverId;servers.set(serverId,c);return publicClaim(c);
  }
  function leaveSpot(id){const c=claims.get(id);if(!c||c.state!=='called'||c.slot===null)return false;freeSpot(c);return true}
  function cancel(id){
   const c=claims.get(id);if(!c)return false;
   if(c.state==='waiting')unlink(c);
   if(c.state==='called')servers.delete(c.server);
   freeSpot(c);claims.delete(id);return true;
  }
  function finish(serverId,id){const c=servers.get(serverId);return !!c&&c.id===id&&cancel(id)}
  function clear(){claims.clear();servers.clear();head=tail=null;waiting=0;free.length=0;for(let i=0;i<slots.length;i++)free.push(i)}
  return Object.freeze({reserve,arrive,callNext,leaveSpot,cancel,finish,clear,claim:id=>claims.has(id)?publicClaim(claims.get(id)):null,
   get capacity(){return slots.length},get freeCount(){return free.length},get waitingCount(){return waiting},get claimedCount(){return claims.size},get busyCount(){return servers.size}});
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkVirtualWaitingZone;
