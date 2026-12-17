import {TEAM_ZONES,inSpawnZone} from '../environment/building-data.mjs';
import {resetState,step,angleDelta,pose} from '../drive.mjs?v=9';
export const TEAM_CONFIG=Object.freeze({perTeam:20,physicsHz:20,decisionTicks:10,cellSize:16,spacing:5.4});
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
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const a of cells.get((cx+i)+','+(cz+j))||[]){if(a===ignore)continue;if(Math.hypot(x-a.x,z-a.z)<r+C.spacing*.5)return true;}
  return false;
 }
 function reset(p){
  agents.length=0;cells.clear();tick=0;player=p;put(p);
  for(const [i,s] of roster.entries()){if(s.player)continue;const a={...resetState(),...s,prevX:s.x,prevZ:s.z,prevYaw:s.yaw,prevSpeed:0,phase:i,goalIndex:0,goalX:s.x,goalZ:s.z,stuck:0,reverseTicks:0,turnSign:i%2?1:-1,input:{forward:false,reverse:false,left:false,right:false,brake:false}};a.pose=pose(a);a.prevPose=a.pose;agents.push(a);put(a);}
 }
 function choose(a){
  // Distinct deterministic loops around the fictional range; no targeting.
  const side=a.team==='blue'?-1:1,angle=a.phase*2.399+a.goalIndex*1.93;
  if(a.goalIndex===0){a.goalIndex++;a.goalX=a.x;a.goalZ=a.z-side*82;return;}
  a.goalIndex++;a.goalX=clamp(Math.cos(angle)*230+(a.phase%5-2)*16,-390,390);
  a.goalZ=clamp(side*(80+Math.sin(angle)*205),-390,390);
 }
 function decide(a){
  if(a.goalIndex===0||Math.hypot(a.x-a.goalX,a.z-a.goalZ)<12||a.stuck>65){choose(a);a.stuck=0;}
  const desired=Math.atan2(a.goalX-a.x,a.goalZ-a.z),d=angleDelta(desired,a.yaw);
  const input=a.input;input.reverse=a.reverseTicks>0;input.forward=!input.reverse&&Math.abs(d)<.85;input.left=input.reverse?a.turnSign>0:d>.12;input.right=input.reverse?a.turnSign<0:d<-.12;input.brake=false;
 }
 const collision={blocked:(x,z,r)=>world.blocked(x,z,r)||occupied(x,z,r,player)};
 const agentCollision={blocked:(x,z,r)=>world.blocked(x,z,r)||occupied(x,z,r,activeAgent)};
 function updatePlayer(p){if(player!==p){if(player)remove(player);player=p;put(p);}else{const k=key(p.x,p.z);if(k!==p._cell){remove(p);put(p);}}}
 function advance(p){
  updatePlayer(p);tick++;
  for(const a of agents){
   a.prevX=a.x;a.prevZ=a.z;a.prevYaw=a.yaw;a.prevSpeed=a.speed;a.prevPose=a.pose;
   if(a.goalIndex===0||(tick+a.phase)%C.decisionTicks===0)decide(a);
   const moving=a.input.forward||a.input.reverse;
   if(a.reverseTicks>0){a.reverseTicks--;a.input.forward=false;a.input.reverse=true;a.input.left=a.turnSign>0;a.input.right=a.turnSign<0;if(a.reverseTicks===0)decide(a);}
   const ox=a.x,oz=a.z;remove(a);
   activeAgent=a;step(a,a.input,agentCollision,1/C.physicsHz);if(a.x!==ox||a.z!==oz||a.yaw!==a.prevYaw)a.pose=pose(a);put(a);
   if(moving&&Math.hypot(a.x-ox,a.z-oz)<.012){a.stuck++;if(a.stuck%18===0){a.reverseTicks=16;a.turnSign*=-1;}}
   else a.stuck=Math.max(0,a.stuck-1);
  }
 }
 return {agents,roster,reset,advance,updatePlayer,playerCollision:collision,stats:()=>({blue:20,red:20,ai:agents.length,tick})};
}
