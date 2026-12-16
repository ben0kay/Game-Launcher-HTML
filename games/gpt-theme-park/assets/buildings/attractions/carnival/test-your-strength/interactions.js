'use strict';
// Player-specific high striker controls; the existing carnival simulation owns the round.
const ParkStrengthTesterPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
 const id='carnival_strength_tester';
 const timing=game=>Math.max(0,1-Math.abs(game.time/game.def.seconds-.30)/.30);
 function create({model,carnival,getSimulation,isOpen,isRunning,pay}){
  const name=model.items[id].name;
  function nearby(pose){
   const tile={x:Math.floor(pose.x/model.TILE),z:Math.floor(pose.z/model.TILE)};
   if(!model.inside(tile.x,tile.z))return [];
   const node=model.tileKey(tile);
   return (getSimulation().frontageAt(node)??[]).filter(game=>game.build.id===id).map(game=>{
    const f=game.front,lateral=(pose.x-f.x)*f.dz-(pose.z-f.z)*f.dx;
    return {node,game,point:{...carnival.local(f,lateral,f.edge-.35),y:1.6}};
   });
  }
  function quote({game,node},wallet){
   const price=carnival.price(game),status=getSimulation().walkUpStatus(game,node,isOpen());
   return {name,price,reason:status==='busy'?'Attraction busy':status?'Attraction unavailable':
    !isRunning()?'Resume the simulation from park view':wallet.money<price?'Wallet balance too low':null,instructions:'E to play'};
  }
  function space({game}){
   return Play.space({mode:'fixed',frame:game.front,entry:{x:0,y:.20,z:1.65,heading:Math.PI,pitch:0},
    look:{yaw:Math.PI/2,minPitch:-Math.PI/3,maxPitch:Math.PI/3}});
  }
  function start(candidate,wallet){
   if(quote(candidate,wallet).reason)return null;
   const {game,node}=candidate,sim=getSimulation(),player=sim.startWalkUp(game,node,isOpen(),wallet,pay,0);
   if(!player)return null;
   const {x,z,rot}=game.build;
   let struck=false;
   const valid=()=>getSimulation()===sim&&isOpen()&&sim.available(game)&&
    sim.frontageAt(node)?.includes(game)&&game.build.x===x&&game.build.z===z&&game.build.rot===rot;
   return {
    valid:()=>!!player.result||valid(),
    input(action){
     if(action!=='primary'||struck||!valid()||!sim.playWalkUp(game,player,timing(game)))return false;
     struck=true;return true;
    },
    view:()=>({name,instructions:struck?'Strike recorded · Wait for the bell':game.time>0?'Press Space when the meter is full · One strike':'Get ready · Esc to leave',
     progress:struck?player.progress:timing(game)}),
    result(){
     if(player.result==='won')return {message:'Bell rung · 1 golden ticket earned',tickets:1};
     if(player.result==='finished')return {message:'Score: '+Math.round(player.progress*100)+'%'};
     if(player.result)return {message:'The attraction closed'};
     return null;
    },
    cancel:()=>sim.leaveWalkUp(game,player)
   };
  }
  return {id,nearby,quote,space,start};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStrengthTesterPlay;
