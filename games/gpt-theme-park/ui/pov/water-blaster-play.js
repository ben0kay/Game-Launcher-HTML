'use strict';

const ParkWaterBlasterPlay=(()=>{
 const id='carnival_water_blaster';
 const station={slot:1,z:.76,y:.15,pitch:-.11};
 const shotsToFill=12;
 function create({model,carnival,getSimulation,isOpen,isRunning,pay}){
  const name=model.items[id].name;
  function nearby(pose){
   const tile={x:Math.floor(pose.x/model.TILE),z:Math.floor(pose.z/model.TILE)};
   if(!model.inside(tile.x,tile.z))return [];
   const node=model.tileKey(tile),candidates=[];
   for(const game of getSimulation().frontageAt(node)??[]){
    if(game.build.id!==id)continue;
    const {front}=game;
    const lateral=(pose.x-front.x)*front.dz-(pose.z-front.z)*front.dx;
    candidates.push({node,game,point:{...carnival.local(front,lateral,front.edge-.45),y:1.6}});
   }
   return candidates;
  }
  function quote({game,node},wallet){
   const price=carnival.price(game),status=getSimulation().walkUpStatus(game,node,isOpen());
   const reason=status==='busy'?'Booth busy':status?'Booth unavailable':
    !isRunning()?'Resume the simulation from park view':wallet.money<price?'Wallet balance too low':null;
   return {name,price,reason,instructions:'E to play'};
  }
  function start(candidate,wallet){
   const {game,node}=candidate,sim=getSimulation();
   if(quote(candidate,wallet).reason)return null;
   const player=sim.startWalkUp(game,node,isOpen(),wallet,pay,station.slot);
   if(!player)return null;
   const {front}=game;
   const position={...carnival.local(front,carnival.stationX(game.width,game.def.capacity,player.slot),station.z),
    y:station.y,heading:Math.atan2(-front.dx,-front.dz),pitch:station.pitch};
   let shots=0;
   return {
    position,
    input(action){
     if(action!=='primary'||!sim.playWalkUp(game,player,(shots+1)/shotsToFill))return false;
     shots++;return true;
    },
    view:()=>({name,instructions:game.time>0?'Tap Space to fill the meter · Esc to leave':'Get ready · Esc to leave',progress:player.progress}),
    result(){
     if(!player.result&&(!isOpen()||!sim.available(game)))sim.leaveWalkUp(game,player,'unavailable');
     if(player.result==='won')return {message:'Target filled · 1 golden ticket earned',tickets:1};
     if(player.result==='finished')return {message:'Time’s up'};
     if(player.result)return {message:'The booth closed'};
     return null;
    },
    cancel:()=>sim.leaveWalkUp(game,player)
   };
  }
  return {id,nearby,quote,start};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkWaterBlasterPlay;
