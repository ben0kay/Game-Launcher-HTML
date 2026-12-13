'use strict';
const MetroTrafficRouting=(function routingFactory(config,profiles){
 const key=p=>p.x+","+p.z,limit=config.traffic.searchLimit;
 class Router{
  constructor(network,rng=Math.random){this.network=network;this.rng=rng;this.cache=new WeakMap();this.lastSearch=0;}
  lanes(edge){let a=this.cache.get(edge);if(!a){a=profiles.lanes(edge).map(l=>({...l,edgeId:edge.id,edge,fromId:key(l.from),toId:key(l.to)}));this.cache.set(edge,a);}return a;}
  outgoing(nodeId){const result=[];for(const id of this.network.nodes.get(nodeId)?.edges||[]){const e=this.network.edges.get(id);if(e)for(const l of this.lanes(e))if(l.fromId===nodeId)result.push(l);}return result;}
  next(lane,allowUTurn=false){
   const n=this.network.nodes.get(lane.toId);if(!n)return [];
   const j=this.network.junctions.get(n.id),out=this.outgoing(n.id);
   if(j){const permitted=new Set(j.movements.filter(m=>m.fromLaneId===lane.id).map(m=>m.toLaneId));return out.filter(l=>permitted.has(l.id));}
   if(n.edges.size===1)return allowUTurn?out.filter(l=>l.edgeId===lane.edgeId):[];
   return out.filter(l=>l.edgeId!==lane.edgeId);
  }
  search(starts,goal,allowUTurn=false){
   const queue=[],parents=new Map(),ends=[];
   for(const l of starts){if(!parents.has(l.id)){queue.push(l);parents.set(l.id,null);}}
   let i=0;
   for(;i<queue.length&&i<limit;i++){
    const l=queue[i];if(goal(l)){ends.push(l);if(allowUTurn)break;}
    for(const next of this.next(l,allowUTurn)){if(parents.has(next.id)||queue.length>=limit)continue;parents.set(next.id,l);queue.push(next);}
   }
   this.lastSearch+=Math.min(i+1,queue.length);
   const path=l=>{const out=[];for(let p=l;p;p=parents.get(p.id))out.push(p);return out.reverse();};
   return {ends,path};
  }
  trip(portal){
   this.lastSearch=0;
   const starts=this.outgoing(portal.boundaryNodeId),out=this.search(starts,l=>l.toId!==portal.boundaryNodeId&&this.network.nodes.get(l.toId)?.edges.size===1);
   // Try a bounded selection of different reachable dead ends; do not
   // spawn a trip unless a legal return path to the portal also exists.
   const candidates=out.ends.slice();for(let attempt=0;attempt<Math.min(4,out.ends.length)&&candidates.length;attempt++){
    const i=Math.min(candidates.length-1,Math.floor(this.rng()*candidates.length)),end=candidates.splice(i,1)[0];
    const back=this.search(this.next(end,true),l=>l.toId===portal.boundaryNodeId,true);
    if(back.ends.length)return [...out.path(end),...back.path(back.ends[0])];
   }
   return null;
  }
 }
 return {Router,key};
})(MetroConfig,MetroRoadProfiles);
