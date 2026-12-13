'use strict';
const MetroStraightRoadPlanner=(function plannerFactory(config,shape,clearance){
 const EPS=1e-7,spacing=config.map.roadNodeCells;
 const cross=(a,b)=>a.x*b.z-a.z*b.x;
 const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
 const dot=(a,b)=>a.x*b.x+a.z*b.z;
 const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 const interior=t=>t>EPS&&t<1-EPS;
 const inRange=t=>t>=-EPS&&t<=1+EPS;
 const fail=(reason,end,checked=0)=>({ok:false,reason,end,edges:[],removed:[],newCount:0,checkedSegments:checked,change:null});
 const clamp=t=>Math.max(0,Math.min(1,t));
 function unique(points){
  points.sort((a,b)=>a.t-b.t);const out=[];for(const p of points)if(!out.length||Math.abs(p.t-out.at(-1).t)>EPS)out.push(p);return out;
 }
 function plan(network,a,b,typeId){
  if(!shape.valid(a)||!shape.valid(b)||!config.type(typeId)?.buildable)return fail("Outside map or unknown road",b);
  const v=sub(b,a),len=Math.hypot(v.x,v.z),vv=dot(v,v);
  if(len<.25)return fail("Choose another grid point",b);
  const corridor={a,b,typeId},gap=clearance.radius(corridor)+clearance.maxRadius+.015;
  const bounds=shape.bounds(corridor),cuts=[{t:0,p:a},{t:1,p:b}],covered=[],splits=new Map();let checked=0;
  const at=(t)=>{const p=lerp(a,b,clamp(t));return {x:Math.round(p.x*1e8)/1e8,z:Math.round(p.z*1e8)/1e8};};
  const tOf=p=>dot(sub(p,a),v)/vv;
  function addCut(t,p){if(inRange(t))cuts.push({t:clamp(t),p});}
  for(const e of network.visible(bounds.minX-gap,bounds.minZ-gap,bounds.maxX+gap,bounds.maxZ+gap)){
   checked++;
   if(e.control){
    if(clearance.conflicts(corridor,e))return fail("Split the curved road at a junction first",b,checked);
    if([e.a,e.b].some(p=>shape.distanceTo(corridor,p)<EPS)){for(const p of [e.a,e.b])if(shape.distanceTo(corridor,p)<EPS)addCut(tOf(p),p);}
    continue;
   }
   const w=sub(e.b,e.a),q=sub(e.a,a),den=cross(v,w);
   if(Math.abs(den)<EPS){
    if(Math.abs(cross(q,v))<EPS){
     const t0=tOf(e.a),t1=tOf(e.b),lo=Math.max(0,Math.min(t0,t1)),hi=Math.min(1,Math.max(t0,t1));
     if(hi>=lo-EPS){
      if(hi-lo>EPS){
       const t=config.type(typeId);
       if(e.typeId!==typeId||(t.lanesForward!==t.lanesBackward&&dot(v,w)<0))return fail("Different road already occupies this section",b,checked);
       covered.push([lo,hi]);
      }
      // Existing endpoint coordinates remain authoritative.
      addCut(t0,e.a);addCut(t1,e.b);
      // A proposed endpoint inside a reused collinear road needs a split only
      // if another newly added edge will actually attach there (handled below).
      continue;
     }
    }
   }else{
    const t=cross(q,w)/den,u=cross(q,v)/den;
    if(inRange(t)&&inRange(u)){
     const p=!interior(u)?(u<.5?e.a:e.b):!interior(t)?(t<.5?a:b):at(t);
     if(interior(u)&&e.protectedRoad)return fail("Connect at the end of the protected starter road",b,checked);
     addCut(t,p);
     if(interior(u)){if(!splits.has(e.id))splits.set(e.id,{edge:e,cuts:[]});splits.get(e.id).cuts.push({t:u,p});}
     continue;
    }
   }
   if(clearance.conflicts(corridor,e))return fail("Road footprint overlaps a nearby road; increase spacing or join at a node",b,checked);
  }
  const sorted=unique(cuts),newParts=[];
  for(let i=1;i<sorted.length;i++){
   const l=sorted[i-1],r=sorted[i],mid=(l.t+r.t)/2;
   if(covered.some(([lo,hi])=>mid>lo-EPS&&mid<hi+EPS))continue;
   const distance=(r.t-l.t)*len;if(distance<.25-EPS)return fail("Intersection nodes are too close",b,checked);
   const count=Math.ceil(distance/spacing-EPS);
   // Equal subdivisions avoid a tiny final section. For grid-aligned
   // endpoints, round to whole cells to retain the original snapping.
   let start=l.p;
   for(let j=1;j<=count;j++){
    let end=j===count?r.p:lerp(l.p,r.p,j/count);
    if(j<count&&Number.isInteger(l.p.x)&&Number.isInteger(l.p.z)&&Number.isInteger(r.p.x)&&Number.isInteger(r.p.z)&&(l.p.x===r.p.x||l.p.z===r.p.z))end={x:Math.round(end.x),z:Math.round(end.z)};
    newParts.push(shape.prepare({a:start,b:end,typeId,custom:true}));start=end;
   }
  }
  if(!newParts.length)return fail("Road already exists",b,checked);
  const removed=[],replacement=[];
  for(const {edge,cuts:points} of splits.values()){
   const list=unique([{t:0,p:edge.a},{t:1,p:edge.b},...points]);removed.push(edge);
   for(let i=1;i<list.length;i++){
    if(Math.hypot(list[i].p.x-list[i-1].p.x,list[i].p.z-list[i-1].p.z)<.25-EPS)return fail("Intersection nodes are too close",b,checked);
    replacement.push(shape.prepare({...edge,a:list[i-1].p,b:list[i].p,control:null,custom:true}));
   }
  }
  return {ok:true,reason:"",edges:newParts,removed,replacement,end:b,newCount:newParts.length,checkedSegments:checked,previewNodes:[...new Map(newParts.flatMap(e=>[e.a,e.b]).map(p=>[p.x+','+p.z,p])).values()]};
 }
 return {plan};
})(MetroConfig,MetroRoadShape,MetroRoadClearance);
