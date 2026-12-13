'use strict';
const MetroJunctionRules=(function junctionFactory(config,profiles,shape){
 const modes=Object.freeze([{id:"auto",label:"Auto stop"},{id:"yield",label:"Give way"},{id:"all-stop",label:"All-way stop"},{id:"signals",label:"Traffic lights"},{id:"uncontrolled",label:"Uncontrolled"}].map(Object.freeze));
 const key=p=>p.x+","+p.z,turnOrder=["left","straight","right"];
 const dot=(a,b)=>a.x*b.x+a.z*b.z;
 const rank=t=>(t.controlledAccess?10000:0)+(t.lanesForward+t.lanesBackward)*100+t.speedKph;
 function turn(inward,outward){const d=dot(inward,outward),cross=inward.x*outward.z-inward.z*outward.x;return d>.707?"straight":cross<0?"left":"right";}
 function approach(edge,node){
  const atB=key(edge.b)===node.id,t=profiles.type(edge.typeId),p=atB?edge.b:edge.a,q=edge.control||(atB?edge.a:edge.b);
  const dx=q.x-p.x,dz=q.z-p.z,n=Math.hypot(dx,dz);
  if(!n)return null;
  const outward={x:dx/n,z:dz/n},inward={x:-outward.x,z:-outward.z},direction=atB?"forward":"backward";
  const all=profiles.lanes(edge),incoming=all.filter(l=>l.direction===direction).map(l=>({id:l.id,index:l.index,offset:l.offset*(atB?1:-1),turns:[],movements:[]}));
  return {id:node.id+"/"+edge.id,edgeId:edge.id,atB,typeId:t.id,rank:rank(t),outward,inward,incoming,outgoing:all.filter(l=>l.direction!==direction).map(l=>({id:l.id,index:l.index})),lengthMetres:(edge.lengthCells??shape.length(edge))*config.map.cellMetres,control:"priority"};
 }
 function derive(network,node,mode="auto"){
  if(!node||node.edges.size<3)return null;
  const approaches=[...node.edges].map(id=>network.edges.get(id)).filter(Boolean).map(e=>approach(e,node)).filter(Boolean).sort((a,b)=>a.id.localeCompare(b.id));
  const top=Math.max(...approaches.map(a=>a.rank));let major=approaches.filter(a=>a.rank===top);
  // At equal-class T junctions, prefer the opposing through pair.
  if(approaches.length===3&&major.length===3){
   let pair=null,best=-.8;
   for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const d=dot(approaches[i].outward,approaches[j].outward);if(d<best){best=d;pair=[approaches[i],approaches[j]];}}
   if(pair)major=pair;
  }
  const majorIds=new Set(major.map(a=>a.id)),allEqual=major.length===approaches.length;
  const radius=Math.max(...approaches.map(a=>config.totalWidth(config.type(a.typeId))/2))+1;
  const movements=[];
  for(const a of approaches){
   a.control=mode==="signals"?"signal":mode==="uncontrolled"?"uncontrolled":mode==="all-stop"?"stop":allEqual?(mode==="yield"?"yield":"stop"):majorIds.has(a.id)?"priority":mode==="yield"?"yield":"stop";
   a.stopRequired=a.control==="stop";a.yieldRequired=a.control==="stop"||a.control==="yield";
   a.stopDistance=Math.min(radius+1,a.lengthMetres*.6);
   const choices=approaches.filter(b=>b!==a&&b.outgoing.length).map(b=>({b,turn:turn(a.inward,b.outward)}));
   const count=a.incoming.length;
   for(const {b,turn:kind} of choices){
    let eligible;
    if(count<=1)eligible=a.incoming;
    else if(kind==="left")eligible=a.incoming.slice(0,1);
    else if(kind==="right")eligible=a.incoming.slice(-1);
    else if(count===2){eligible=a.incoming.filter((l,i)=>i===0?!choices.some(c=>c.turn==="left"):!choices.some(c=>c.turn==="right"));if(!eligible.length)eligible=a.incoming;}
    else eligible=a.incoming.slice(1,-1);
    for(const lane of eligible){
     if(!lane.turns.includes(kind))lane.turns.push(kind);
     const dest=b.outgoing[Math.min(kind==="left"?0:kind==="right"?b.outgoing.length-1:lane.index,b.outgoing.length-1)];
     const movement={id:lane.id+">"+dest.id,fromLaneId:lane.id,toLaneId:dest.id,fromApproachId:a.id,toApproachId:b.id,turn:kind};
     lane.movements.push(movement.id);movements.push(movement);
    }
   }
   for(const lane of a.incoming)lane.turns.sort((a,b)=>turnOrder.indexOf(a)-turnOrder.indexOf(b));
  }
  // Conservative future signal plan: one approach at a time, never a
  // simultaneous cross-traffic green. Vehicle admission still checks occupancy.
  const signalPhases=mode==="signals"?approaches.filter(a=>a.incoming.length).map(a=>({approachId:a.id,movementIds:movements.filter(m=>m.fromApproachId===a.id).map(m=>m.id),greenSeconds:12,amberSeconds:3,allRedSeconds:2})):[];
  return {id:node.id,x:node.x,z:node.z,mode,radius,approaches,movements,signalPhases};
 }
 function admission(junction,movementId,state={}){
  const movement=junction?.movements.find(m=>m.id===movementId);
  if(!movement)return {allowed:false,reason:"invalid-movement"};
  const a=junction.approaches.find(a=>a.id===movement.fromApproachId);
  if(a.stopRequired&&!state.stopped)return {allowed:false,reason:"full-stop-required"};
  if(a.control==="signal"&&!state.greenMovementIds?.includes(movementId))return {allowed:false,reason:"signal-red"};
  // Fail closed until the future conflict/priority and downstream systems supply clearance.
  if(state.conflictsClear!==true||state.exitClear!==true)return {allowed:false,reason:"waiting-for-clearance"};
  if(a.yieldRequired&&state.priorityClear!==true)return {allowed:false,reason:"yield-to-priority"};
  return {allowed:true,reason:"clear"};
 }
 return {modes,derive,admission};
})(MetroConfig,MetroRoadProfiles,MetroRoadShape);
