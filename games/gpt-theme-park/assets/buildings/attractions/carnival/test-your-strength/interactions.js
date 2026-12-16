'use strict';
// Player-specific high striker controls; the existing carnival simulation owns the round.
const ParkStrengthTesterPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
 const id='carnival_strength_tester';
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
    !isRunning()?'Resume the simulation from park view':wallet.money<price?'Wallet balance too low':null,instructions:'Hold left mouse to play · E to start'};
  }
  function walkable(candidate){
   const {game,node}=candidate,sim=getSimulation(),{x,z,rot}=game.build;
   const valid=()=>getSimulation()===sim&&isOpen()&&sim.available(game)&&
    sim.frontageAt(node)?.includes(game)&&game.build.x===x&&game.build.z===z&&game.build.rot===rot;
   if(!valid())return null;
   // Existing 2x5 fenced platform. The public opening faces +Z.
   const space=Play.space({mode:'walkable',frame:game.front,entry:{x:0,y:.20,z:4.35,heading:Math.PI},
    bounds:{minX:-1.74,maxX:1.74,minZ:-1.85,maxZ:4.65},entrance:{halfWidth:1.39},
    obstacles:[{minX:-.65,maxX:.65,minZ:-.96,maxZ:.10},
     {minX:-.25,maxX:.25,minZ:.10,maxZ:1.04}]});
   return {space,valid};
  }
  // The same grip, strike head and side dimensions as the cached mallet mesh.
  function hammerTarget(game){
   const f=game.front,{grip,strike}=carnival.strengthHammer;
   const at=(x,z,y)=>({...carnival.local(f,x,z),y});
   const a=at(grip.x,grip.z,grip.y),b=at(strike.x,strike.z,strike.top+.20);
   return {a,b,segments:[{a,b,radius:.115},
    {a:at(strike.x-.29,strike.z,strike.top+.20),b:at(strike.x+.29,strike.z,strike.top+.20),radius:.24}],
    highlight:{build:game.build,part:'hammer'}};
  }
  function walkTarget(candidate){
   const hitShape=hammerTarget(candidate.game);
   return {...candidate,point:hitShape.b,hitShape,highlight:hitShape.highlight,directPointer:true};
  }
  function space({game,hitShape},pose){
   const f=game.front;
   const entry=hitShape&&pose?{x:(pose.x-f.x)*f.dz-(pose.z-f.z)*f.dx,z:(pose.x-f.x)*f.dx+(pose.z-f.z)*f.dz,y:pose.y-(f.y??0),heading:pose.heading-Math.atan2(f.dx,f.dz),pitch:pose.pitch}:{x:0,y:.20,z:2.25,heading:Math.PI,pitch:-.24};
   return Play.space({mode:'fixed',frame:f,entry,
    look:{yaw:Math.PI/2,minPitch:-Math.PI/3,maxPitch:Math.PI/3}});
  }
  function start(candidate,wallet){
   if(quote(candidate,wallet).reason)return null;
   const {game,node}=candidate,sim=getSimulation(),player=sim.startWalkUp(game,node,isOpen(),wallet,pay,0,true);
   if(!player)return null;
   const {x,z,rot}=game.build;
   const valid=()=>getSimulation()===sim&&isOpen()&&sim.available(game)&&
    sim.frontageAt(node)?.includes(game)&&game.build.x===x&&game.build.z===z&&game.build.rot===rot;
   return {
    valid:()=>!!player.result||valid(),
    input:()=>false,
    pointerTarget(){
     if(player.heldAt!==null||player.strikeAt!==null||!valid())return null;
     return hammerTarget(game);
    },
    pointer(action,hit){
     if(!valid()||(action==='down'&&!hit))return false;
     return sim.strikeInput(game,player,action);
    },
    view:()=>({name,instructions:player.strikeAt!==null?'Strike! · '+Math.round(player.progress*100)+'% power':player.heldAt!==null?'Release at the top of the power bar':'Hold left mouse on the hammer · Release to strike',
     progress:player.strikeAt!==null?player.progress:carnival.strikePower(game,player)}),
    result(){
     if(player.result==='won')return {message:'Bell rung · '+Math.round(player.progress*100)+'% · 1 golden ticket earned',tickets:1};
     if(player.result==='finished')return {message:'Score: '+Math.round(player.progress*100)+'%'};
     if(player.result)return {message:'The attraction closed'};
     return null;
    },
    cancel:()=>sim.leaveWalkUp(game,player)
   };
  }
  return {id,nearby,quote,space,start,walkable,walkTarget};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStrengthTesterPlay;
