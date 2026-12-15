'use strict';
// Read-only world-space geometry. x east, z south, all distances in metres.
const ParkMapLayers=(()=>{
 const colors={rides:'#a88ae6',play:'#d2a4ef',shops:'#efbd62',attractions:'#72b9e6',carnival:'#e995bc',facilities:'#79c7d4',staff:'#79c7d4',scenery:'#79a96e',paths:'#b4c1c7'};
 const pathColors={garden:'#93aa83',plaza:'#b7bec9',queue:'#e5c67d'};
 const rect=(x,z,w,h)=>({x,z,w,h}),fromBounds=b=>rect(b.minX,b.minZ,b.maxX-b.minX,b.maxZ-b.minZ);
 const finiteRect=r=>r&&[r.x,r.z,r.w,r.h].every(Number.isFinite)&&r.w>0&&r.h>0;
 function category(item){return item.catalogueCategory??item.cat??'other'}
 function color(key){if(Object.hasOwn(colors,key))return colors[key];let n=0;for(const c of key)n=(n*31+c.charCodeAt(0))>>>0;return 'hsl('+n%360+' 50% 65%)'}
 function label(M,key){return M.catalogue[key]?.name??M.catalogue[key]?.label??key.charAt(0).toUpperCase()+key.slice(1)}
 function group(out,id,name,fill,stroke=null,width=0){let g=out.get(id);if(!g){g={id,label:name,fill,stroke,width,rects:[],lines:[],polygons:[]};out.set(id,g)}return g}
 function boundsOf(rects){let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;for(const r of rects)if(finiteRect(r)){minX=Math.min(minX,r.x);minZ=Math.min(minZ,r.z);maxX=Math.max(maxX,r.x+r.w);maxZ=Math.max(maxZ,r.z+r.h)}return Number.isFinite(minX)?rect(minX,minZ,maxX-minX,maxZ-minZ):rect(0,0,80,80)}
 function layout({M,park,presets}){
  const groups=new Map(),buildings=[],fit=[],land=M.LAND,F=M.FRONTAGE,A=M.ARRIVAL,T=M.TILE;
  group(groups,'land','Land','#344c3c').rects.push(fromBounds(land));
  group(groups,'water','Water','#285a78').polygons.push([{x:land.minX,z:A.startZ},...A.shore.map(p=>({x:p.x,z:p.z})),{x:land.minX,z:land.maxZ}]);
  const owned=group(groups,'owned','Owned park','#517657','#a4c39c',.7);
  const starter=rect(M.STARTER.x,M.STARTER.z,M.STARTER.w,M.STARTER.h);owned.rects.push(starter);fit.push(starter);
  for(const p of park.parcels??[]){const r=rect(p.x*T,p.z*T,M.PLOT*T,M.PLOT*T);owned.rects.push(r);fit.push(r)}
  const roads=group(groups,'roads','Roads','#53616b');
  for(const r of F.roadSegments??[])roads.rects.push(r.axis==='x'?rect(r.from,r.center-r.width/2,r.to-r.from,r.width):rect(r.center-r.width/2,r.from,r.width,r.to-r.from));
  const transit=group(groups,'transport','Transport','#657780');
  const lot=rect(F.parkingX-F.parkingWidth/2,F.parkingZ-F.parkingDepth/2,F.parkingWidth,F.parkingDepth);
  transit.rects.push(lot,rect(F.bayLeft,F.bayNear,F.bayRight-F.bayLeft,F.bayFar-F.bayNear));
  for(const s of M.MAP.transportSites??[]){const status=M.infrastructure.status(park,s.id).state;if(status==='unpurchased')continue;const r=fromBounds(s.footprint);group(groups,status==='completed'?'transport':'transport-work',status==='completed'?'Transport':'Transport construction',status==='completed'?'#657780':'#9b8255').rects.push(r)}
  const gate=group(groups,'entrances','Entrances','#e8e6c5');
  for(const g of M.MAP.entrances)gate.rects.push(rect(g.x-2,g.z-2,4,4));
  const paths=new Map(),structures=new Map(),tracks=new Map(),trackGroup=()=>group(tracks,'tracks','Ride tracks',null,'#e5e1d4',1);
  for(const b of park.builds){
   const item=M.items[b.id],f=M.footprint(b.id,b.x,b.z,b.rot);if(!item||!f)continue;
   const r=rect(f.x*T,f.z*T,f.w*T,f.h*T),key=category(item);
   if(item.cat==='paths'||M.publicPath(b.id)){const type=Object.hasOwn(pathColors,b.id)?b.id:'path';group(paths,type,item.name,pathColors[type]??colors.paths).rects.push(r);continue}
   group(structures,key,label(M,key),color(key),'#26383b',.35).rects.push(r);
   buildings.push({build:b,rect:r,key:M.ownerKey(b),category:key,scenery:item.cat==='scenery'});
   if(b.route){const line=M.trackLine(b,new Set());if(line?.points?.length>1)trackGroup().lines.push(line.points)}
   if(b.coasterRoute?.pillars?.length)for(const record of M.coaster.geometry(b)){const line=record.section?.samples;if(line?.length>1)trackGroup().lines.push(line)}
   if(item.construction?.trackPreset&&presets){const points=presets.get(item.construction.trackPreset).samples;const centerX=r.x+r.w/2,centerZ=r.z+r.h/2,rot=((b.rot??0)%4+4)%4;
    const line=points.map(p=>{let x=p.x,z=p.z;for(let i=0;i<rot;i++)[x,z]=[-z,x];return {x:centerX+x,z:centerZ+z}});if(line.length>1){line.push(line[0]);trackGroup().lines.push(line)}}
  }
  // Scenery is drawn last, but primary buildings take precedence for selection.
  const structureGroups=[...structures.values()].sort((a,b)=>Number(a.id==='scenery')-Number(b.id==='scenery'));
  return {groups:[...groups.values(),...paths.values(),...structureGroups,...tracks.values()],buildings,bounds:boundsOf(fit),world:fromBounds(land)};
 }
 // Future overlays supply their own read-only world geometry and source revisions.
 function createRegistry(){
  const providers=new Map();
  function register(provider){if(!provider||typeof provider.id!=='string'||!provider.id||typeof provider.read!=='function'||providers.has(provider.id))throw Error('Invalid or duplicate park map layer');providers.set(provider.id,Object.freeze({...provider}));return provider.id}
  return {register,entries:()=>[...providers.values()]};
 }
 function hit(snapshot,x,z){if(!snapshot)return null;const rows=snapshot.buildings;let scenery=null;for(let i=rows.length-1;i>=0;i--){const row=rows[i],r=row.rect;if(x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h){if(!row.scenery)return row.build;scenery??=row.build}}return scenery}
 function fit(bounds,w,h){const scale=Math.max(.001,Math.min(Math.max(1,w-24)/bounds.w,Math.max(1,h-24)/bounds.h));return {x:bounds.x+bounds.w/2,z:bounds.z+bounds.h/2,scale}}
 function worldPoint(view,w,h,x,y){return {x:view.x+(x-w/2)/view.scale,z:view.z+(y-h/2)/view.scale}}
 function zoom(view,w,h,x,y,factor,min,max){const p=worldPoint(view,w,h,x,y),scale=Math.max(min,Math.min(max,view.scale*factor));return {x:p.x-(x-w/2)/scale,z:p.z-(y-h/2)/scale,scale}}
 return {layout,createRegistry,hit,fit,worldPoint,zoom,finiteRect};
})();
if(typeof module!=='undefined')module.exports=ParkMapLayers;
