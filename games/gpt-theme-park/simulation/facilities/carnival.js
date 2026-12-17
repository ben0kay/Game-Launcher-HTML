'use strict';

// Walk-up games use the public path graph. A waiting slot is claimed before
// travel and retained until boarding, cancellation or a reservation timeout.
const ParkCarnival=(()=>{
 const Policy=typeof ParkRecreationPolicy!=='undefined'?ParkRecreationPolicy:require('../visitors/recreation-policy.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const {center}=Movement;
 const local=(f,x,z)=>({x:f.x+f.dz*x+f.dx*z,z:f.z-f.dx*x+f.dz*z});
 const price=g=>M.guestPrice(g.build)??g.def.price;
 const limit=g=>g.build.waitLimit??g.def.waitLimit;
 const condition=g=>g.build.condition??100;
 const {walk}=Movement;
 // Shared authored high-striker anchors and manual round timings (simulation seconds).
 const strengthHammer=Object.freeze({grip:Object.freeze({x:0,z:.72,y:1.18}),strike:Object.freeze({x:0,z:-.42,top:.49})});
 const strikeImpactSeconds=.24,strikeResultSeconds=1.8,strikeTimeout=20;
 function strikePower(game,player){
  if(!player?.manualStrike||player.heldAt==null)return 0;
  const phase=Math.max(0,game.time-player.heldAt)%2.4/1.2;
  return phase<=1?phase:2-phase;
 }
 function create(random=Math.random,staffCount=()=>0,getMechanics){
  let games=new Map(),frontages=null,plazas,net;
  const requests=new Map();
  const available=g=>M.operationalAvailable(g.build,!!g.ready,true)&&staffCount(g.build)>=g.def.staffRequired;

  function finishWalk(person,key){
   Object.assign(person,center(key),{node:key,target:null,previous:-1,stage:'wandering',carnivalId:null,turnWait:0});
  }
  function cancel(entry){
   const person=entry.person;
   requests.delete(person);
   if(person.stage==='headingCarnival'){
    person.stage='wandering';
   }
   person.carnivalId=null;
   person.carnivalCooldown=8;
  }
  function sync(builds,network){
   net=network;
   const next=new Map();
   plazas=new Set(builds.filter(b=>b.id==='plaza').map(M.tileKey));
   for(const build of builds){
    const def=M.items[build.id]?.carnival;
    if(!def)continue;
    const id=M.ownerKey(build),front=M.shopFront(build),old=games.get(id);
    const frontage=M.frontageTiles(front),width=frontage.length;
    // Keep the chosen outlet for existing reservations and physical guests.
    const occupied=old?.build===build&&(old.waiting.length||old.players.length||old.exiting.length);
    const access=M.sharedAccess(build,net,key=>plazas.has(key),occupied?old.entry:null);
    const entry=access?.entry??null;
    const game=old?.build===build?old:{id,waiting:[],players:[],exiting:[],time:0,load:0,flash:0,winner:-1,sessions:build.carnivalSessions??0,revenue:build.carnivalRevenue??0};
    Object.assign(game,{build,def,front,width,entry,ready:entry!==null&&!M.constructing(build),route:entry===null?null:RouteChoice.routeMap(net,entry,game.route)});
    next.set(id,game);
    const player=game.players[0];
    if(player?.walkUp&&(!connectedPlaza(player.node)||!frontage.some(tile=>M.inside(tile.x,tile.z)&&M.tileKey(tile)===player.node))){
     leaveWalkUp(game,player,'unavailable');
    }
   }
   for(const [id,game] of games){
    if(next.get(id)===game)continue;
    for(const entry of game.waiting)cancel(entry);
    if(game.players[0]?.walkUp)leaveWalkUp(game,game.players[0],'unavailable');
   }
   games=next;frontages=null;
  }
  function connectedPlaza(key){return plazas.has(key)&&net.distance[key]>=0}
  function frontageAt(node){
   if(!plazas||!connectedPlaza(node))return undefined;
   if(!frontages){
    frontages=new Map();
    for(const game of games.values()){
     for(const tile of M.sharedFrontageTiles(game.build)){
      if(!M.inside(tile.x,tile.z))continue;
      const key=M.tileKey(tile);
      if(!connectedPlaza(key))continue;
      if(!frontages.has(key))frontages.set(key,[]);
      frontages.get(key).push(game);
     }
    }
   }
   return frontages.get(node);
  }
  function reachable(person,g){
   const node=person.target??person.node;
   return node!==null&&(node===g.entry||g.route?.[node]>=0);
  }
  function qualifies(person,g){
   return person.inside&&person.stage==='wandering'&&!(person.carnivalCooldown>0)&&M.priceVisitAllowed(person,g.build)&&reachable(person,g);
  }
  function candidatesFor(leader){
   if(!games.size||!leader.inside||leader.stage!=='wandering'||leader.carnivalCooldown>0)return [];
   getMechanics?.()?.count('visitor.carnival-candidates',games.size);
   return [...games.values()].filter(g=>available(g)&&g.waiting.length<limit(g)&&qualifies(leader,g));
  }
  const appealFor=(leader,g)=>g.def.appeal.reduce((sum,tag)=>sum+Math.min(1,Math.max(0,leader.personality?.[tag]??(tag==='competitive'?leader.personality?.activity??0:0))),0)/Math.max(1,g.def.appeal.length);
  function recreationOffer(leader){
   const pool=candidatesFor(leader);let appeal=0;
   for(const game of pool)appeal=Math.max(appeal,appealFor(leader,game)*Math.min(1,leader.money/Math.max(1,game.def.price*2)));
   return appeal>0?{pool,appeal}:null;
  }
  function chooseRecreation(leader,offer,guests){
   const game=Policy.weighted(offer.pool,g=>appealFor(leader,g),random);
   return !!game&&reserveParty(leader,game,guests);
  }
  function reserve(leader,guests,optional=false){
   const candidates=candidatesFor(leader);
   if(!candidates.length)return false;
   const personality=leader.personality;
   const appeal=g=>1+g.def.appeal.reduce((sum,tag)=>sum+(personality?.[tag]??(tag==='competitive'?personality?.activity??0:0)),0)/g.def.appeal.length;
   let pick=random()*candidates.reduce((sum,g)=>sum+appeal(g),0);
   const game=candidates.find(g=>(pick-=appeal(g))<0)||candidates.at(-1);
   const budget=Math.min(1,leader.money/Math.max(1,game.def.price*2));
   if(optional&&random()>=(.19+.38*(appeal(game)-1))*budget)return false;
   return reserveParty(leader,game,guests);
  }
  function reserveParty(leader,game,guests){
   const room=Math.min(game.def.capacity,limit(game)-game.waiting.length);
   if(room<=0)return false;
   // Capture the group at the original path node before admission mutates the leader.
   const party=[leader],node=leader.target??leader.node;
   if(leader.family&&leader.groupId!=null){
    for(const guest of guests){
     if(party.length>=room)break;
     if(guest!==leader&&guest.groupId===leader.groupId&&(guest.target??guest.node)===node&&qualifies(guest,game))party.push(guest);
    }
   }
   if(!reserveAt(leader,game,leader.id))return false;
   for(let i=1;i<party.length;i++)reserveAt(party[i],game,leader.id);
   return true;
  }
  function reserveAt(person,game,party=person.id){
   if(requests.has(person)||!available(game)||game.waiting.length>=limit(game)||!qualifies(person,game))return false;
   const booking={person,party,game,remaining:32,arrival:false,settled:false};
   game.waiting.push(booking);requests.set(person,booking);
   person.carnivalId=game.id;person.stage='headingCarnival';person.thought='carnivalWait';
   if(person.target==null)return advance(person);
   return true;
  }
  function cancelWaiting(person,game){
   const entry=requests.get(person),index=game.waiting.indexOf(entry);
   if(index<0)return false;
   game.waiting.splice(index,1);
   if(entry.arrival)sendOut(game,person);
   else cancel(entry);
   return true;
  }
  function canContinue(person){
   const game=requests.get(person)?.game;
   return !!game&&available(game)&&reachable(person,game);
  }
  function advance(person,mechanics){
   const request=requests.get(person),game=request?.game;
   if(!game||!available(game)||!reachable(person,game)){
    if(request){game.waiting.splice(game.waiting.indexOf(request),1);cancel(request);}
    else{person.stage='wandering';person.carnivalId=null;}
    return false;
   }
   if(person.node===game.entry){
    if(!request.arrival){
     const fee=price(game),tolerance=M.priceTolerance(person),priceMark=mechanics?.mark(),decision=M.purchaseDecision(person,game.build,random,null,fee,tolerance);
     mechanics?.end('visitor.price',priceMark);
     if(mechanics)mechanics.count(decision==='accepted'?'visitor.price-accepted':decision==='unaffordable'?'visitor.price-unaffordable':'visitor.price-refused');
     if(decision!=='accepted'){
      M.rememberPriceRefusal(person,game.build,decision);
      game.waiting.splice(game.waiting.indexOf(request),1);cancel(request);
      Needs.priceFeedback(person,'tooExpensive',M,game.build,fee,tolerance,decision);return false;
     }
     request.quote=fee;request.valueTolerance=tolerance;
    }
    request.arrival=true;person.stage='carnivalWait';person.target=null;return true;
   }
   person.target=game.route[person.node];
   return true;
  }
  function sendOut(game,person){
   requests.delete(person);
   person.stage='carnivalExit';person.carnivalCooldown=Math.max(person.carnivalCooldown??0,8);
   game.exiting.push(person);
  }
  function boardVisitors(game,entries,pay,slots){
   const individual=game.def.scoreTarget!==undefined;
   const rates=entries.map(()=>individual ? .25+random()*.75 : .62+random()*.38),fastest=individual?1:Math.max(...rates);
   return entries.map(({person,quote:cost,valueTolerance},index)=>{const slot=slots?slots[index]:index;person.money=M.roundGuestMoney(person.money-cost);if(cost)pay(cost);
    game.revenue=M.roundGuestMoney(game.revenue+cost);game.build.carnivalRevenue=game.revenue;requests.delete(person);
    person.stage='carnivalPlay';person.thought='carnivalPlay';
    return {person,slot,paidPrice:cost,valueTolerance,rate:rates[index]/fastest,progress:0,settled:false};
   });
  }
  function begin(game,entries,pay){
   game.time=0;game.flash=0;game.winner=-1;
   if(game.def.scoreTarget!==undefined)game.resultScore=0;
   game.players=boardVisitors(game,entries,pay);
  }
  // A travelling reservation is not physical occupancy.
  // Join a shared round before its clock starts, never mid-race.
  function walkUpSlot(game,preferred=0){
   const occupied=slot=>game.players.some(p=>p.slot===slot);
   if(Number.isInteger(preferred)&&preferred>=0&&preferred<game.def.capacity&&!occupied(preferred))return preferred;
   for(let slot=0;slot<game.def.capacity;slot++)if(!occupied(slot))return slot;
   return null;
  }
  function walkUpStatus(game,node,parkOpen){
   if(!parkOpen||games.get(game.id)!==game||!available(game))return 'closed';
   if(!frontageAt(node)?.includes(game))return 'access';
   if(game.players.some(p=>p.walkUp)||game.players.length&&(game.time>0||game.def.capacity===1))return 'playing';
   if(game.exiting.length)return 'leaving';
   if(game.flash>0)return 'result';
   if(game.players.length>=game.def.capacity)return 'full';
   const arrived=game.waiting.reduce((n,e)=>n+(e.arrival?1:0),0);
   if(game.players.length+arrived>=game.def.capacity)return 'waiting';
   return null;
  }
  function startWalkUp(game,node,parkOpen,wallet,pay,slot,manualStrike=false){
   if(walkUpStatus(game,node,parkOpen)||!Number.isInteger(slot)||slot<0||slot>=game.def.capacity||
    game.players.some(p=>p.slot===slot))return null;
   const cost=price(game);
   if(!wallet.spend(cost))return null;
   const player={walkUp:true,node,slot,progress:0,settled:true,result:null};
   if(game.def.scoreTarget!==undefined){player.rate=0;game.resultScore=0;}
   if(manualStrike&&game.def.scoreTarget!==undefined){player.manualStrike=true;player.heldAt=null;player.strikeAt=null;}
   // Keep the human first for the existing walk-up lifecycle.
   game.players.unshift(player);game.time=0;game.load=0;game.winner=-1;
   game.revenue=M.roundGuestMoney(game.revenue+cost);game.build.carnivalRevenue=game.revenue;
   if(cost)pay(cost);
   if(game.def.capacity>1){
    const arrived=game.waiting.filter(e=>e.arrival);
    if(arrived.length){
     const slots=[];
     for(let k=0;k<game.def.capacity&&slots.length<arrived.length;k++)
      if(!game.players.some(p=>p.slot===k))slots.push(k);
     // The capacity check reserved room for every physically arrived guest.
     game.waiting=game.waiting.filter(e=>!e.arrival);
     game.players.push(...boardVisitors(game,arrived,pay,slots));
    }
   }
   return player;
  }
  function playWalkUp(game,player,progress){
   if(game.players[0]!==player||!player.walkUp||player.manualStrike||!(game.time>0)||!Number.isFinite(progress))return false;
   player.progress=Math.min(1,Math.max(player.progress,progress));
   if(game.def.scoreTarget!==undefined)player.rate=player.progress;
   return true;
  }
  function strikeInput(game,player,action){
   if(game.players[0]!==player||!player.manualStrike||player.strikeAt!==null)return false;
   if(action==='down'&&player.heldAt===null){player.heldAt=game.time;return true;}
   if(action==='cancel'&&player.heldAt!==null){player.heldAt=null;return true;}
   if(action==='up'&&player.heldAt!==null){
    player.progress=player.rate=strikePower(game,player);player.heldAt=null;player.strikeAt=game.time;return true;
   }
   return false;
  }
  function leaveWalkUp(game,player,result='cancelled'){
   if(!player?.walkUp||game.players[0]!==player)return false;
   player.result=result;game.players.shift();
   if(!game.players.length)game.time=0;
   return true;
  }
  function recordRound(game,winner){
   game.winner=winner?.slot??-1;game.flash=2;game.sessions++;game.build.carnivalSessions=game.sessions;
   game.build.condition=Math.max(0,condition(game)-.005);
  }
  function finishVisitors(game,walkUp=null){
   const {def}=game,individual=def.scoreTarget!==undefined;
   let best=null;
   for(const p of game.players)if(!p.walkUp&&(!best||p.rate>best.rate))best=p;
   // Preserve the NPC race duration. A human who fills the meter by the
   // deadline wins; otherwise the fastest NPC wins.
   const winner=walkUp?.progress>=1?walkUp:individual&&best&&best.rate<def.scoreTarget?null:best;
   if(individual&&best)game.resultScore=best.rate;
   recordRound(game,winner);
   for(const p of game.players){
    if(p.walkUp){p.result=p===winner?'won':winner?'lost':'finished';continue;}
    Needs.relieve(p.person,'stamina',-def.staminaCost);
    Needs.applyEvent(p.person,{moodBonus:def.enjoyment+(p===winner?def.winBonus:0),visitRelief:6},{kind:p===winner?'carnivalWin':'carnival',subject:M.items[game.build.id]?.name});
    p.person.carnivalCooldown=24;p.person.thought=p===winner?'carnivalWin':'enjoyed';
    sendOut(game,p.person);
    Needs.priceFeedback(p.person,'goodValue',M,game.build,p.paidPrice,p.valueTolerance);
   }
   game.players=[];
   if(walkUp){game.time=0;if(!winner)game.flash=0;}
  }
  function tick(dt,pay,parkOpen=true){
   for(const game of games.values()){
    const {def,front}=game;
    game.flash=Math.max(0,game.flash-dt);
    const accepts=parkOpen&&available(game);
    for(let i=game.waiting.length-1;i>=0;i--){
     const entry=game.waiting[i],person=entry.person;
     entry.remaining-=dt;
     if(!accepts||(entry.arrival&&(!Number.isFinite(person.money)||person.money<entry.quote))||(!entry.arrival&&(entry.remaining<=0||person.stage!=='headingCarnival'||!reachable(person,game)))){
      game.waiting.splice(i,1);
      if(entry.arrival)sendOut(game,person);else cancel(entry);
     }
    }
    for(let i=0;i<game.waiting.length;i++){
     const e=game.waiting[i];
     if(e.arrival)e.settled=walk(e.person,local(front,(i%4-1.5)*.78,front.edge-.48-Math.floor(i/4)*.52),dt);
    }
    const player=game.players[0];
    if(player?.walkUp&&!accepts)leaveWalkUp(game,player,'unavailable');
    if(game.players.length){
     let seated=true;
     for(const p of game.players){
      if(p.walkUp)continue;
      const position=local(front,stationX(game.width,def.capacity,p.slot),.56);
      if(!p.settled)p.settled=walk(p.person,position,dt);
      if(p.settled)p.person.heading=Math.atan2(-front.dx,-front.dz);
      seated&&=p.settled;
     }
     if(seated){
      game.time+=dt;
      for(const p of game.players)if(!p.walkUp)p.progress=Math.min(1,game.time/def.seconds*p.rate);
      const roundPlayer=game.players[0],manual=roundPlayer.manualStrike;
      const finished=manual?(roundPlayer.strikeAt===null?game.time>=strikeTimeout:game.time-roundPlayer.strikeAt>=strikeResultSeconds):game.time>=def.seconds-1e-6;
      if(finished){
       if(roundPlayer.walkUp&&def.scoreTarget!==undefined){
        const won=(!manual||roundPlayer.strikeAt!==null)&&roundPlayer.progress>=def.scoreTarget;
        game.resultScore=roundPlayer.progress;
        recordRound(game,won?roundPlayer:null);
        leaveWalkUp(game,roundPlayer,won?'won':'finished');
       }else finishVisitors(game,roundPlayer.walkUp?roundPlayer:null);
      }
     }
    }else if(accepts&&game.flash<=0){
     const ready=game.waiting.filter(e=>e.settled);
     game.load=ready.length?game.load+dt:0;
     const parties=new Map();
     for(const entry of game.waiting){
      if(!parties.has(entry.party))parties.set(entry.party,[]);
      parties.get(entry.party).push(entry);
     }
     const entries=[];
     for(const party of parties.values()){
      const settled=party.filter(entry=>entry.settled);
      if((settled.length===party.length||game.load>=6)&&settled.length<=def.capacity-entries.length)entries.push(...settled);
     }
     if(entries.length&&(entries.length>=def.capacity||game.load>=3)){
      game.waiting=game.waiting.filter(e=>!entries.includes(e));game.load=0;
      begin(game,entries,pay);
     }
    }
    for(let i=game.exiting.length-1;i>=0;i--){
     const person=game.exiting[i];
     if(!walk(person,center(game.entry),dt))continue;
     finishWalk(person,game.entry);game.exiting.splice(i,1);
    }
    game.evacuating=M.isDown(game.build)&&!!(game.players.length||game.exiting.length||game.waiting.some(e=>e.arrival));
   }
  }
  function protects(build,alternateNet){
   for(const game of games.values()){
    const present=game.players.length||game.exiting.length||game.waiting.some(e=>e.arrival);
    if(present&&(game.build===build||(alternateNet&&alternateNet.distance[game.entry]<0)))return true;
   }
   return false;
  }
  function service(game,state){
   const cost=M.repairCost(game.build);
   if(game.players.length||condition(game)>=100||state.cash<cost)return false;
   return M.repairBuilding(game.build,state);
  }
  return {sync,walkUpStatus,walkUpSlot,startWalkUp,playWalkUp,strikeInput,leaveWalkUp,frontageAt,reserve,recreationOffer,chooseRecreation,recreationWeight:appealFor,reserveAt,cancelWaiting,qualifies,advance,canContinue,tick,protects,available,service,get games(){return games}};
 }
 const walkUpReason=status=>({playing:'Round in progress',full:'All stations occupied',waiting:'Visitors already waiting',leaving:'Visitors leaving the attraction',result:'Waiting for previous round to finish',closed:'Attraction closed or unavailable',access:'No connected entrance'})[status]??(status?'Attraction unavailable':null);
 const stationX=(width,capacity,slot)=>(slot-(capacity-1)/2)*(width*1.65/capacity);
 return {create,walkUpReason,stationX,local,price,limit,condition,strengthHammer,strikePower,strikeImpactSeconds,strikeResultSeconds};
})();
if(typeof module!=='undefined')module.exports=ParkCarnival;
