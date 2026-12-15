'use strict';
const ParkExteriorSecurityDefinition=(()=>{
 // Physical scanner envelope, independent of art and queue runtime.
 const wallThickness=.28;
 const dimensions=Object.freeze({width:2.8,depth:2.6,height:3.2,passageWidth:1.6,pitch:3.6,approach:2.3,departure:2.3});
 function compile(raw,entrances,f,land,{finite,integer,requireMap,rectangle,encloses}){
  if(raw===undefined)return Object.freeze([]);
  requireMap(Array.isArray(raw)&&raw.length<=16,'security plazas');
  const ids=new Set(),used=new Set(),occupied=[],d=dimensions;
  const overlaps=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;
  return Object.freeze(raw.map(s=>{
   const g=entrances.find(g=>g.id===s?.entranceId);
   requireMap(s&&typeof s.id==='string'&&/^[a-z0-9-]+$/.test(s.id)&&!ids.has(s.id)&&g&&!used.has(g.id)&&
    finite(s.rowOffset)&&s.rowOffset>0&&integer(s.slots)&&s.slots>=2&&s.slots<=16&&Array.isArray(s.starterSlots)&&s.starterSlots.length>0&&
    new Set(s.starterSlots).size===s.starterSlots.length&&s.starterSlots.every(i=>integer(i)&&i>=0&&i<s.slots)&&
    finite(s.screenSeconds)&&s.screenSeconds>0&&finite(s.spacing)&&s.spacing>=.85&&s.spacing<=3,'security plaza identity');
   const price=s.scannerPrice??10000,constructionMinutes=s.scannerConstructionMinutes??60;
   requireMap(integer(price)&&price>0&&finite(constructionMinutes)&&constructionMinutes>0,'security purchase settings');
   ids.add(s.id);used.add(g.id);
   const point=(u,v)=>Object.freeze({x:g.x+g.dz*u+g.dx*v,z:g.z-g.dx*u+g.dz*v});
   const rect=(u0,u1,v0,v1,label)=>{
    requireMap([u0,u1,v0,v1].every(finite)&&u1>u0&&v1>v0&&v0>=0,'security '+label);
    const a=point(u0,v0),b=point(u1,v1);
    return rectangle({minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minZ:Math.min(a.z,b.z),maxZ:Math.max(a.z,b.z)},finite,'security '+label);
   };
   const boxFor=(r,label)=>{requireMap(r,'security '+label);return rect(r.minU,r.maxU,r.minV,r.maxV,label)};
   const raw=s.bypasses??[s.bypass];
   requireMap(Array.isArray(raw)&&raw.length>=1&&raw.length<=2,'security exit count');
   const exits=raw.slice().sort((a,b)=>(a?.minU??0)-(b?.minU??0));
   const area=boxFor(s.area,'area'),bypasses=Object.freeze(exits.map(b=>boxFor(b,'exit bypass'))),bypass=bypasses.at(-1);
   requireMap(encloses(land,area)&&!occupied.some(b=>overlaps(b,area))&&bypasses.every((b,i)=>encloses(area,b)&&!bypasses.slice(0,i).some(a=>overlaps(a,b))),'security plaza bounds');
   // Other frontage orientations need their own authored exterior road before activation.
   if(g.side==='south')requireMap(area.maxZ<=f.bayNear&&area.minZ>=g.z&&area.minX>=g.x-(f.plazaWidth??g.crossingWidth)/2&&area.maxX<=g.x+(f.plazaWidth??g.crossingWidth)/2,'security plaza frontage');
   occupied.push(area);
   const slots=Object.freeze(Array.from({length:s.slots},(_,i)=>{
    const u=(i-(s.slots-1)/2)*d.pitch,v=s.rowOffset,p=point(u,v);
    const footprint=rect(u-d.width/2,u+d.width/2,v-d.depth/2,v+d.depth/2,'checkpoint footprint');
    requireMap(encloses(area,footprint)&&!bypasses.some(b=>overlaps(b,footprint))&&v-d.departure>=s.area.minV&&v+d.approach<=s.area.maxV,'security checkpoint placement');
    return Object.freeze({id:s.id+':lane-'+(i+1),type:'security_checkpoint',entranceId:g.id,index:i,installed:s.starterSlots.includes(i),
     label:'Security scanner '+(i+1),price,constructionMinutes,capacity:1,requires:Object.freeze([]),operationalOnCompletion:true,
     axis:g.dx===0?'x':'z',sign:g.dx===0?g.dz:g.dx,along:g.dx===0?p.x:p.z,edge:g.dx===0?p.z:p.x,footprint,
     entry:point(u,v+d.approach),scan:p,exit:point(u,v-d.departure),dimensions:d,screenSeconds:s.screenSeconds});
   }));
   requireMap(Array.isArray(s.waiting)&&s.waiting.length>0&&s.waiting.length<=8,'security waiting sections');
   const sections=[],positions=[];
   for(const r of s.waiting){
    const bounds=boxFor(r,'waiting section');
    requireMap(encloses(area,bounds)&&!bypasses.some(b=>overlaps(b,bounds))&&!sections.some(b=>overlaps(b,bounds))&&r.minV>=s.rowOffset+d.approach+1,'security waiting placement');
    sections.push(bounds);
    const cols=Math.floor((r.maxU-r.minU)/s.spacing),rows=Math.floor((r.maxV-r.minV)/s.spacing);
    requireMap(cols>0&&rows>0&&positions.length+cols*rows<=4096,'security waiting capacity');
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)positions.push(Object.freeze({id:s.id+':standing-'+positions.length,...point(r.minU+(i+.5)*s.spacing,r.minV+(j+.5)*s.spacing)}));
   }
   // Walls are compiled physical descriptors, not extra buildings or map tiles.
   const walls=[];
   const exitPortals=[];
   const exitRoutes=Object.freeze(exits.map(b=>Object.freeze([point((b.minU+b.maxU)/2,b.minV),point((b.minU+b.maxU)/2,b.maxV)])));
   if(s.controlled===true){
    const a=s.area,v=s.rowOffset;
    const west=exits.find(b=>b.minU===a.minU),east=exits.find(b=>b.maxU===a.maxU);
    requireMap(exits.every(b=>(b===west||b===east)&&b.minV===a.minV&&b.maxV===a.maxV&&b.maxU-b.minU>=3)&&
     (exits.length===1||west&&east&&west!==east)&&a.minV>=2&&a.maxV-a.minV>v,'security controlled corridor');
    const screeningMin=west?.maxU??a.minU,screeningMax=east?.minU??a.maxU;
    requireMap(screeningMin<0&&screeningMax>0,'security screening width');
    const wall=(u0,v0,u1,v1,kind)=>{
     const horizontal=v0===v1,half=wallThickness/2;
     const bounds=rect(horizontal?u0:u0-half,horizontal?u1:u0+half,horizontal?v0-half:v0,horizontal?v0+half:v1,'wall');
     requireMap(encloses(land,bounds),'security wall bounds');
     walls.push(Object.freeze({id:s.id+':wall-'+walls.length,kind,bounds}));
    };
    // Side walls meet the existing park perimeter. The exit divider has
    // openings at each end so outbound visitors can reach the one-way aisle.
    wall(a.minU,0,a.minU,a.maxV,'side');
    wall(a.maxU,0,a.maxU,a.maxV,'side');
    if(west)wall(west.maxU,a.minV+1,west.maxU,a.maxV-1,'divider');
    if(east)wall(east.minU,a.minV+1,east.minU,a.maxV-1,'divider');
    let u=screeningMin;
    // A purchased lane simply removes its own infill; IDs/sockets are stable.
    for(const slot of slots){
     const center=(slot.index-(s.slots-1)/2)*d.pitch,left=center-d.width/2,right=center+d.width/2;
     requireMap(left>screeningMin&&right<screeningMax,'security wall opening');
     if(!slot.installed)continue;
     requireMap(left>u,'security wall opening');wall(u,v,left,v,'screening');u=right;
    }
    wall(u,v,screeningMax,v,'screening');
    for(const b of exits){
     const p=point((b.minU+b.maxU)/2,v);
     exitPortals.push(Object.freeze({axis:g.dx===0?'x':'z',sign:g.dx===0?g.dz:g.dx,along:g.dx===0?p.x:p.z,edge:g.dx===0?p.z:p.x,width:b.maxU-b.minU}));
    }
   }
   return Object.freeze({id:s.id,entranceId:g.id,area,bypass,bypasses,slots,walls:Object.freeze(walls),exitPortal:exitPortals.at(-1)??null,exitPortals:Object.freeze(exitPortals),exitRoutes,waitingSections:Object.freeze(sections),waitingPositions:Object.freeze(positions),
    capacity:positions.length,starterCount:s.starterSlots.length,exitBypass:exitRoutes.at(-1)});
  }));
 }
 // Split only screening infill at completed lane footprints, preserving starter walls.
 function wallsFor(plaza,completed){
  const walls=plaza.walls??[],openings=plaza.slots.filter(s=>!s.installed&&completed?.has(s.id));
  if(!openings.length)return walls;
  const result=[];
  for(const wall of walls){
   if(wall.kind!=='screening'){result.push(wall);continue}
   const b=wall.bounds,horizontal=b.maxX-b.minX>b.maxZ-b.minZ;
   const lo=horizontal?'minX':'minZ',hi=horizontal?'maxX':'maxZ',crossLo=horizontal?'minZ':'minX',crossHi=horizontal?'maxZ':'maxX';
   const cuts=openings.map(s=>s.footprint).filter(f=>f[lo]<b[hi]&&f[hi]>b[lo]&&f[crossLo]<b[crossHi]&&f[crossHi]>b[crossLo]).sort((a,b)=>a[lo]-b[lo]);
   if(!cuts.length){result.push(wall);continue}
   let start=b[lo],i=0;
   const emit=end=>{if(end>start+1e-7)result.push({...wall,id:wall.id+':'+i++,bounds:{...b,[lo]:start,[hi]:end}})};
   for(const cut of cuts){emit(Math.min(cut[lo],b[hi]));start=Math.max(start,cut[hi])}
   emit(b[hi]);
  }
  return result;
 }
 return {dimensions,compile,wallsFor};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorSecurityDefinition;
