'use strict';

const ParkTrackProfiles=(()=>{
 const finitePositive=n=>Number.isFinite(n)&&n>0;
 function create(definitions){
  const profiles=new Map();
  for(const source of definitions){
   const {id,mode,sockets,envelope,placementRadius,span,cost,support,slots,editor,anchors}=source;
   if(typeof id!=='string'||!/^[a-z][a-z0-9_]*$/.test(id)||profiles.has(id)||
    !['flat-channel','pillar'].includes(mode)||!Array.isArray(sockets)||!sockets.length||
    sockets.some(socket=>typeof socket!=='string'||!socket)||new Set(sockets).size!==sockets.length||
    !envelope||!['radius','below','above'].every(key=>Number.isFinite(envelope[key])&&envelope[key]>=0)||!finitePositive(envelope.radius)||
    !span||!finitePositive(span.min)||!finitePositive(span.max)||span.min>span.max||
    !Number.isFinite(cost)||cost<0||!finitePositive(placementRadius)||placementRadius>envelope.radius||
    support!=null&&(!finitePositive(support.width)||!finitePositive(support.depth))||
    slots!==undefined&&(!Array.isArray(slots)||slots.some(slot=>!slot||![slot.forward,slot.lateral,slot.y].every(Number.isFinite)))||
    mode==='pillar'&&(!anchors||!['entry','exit'].every(role=>{
     const p=anchors[role];
     return p&&sockets.includes(p.socket)&&[p.x,p.y,p.z,p.yaw,p.pitch].every(Number.isFinite);
    }))||
    !Array.isArray(editor)||editor.some(parameter=>!['position','height','pitch','yaw','bank'].includes(parameter)))
    throw new Error('Invalid track profile: '+id);
   profiles.set(id,Object.freeze({...source,sockets:Object.freeze([...sockets]),envelope:Object.freeze({...envelope}),
    span:Object.freeze({...span}),anchors:anchors?Object.freeze({entry:Object.freeze({...anchors.entry}),exit:Object.freeze({...anchors.exit})}):null,support:support?Object.freeze({...support}):null,
    slots:slots?Object.freeze(slots.map(slot=>Object.freeze({...slot}))):null,editor:Object.freeze([...editor])}));
  }
  return Object.freeze({get:id=>profiles.get(id),list:Object.freeze([...profiles.values()])});
 }

 // Placement radius is the historic channel rule. The larger envelope encloses
 // the authored cross-section and measured carrier/passenger sweep.
 const builtins=create([{id:'splash_channel',mode:'flat-channel',sockets:['channel'],span:{min:2,max:32},
  cost:0,editor:['position'],placementRadius:.79,envelope:{radius:2,below:2,above:2.34}}]);
 function compatible(a,b){return a.profile.sockets.includes(a.socket)&&b.profile.sockets.includes(b.socket)&&
  a.socket===b.socket&&[a.x,a.y,a.z].every(Number.isFinite)&&a.x===b.x&&a.y===b.y&&a.z===b.z;}
 function section(profile,id,geometry,supports=[]){
  return {...profile.envelope,id,samples:geometry.samples,deviation:geometry.deviation??0,supports};
 }
 function pillarSection(profile,id,start,end,{steps=24,supports=[]}={}){
  if(profile.mode!=='pillar')throw new Error('Expected a pillar track profile');
  const span=Math.hypot(end.x-start.x,end.y-start.y,end.z-start.z);
  if(!Number.isFinite(span)||span<profile.span.min||span>profile.span.max)
   throw new RangeError('Pillar span is outside track profile limits');
  const Core=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('./track-core.js');
  const geometry=Core.pillarClearance(start,end,steps);
  const bases=supports.map(({x,y,z,ground=0})=>{
   if(!profile.support||![x,y,z,ground].every(Number.isFinite)||y<ground)throw new Error('Invalid pillar base');
   const {width,depth}=profile.support;
   return {minX:x-width/2,maxX:x+width/2,minZ:z-depth/2,maxZ:z+depth/2,minY:ground,maxY:y};
  });
  return section(profile,id,geometry,bases);
 }
 return {create,builtins,compatible,section,pillarSection};
})();
if(typeof module!=='undefined')module.exports=ParkTrackProfiles;
