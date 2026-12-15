'use strict';

// One-level physical attachments. Persistent IDs are independent of tile keys.
const ParkLinkedBuildings=(()=>{
 const Requirements=typeof ParkRequirements!=='undefined'?ParkRequirements:require('../progression/requirements.js');
 const empty=Object.freeze([]);
 const neutral=Object.freeze({});
 const validId=id=>Number.isSafeInteger(id)&&id>0;
 function adjacent(a,b){
  const overlap=(x,w,y,v)=>x<y+v&&y<x+w;
  return ((a.x+a.w===b.x||b.x+b.w===a.x)&&overlap(a.z,a.h,b.z,b.h))||
   ((a.z+a.h===b.z||b.z+b.h===a.z)&&overlap(a.x,a.w,b.x,b.w));
 }
 function create({items,footprint,constructing,validateEffects,blocksFrontage,researchDefinitions={}}){
  const parents=new Map(),layouts=new WeakMap(),effects=new WeakMap(),links=new WeakMap(),researchRules=new Map();
  const known={research:new Set(Object.keys(researchDefinitions)),milestone:new Set()};
  for(const item of Object.values(items)){
   const def=item.linkedAddon;
   if(!def)continue;
   if(!Array.isArray(def.parents)||!def.parents.length||new Set(def.parents).size!==def.parents.length||
      !Number.isSafeInteger(def.limit)||def.limit<1||def.limit>16||item.catalogueOrder!==undefined||item.catalogueGroup!==undefined||
      item.ride||item.track||item.coasterProfile||item.ports||item.staffWelfare||item.staffRest||item.service||
      item.shop||item.amenity||item.carnival||item.recruitment||item.cat==='paths'||item.cat==='scenery'||!!item.capabilities?.placement||
      !!item.capabilities?.access)
    throw Error('Invalid linked add-on '+item.id);
   if(def.research!==undefined){
    if(typeof def.research!=='string'||!Object.hasOwn(researchDefinitions,def.research)||researchDefinitions[def.research].acquisitionFee!==undefined||researchDefinitions[def.research].purchaseRequirements!==undefined)
     throw Error('Invalid research-only linked add-on discovery: '+item.id);
    researchRules.set(item.id,Requirements.compile('research:'+def.research,known,item.id));
   }
   for(const id of def.parents){
    const parent=items[id];
    if(!parent||parent.linkedAddon||parent.cat==='paths'||parent.cat==='scenery'||parent.capabilities?.placement==='landPurchase')
     throw Error('Invalid parent for '+item.id);
    if(!parents.has(id))parents.set(id,[]);
    parents.get(id).push(item);
   }
   validateEffects(item.id,def.parents,def.stats??{});
  }
  const rect=b=>footprint(b.id,b.x,b.z,b.rot);
  function refresh(group){
   const stats={};
   for(let i=1;i<group.length;i++){
    const child=group[i];
    if(constructing(child))continue;
    for(const [key,value] of Object.entries(items[child.id].linkedAddon.stats??{}))stats[key]=(stats[key]??1)*value;
   }
   effects.set(group[0],Object.freeze(stats));
  }
  function sync(builds){
   let index=layouts.get(builds);
   if(index)return index;
   const roots=new Map(),groups=new Map(),members=new Map(),counts=new Map();
   let max=0;
   for(const b of builds){
    if(b.addonGroup===undefined)continue;
    if(!validId(b.addonGroup)||roots.has(b.addonGroup)||!parents.has(b.id)||b.addonParent!==undefined)return null;
    roots.set(b.addonGroup,b);max=Math.max(max,b.addonGroup);
   }
   for(const b of builds){
    const def=items[b.id]?.linkedAddon;
    if(!def&&b.addonParent===undefined)continue;
    const root=roots.get(b.addonParent);
    if(!root||!def?.parents.includes(root.id)||(!adjacent(rect(root),rect(b))||blocksFrontage(root,rect(b))))return null;
    let group=groups.get(root);
    if(!group){group=[root];groups.set(root,group);counts.set(root,new Map());}
    const types=counts.get(root),count=(types.get(b.id)??0)+1;
    if(count>def.limit)return null;
    types.set(b.id,count);group.push(b);
   }
   for(const root of roots.values()){effects.delete(root);links.delete(root);}
   for(const group of groups.values()){
    Object.freeze(group);refresh(group);
    for(const b of group){members.set(b,group);links.set(b,group);}
   }
   index={members,counts,max};layouts.set(builds,index);
   return index;
  }
  function group(builds,b){
   if(b?.addonGroup===undefined&&b?.addonParent===undefined)return empty;
   return sync(builds)?.members.get(b)??empty;
  }
  // Research authorizes new construction only; never revoke paid legacy attachments.
  function researchStatus(park,id){
   if(!items[id]?.linkedAddon)return {available:false,discovered:false,reason:'Unknown add-on'};
   const unmet=Requirements.unmet(researchRules.get(id),park?.progression);
   return unmet?{available:false,discovered:false,reason:'Discover this upgrade through research first'}:{available:true,discovered:true};
  }
  function check(park,parent,id,x,z,rot){
   const def=items[id]?.linkedAddon,index=sync(park.builds);
   if(!def?.parents.includes(parent?.id)||!index)return {ok:false,reason:'Select a compatible parent'};
   const research=researchStatus(park,id);
   if(!research.available)return {ok:false,reason:research.reason};
   if(constructing(parent))return {ok:false,reason:'Finish the parent construction first'};
   if((index.counts.get(parent)?.get(id)??0)>=def.limit)return {ok:false,reason:'Add-on limit reached'};
   if(parent.addonGroup===undefined&&index.max===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'No linked building IDs available'};
   const f=footprint(id,x,z,rot);
   if(f&&blocksFrontage(parent,f))return {ok:false,reason:'Keep the parent frontage clear',f};
   return f&&adjacent(rect(parent),f)?{ok:true,id:parent.addonGroup??index.max+1}:
    {ok:false,reason:'Place the add-on against an edge of its parent',f};
  }
  function attach(builds,parent,child,id){
   parent.addonGroup=id;child.addonParent=id;builds.push(child);layouts.delete(builds);sync(builds);
  }
  function finish(projects){
   const changed=new Set();
   for(const child of projects){
    if(child.addonParent===undefined||constructing(child))continue;
    const group=links.get(child);if(group)changed.add(group);
   }
   for(const group of changed)refresh(group);
  }
  function relocation(parent,destination,child){
   const base=rect(parent),original=rect(child);
   let x=original.x-base.x,z=original.z-base.z,w=original.w,h=original.h,bw=base.w,bh=base.h;
   const turns=(destination.rot-parent.rot+4)%4;
   for(let k=0;k<turns;k++){
    [x,z]=[bh-z-h,x];[w,h]=[h,w];[bw,bh]=[bh,bw];
   }
   return {...child,x:destination.x+x,z:destination.z+z,rot:(child.rot+turns)%4};
  }
  return {sync,group,check,researchStatus,attach,finish,relocation,forParent:id=>parents.get(id)??empty,
   factors:b=>effects.get(b)??neutral};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkLinkedBuildings;
