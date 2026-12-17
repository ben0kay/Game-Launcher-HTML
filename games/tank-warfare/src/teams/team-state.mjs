import {TEAM_ZONES} from '../environment/building-data.mjs';
import {resetState,step,angleDelta,pose,VEHICLE} from '../drive.mjs?v=9';
export const TEAM_CONFIG=Object.freeze({perTeam:20,physicsHz:20,decisionTicks:10,cellSize:16,spacing:6.8});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createTeamRoster(){
 const slots=[];
 for(const zone of TEAM_ZONES)for(let i=0;i<TEAM_CONFIG.perTeam;i++){
  const col=i%5,row=Math.floor(i/5),x=zone.x+(col-2)*12,z=zone.z+(row-1.5)*12;
  slots.push({id:zone.id+'-'+String(i+1).padStart(2,'0'),team:zone.id,x,z,yaw:zone.yaw,player:zone.id==='blue'&&i===17});
 }
 return slots;
}
export function playerSpawn(){const s=createTeamRoster().find(a=>a.player);return {...resetState(),x:s.x,z:s.z,yaw:s.yaw};}
// Fixed-rate, non-combat roaming. Decisions are staggered, movement reuses
// the existing vehicle integrator. Spatial buckets bound local overlap checks.
export function createTeams(world){
 const roster=createTeamRoster(),agents=[],cells=new Map(),C=TEAM_CONFIG;
 let tick=0,player=null,activeAgent=null;
 const key=(x,z)=>Math.floor(x/C.cellSize)+','+Math.floor(z/C.cellSize);
 function put(a){const k=key(a.x,a.z);a._cell=k;if(!cells.has(k))cells.set(k,new Set());cells.get(k).add(a);}
 function remove(a){const bucket=cells.get(a._cell);if(bucket){bucket.delete(a);if(!bucket.size)cells.delete(a._cell);}}
 function occupied(x,z,r,ignore){
  const cx=Math.floor(x/C.cellSize),cz=Math.floor(z/C.cellSize);
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const a of cells.get((cx+i)+','+(cz+j))||[]){if(a===ignore)continue;if((x-a.x)**2+(z-a.z)**2<(r+C.spacing*.5)**2)return true;}
  return false;
 }
 function reset(p){
  agents.length=0;cells.clear();tick=0;player=p;put(p);
  for(const [i,s] of roster.entries()){if(s.player)continue;const a={...resetState(),...s,prevX:s.x,prevZ:s.z,prevYaw:s.yaw,prevSpeed:0,phase:i,goalIndex:0,goalX:s.x,goalZ:s.z,stuck:0,reverseTicks:0,heading:s.yaw,watchTicks:0,watchX:s.x,watchZ:s.z,recoveries:0,input:{forward:false,reverse:false,left:false,right:false,brake:false}};a.pose=pose(a);a.prevPose=a.pose;agents.push(a);put(a);}
 }
 function choose(a){
  const side=a.team==='blue'?-1:1;
  if(a.goalIndex===0){a.goalIndex++;a.goalX=a.x;a.goalZ=a.z-side*82;return;}
  for(let i=0;i<12;i++){const angle=a.phase*2.399+a.goalIndex++*1.93,x=clamp(Math.cos(angle)*230+(a.phase%5-2)*16,-390,390),z=clamp(side*(80+Math.sin(angle)*205),-390,390);
   if(!world.blocked(x,z,5)&&Math.hypot(x-a.x,z-a.z)>25){a.goalX=x;a.goalZ=z;return;}}
  a.goalX=clamp(a.x+Math.sin(a.yaw)*35,-390,390);a.goalZ=clamp(a.z+Math.cos(a.yaw)*35,-390,390);
 }
 // A local steering choice is refreshed only on scheduled decisions. The
 // inexpensive heading error is refreshed every movement step.
 function plan(a){
  if(a.goalIndex===0||Math.hypot(a.x-a.goalX,a.z-a.goalZ)<12||a.watchTicks>=100){choose(a);a.watchTicks=0;a.watchX=a.x;a.watchZ=a.z;}
  const wanted=Math.atan2(a.goalX-a.x,a.goalZ-a.z);
  let best=-Infinity,heading=wanted;
  for(const offset of [0,.48,-.48,.96,-.96,1.5,-1.5,2.25,-2.25,Math.PI]){
   const h=wanted+offset,fx=Math.sin(h),fz=Math.cos(h);let clearance=0;
   for(const d of [4,8,14]){const x=a.x+fx*d,z=a.z+fz*d;if(world.blocked(x,z,3.4)||occupied(x,z,3.4,a))break;clearance=d;}
   const score=clearance-2.3*Math.abs(offset)-.8*Math.abs(angleDelta(h,a.yaw));
   if(score>best){best=score;heading=h;}
  }
  a.heading=heading;
 }
 function steer(a){
  const d=angleDelta(a.heading,a.yaw),input=a.input;
  if(a.reverseTicks>0){input.forward=false;input.reverse=true;input.left=false;input.right=false;input.brake=false;return;}
  input.reverse=false;input.forward=Math.abs(d)<.48;input.left=d>.07;input.right=d<-.07;input.brake=!input.forward;
 }
 // Dynamic hulls use conservative centre circles for AI motion, rather than
 // counting other vehicles against all three offset probes during a pivot.
 // Static collision remains the shared drive integrator's three probes.
 const collision={blocked:(x,z,r)=>world.blocked(x,z,r)||(r===VEHICLE.radius&&occupied(x,z,3.4,player))};
 const agentCollision={blocked:(x,z,r)=>world.blocked(x,z,r)||(r===VEHICLE.radius&&occupied(x,z,3.4,activeAgent))};
 function updatePlayer(p){if(player!==p){if(player)remove(player);player=p;put(p);}else{const k=key(p.x,p.z);if(k!==p._cell){remove(p);put(p);}}}
 function advance(p){
  updatePlayer(p);tick++;
  for(const a of agents){
   a.prevX=a.x;a.prevZ=a.z;a.prevYaw=a.yaw;a.prevSpeed=a.speed;a.prevPose=a.pose;
   if(a.reverseTicks===0&&(a.goalIndex===0||(tick+a.phase)%C.decisionTicks===0))plan(a);
   steer(a);
   const ox=a.x,oz=a.z;remove(a);activeAgent=a;step(a,a.input,agentCollision,1/C.physicsHz);
   if(a.x!==ox||a.z!==oz||a.yaw!==a.prevYaw)a.pose=pose(a);put(a);
   const moved=Math.hypot(a.x-ox,a.z-oz),turned=Math.abs(angleDelta(a.yaw,a.prevYaw));
   if(moved<.008&&turned<.004)a.stuck++;else a.stuck=0;
   if(Math.hypot(a.x-a.watchX,a.z-a.watchZ)>6){a.watchTicks=0;a.watchX=a.x;a.watchZ=a.z;}else a.watchTicks++;
   if(a.reverseTicks>0){if(--a.reverseTicks===0){choose(a);plan(a);}}
   else if(a.stuck>=18||a.watchTicks>=100){a.recoveries++;a.stuck=0;a.watchTicks=0;a.watchX=a.x;a.watchZ=a.z;a.reverseTicks=18;}

  }
 }
 return {agents,roster,reset,advance,updatePlayer,playerCollision:collision,stats:()=>({blue:C.perTeam,red:C.perTeam,ai:agents.length,tick,recoveries:agents.reduce((n,a)=>n+a.recoveries,0)})};
}
