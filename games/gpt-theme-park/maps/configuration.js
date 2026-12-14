'use strict';
const ParkMapConfiguration=(()=>{
 // Keep the dense path graph and each staff/ride route field bounded.
 const MAX_TILE_KEYS=131072;
 const finite=Number.isFinite,integer=Number.isSafeInteger;
 const contains=(b,x,z)=>x>=b.minX&&x<b.maxX&&z>=b.minZ&&z<b.maxZ;
 const encloses=(outer,b)=>b.minX>=outer.minX&&b.maxX<=outer.maxX&&b.minZ>=outer.minZ&&b.maxZ<=outer.maxZ;
 const area=b=>(b.maxX-b.minX)*(b.maxZ-b.minZ);
 const ordered=(values,test)=>Array.isArray(values)&&values.length>0&&values.every((v,i)=>test(v)&&(i===0||v>values[i-1]));
 function requireMap(ok,field){if(!ok)throw new Error('Invalid park map '+field)}
 function rectangle(b,test,field){
  requireMap(b&&[b.minX,b.maxX,b.minZ,b.maxZ].every(test)&&b.maxX>b.minX&&b.maxZ>b.minZ,field);
  return Object.freeze({...b});
 }

 function create(def){
  requireMap(def&&typeof def.id==='string'&&/^[a-z0-9-]+$/.test(def.id)&&def.tile===2,'identity or tile size');
  const {id,tile}=def,starter=Object.freeze({...def.starter});
  requireMap([starter.x,starter.z,starter.w,starter.h].every(v=>integer(v/tile))&&starter.w>0&&starter.h>0,'starter');
  const bounds=rectangle(def.bounds,integer,'build bounds');
  const legacy=def.legacy?rectangle(def.legacy,integer,'legacy key grid'):null;
  if(legacy)requireMap(encloses(bounds,legacy),'legacy key grid outside build bounds');
  const keyCount=area(bounds)+(legacy?area(legacy):0);
  requireMap(integer(keyCount)&&keyCount<=MAX_TILE_KEYS,'tile key budget');
  const starterTiles=rectangle({minX:starter.x/tile,maxX:(starter.x+starter.w)/tile,minZ:starter.z/tile,maxZ:(starter.z+starter.h)/tile},integer,'starter tiles');
  requireMap(encloses(bounds,starterTiles)&&starterTiles.maxZ===bounds.maxZ,'starter frontage boundary');
  const land=rectangle(def.land,finite,'world bounds');
  requireMap(encloses(land,{minX:bounds.minX*tile,maxX:bounds.maxX*tile,minZ:bounds.minZ*tile,maxZ:bounds.maxZ*tile})&&
   land.maxX-land.minX<=4096&&land.maxZ-land.minZ<=4096,'world bounds extent');

  const width=bounds.maxX-bounds.minX,legacyWidth=legacy?legacy.maxX-legacy.minX:0,legacyCount=legacy?area(legacy):0;
  const inside=(x,z)=>integer(x)&&integer(z)&&contains(bounds,x,z);
  const tileKey=({x,z})=>legacy&&contains(legacy,x,z)?
   (z-legacy.minZ)*legacyWidth+x-legacy.minX:legacyCount+(z-bounds.minZ)*width+x-bounds.minX;
  const tilePosition=k=>k<legacyCount?
   {x:k%legacyWidth+legacy.minX,z:Math.floor(k/legacyWidth)+legacy.minZ}:
   {x:(k-legacyCount)%width+bounds.minX,z:Math.floor((k-legacyCount)/width)+bounds.minZ};
  const validKey=k=>integer(k)&&k>=0&&k<keyCount&&tileKey(tilePosition(k))===k;
  const directions=[[0,-1],[1,0],[0,1],[-1,0]];
  function adjacentKeys(k){
   const p=tilePosition(k);
   return directions.map(([dx,dz])=>({x:p.x+dx,z:p.z+dz})).filter(p=>inside(p.x,p.z)).map(tileKey);
  }
  const reservedTiles=new Set(),reservedEdges=new Map(),entranceIds=new Set();
  const outward={south:[0,1],north:[0,-1],east:[1,0],west:[-1,0]};
  requireMap(Array.isArray(def.entrances)&&def.entrances.length>0,'entrances');
  const entrances=Object.freeze(def.entrances.map(g=>{
   requireMap(g&&typeof g.id==='string'&&g.id.length>0&&!entranceIds.has(g.id)&&
    [g.firstTile,g.width,g.clearance].every(integer)&&g.width>0&&g.clearance>=0&&finite(g.crossingWidth)&&g.crossingWidth>0,'entrance');
   const from=g.firstTile-g.clearance,to=g.firstTile+g.width+g.clearance;
   const side=g.side??'south';
   requireMap(Object.hasOwn(outward,side),'entrance side');
   const [dx,dz]=outward[side],alongX=dx===0;
   const lo=alongX?starterTiles.minX:starterTiles.minZ,hi=alongX?starterTiles.maxX:starterTiles.maxZ;
   requireMap(from>=lo&&to<=hi,'entrance span');
   const edge=alongX?(dz>0?starterTiles.maxZ:starterTiles.minZ):(dx>0?starterTiles.maxX:starterTiles.minX);
   const inner=edge-(dx+dz>0?1:0);
   const key=i=>tileKey(alongX?{x:i,z:inner}:{x:inner,z:i});
   entranceIds.add(g.id);
   for(let i=from;i<to;i++){
    const k=key(i);
    requireMap(!reservedTiles.has(k),'overlapping entrances');
    reservedTiles.add(k);
    reservedEdges.set(k,side);
   }
   const middle=(g.firstTile+g.width/2)*tile;
   return Object.freeze({...g,side,dx,dz,x:alongX?middle:edge*tile,z:alongX?edge*tile:middle,
    arrivalDistrictId:g.arrivalDistrictId??'main',checkpoint:g.checkpoint?Object.freeze({...g.checkpoint}):null,
    keys:Object.freeze(Array.from({length:g.width},(_,i)=>key(g.firstTile+i)))});
  }));
  const gateKeys=Object.freeze(entrances.flatMap(g=>g.keys));
  const reserved=(x,z)=>inside(x,z)&&reservedTiles.has(tileKey({x,z}));
  const entranceEdge=(x,z,alongX,side)=>reservedEdges.get(tileKey({x,z}))===(alongX?(side===1?'south':'north'):(side===1?'east':'west'));
  const {frontage,parkingSlots}=compileFrontage(def.frontage,land,entrances[0],bounds.maxX*tile);
  const arrival=compileArrival(def.arrival,land,frontage);
  function arrivalShoreX(z){
   const points=arrival.shore;
   if(z<=points[0].z)return points[0].x;
   for(let i=1;i<points.length;i++){
    const b=points[i],a=points[i-1];
    if(z<=b.z)return a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z);
   }
   return points.at(-1).x;
  }
  return Object.freeze({id,tile,starter,starterTiles,bounds,land,entrances,frontage,arrival,parkingSlots,
   keyCount,inside,tileKey,tilePosition,validKey,adjacentKeys,gateKeys,reserved,entranceEdge,arrivalShoreX});
 }

 function compileFrontage(f,land,gate,buildEast){
  requireMap(f&&['roadZ','roadWidth','bayX','bayZ','bayWidth','bayDepth','parkingX','parkingZ','parkingWidth','parkingDepth']
   .every(key=>finite(f[key]))&&[f.roadWidth,f.bayWidth,f.bayDepth,f.parkingWidth,f.parkingDepth].every(n=>n>0),'frontage');
  const roadNear=f.roadZ-f.roadWidth/2,roadFar=f.roadZ+f.roadWidth/2,parkingNear=f.parkingZ-f.parkingDepth/2;
  const bayNear=f.bayZ-f.bayDepth/2,bayFar=f.bayZ+f.bayDepth/2;
  const bayLeft=f.bayX-f.bayWidth/2,bayRight=f.bayX+f.bayWidth/2;
  const taperLeft=bayLeft-4,taperRight=bayRight+4;
  const lotLeft=f.parkingX-f.parkingWidth/2,lotRight=f.parkingX+f.parkingWidth/2,lotFar=f.parkingZ+f.parkingDepth/2;
  requireMap(gate.z<bayNear&&bayFar===roadNear&&roadFar<parkingNear&&lotFar<=land.maxZ&&
   taperLeft>=land.minX&&taperRight<=land.maxX&&lotLeft>=land.minX&&lotRight<=land.maxX,'frontage extents');
  requireMap(ordered(f.driveways,x=>finite(x)&&x>lotLeft&&x<lotRight)&&
   ordered(f.coachStops,x=>finite(x)&&x-5.5>=bayLeft&&x+5.5<=bayRight)&&
   integer(f.activeCoachStop)&&f.activeCoachStop>=0&&f.activeCoachStop<f.coachStops.length&&
   ordered(f.parkingAisles,z=>finite(z)&&z>parkingNear&&z<lotFar),'arrival lanes');
  requireMap(Array.isArray(f.parkingRows)&&ordered(f.parkingRows.map(row=>row?.z),z=>finite(z)&&z>parkingNear&&z<lotFar)&&
   f.parkingRows.every(({aisle})=>integer(aisle)&&aisle>=0&&aisle<f.parkingAisles.length),'parking rows');
  const stalls=f.stalls;
  requireMap(stalls&&integer(stalls.count)&&stalls.count>0&&stalls.count*f.parkingRows.length<=1024&&
   finite(stalls.firstX)&&finite(stalls.spacing)&&stalls.spacing>0&&stalls.firstX>lotLeft&&
   stalls.firstX+(stalls.count-1)*stalls.spacing<lotRight,'parking stalls');
  const columns=Array.from({length:stalls.count},(_,i)=>stalls.firstX+i*stalls.spacing)
   .filter(x=>Math.abs(x-f.parkingX)>6&&f.driveways.every(d=>Math.abs(x-d)>5));
  requireMap(columns.length>0,'usable parking stalls');
  const parkingSlots=Object.freeze(f.parkingRows.flatMap(({z,aisle},row)=>columns.map(x=>{
   const drive=f.driveways.reduce((best,d)=>Math.abs(d-x)<Math.abs(best-x)?d:best);
   return Object.freeze({x,z,row,aisle:f.parkingAisles[aisle],drive,accessible:Math.abs(x-f.parkingX)<10});
  })));
  // Synthetic walk-in anchors remain independent of the moving road frontage.
  const debugWalkInOffset=f.debugWalkInOffset??f.roadZ-2.5-gate.z;
  requireMap(finite(debugWalkInOffset)&&debugWalkInOffset>0&&gate.z+debugWalkInOffset<=land.maxZ,'debug walk-in anchor');
  const debugWalkInZ=gate.z+debugWalkInOffset;
  const half=f.roadWidth/2,east=f.eastRoadX;
  if(east!==undefined)requireMap(finite(east)&&east-half>buildEast&&east+half+5<land.maxX&&
   east-half>lotRight&&east-half>taperRight&&land.minZ<roadNear,'east road');
  const eastEnd=east===undefined?land.maxX:east+half;
  const plazaWidth=f.plazaWidth;
  if(plazaWidth!==undefined)requireMap(finite(plazaWidth)&&plazaWidth>=gate.crossingWidth&&
   gate.x-plazaWidth/2>=land.minX&&gate.x+plazaWidth/2<=eastEnd&&bayNear>gate.z+4,'arrival plaza');
  const roadSegments=[Object.freeze({id:'south',axis:'x',from:land.minX,to:eastEnd,center:f.roadZ,width:f.roadWidth})];
  if(east!==undefined)roadSegments.push(Object.freeze({id:'east',axis:'z',from:land.minZ,to:roadNear,center:east,width:f.roadWidth}));
  let eastReserve;
  if(f.eastReserve!==undefined){
   eastReserve=rectangle(f.eastReserve,finite,'east transport reserve');
   requireMap(east!==undefined&&encloses(land,eastReserve)&&eastReserve.minX>=east+half+5&&eastReserve.maxZ<=roadNear,'east transport reserve');
  }
  const {stalls:_,eastReserve:_reserve,...layout}=f;
  const frontage=Object.freeze({...layout,debugWalkInOffset,debugWalkInZ,eastReserve,roadSegments:Object.freeze(roadSegments),roadEastEnd:eastEnd,roadNorthZ:land.minZ,gateX:gate.x,gateZ:gate.z,crossingWidth:gate.crossingWidth,
   roadNear,roadFar,bayNear,bayFar,bayLeft,bayRight,taperLeft,taperRight,parkingNear,
   driveways:Object.freeze([...f.driveways]),coachStops:Object.freeze([...f.coachStops]),
   parkingAisles:Object.freeze([...f.parkingAisles]),parkingRows:Object.freeze(f.parkingRows.map(r=>r.z))});
  return {frontage,parkingSlots};
 }

 function compileArrival(a,land,f){
  requireMap(a&&finite(a.startZ)&&a.startZ>=f.parkingNear&&Array.isArray(a.shore)&&
   ordered(a.shore.map(p=>p?.z),z=>finite(z)&&z>=a.startZ&&z<=land.maxZ)&&
   a.shore[0].z===a.startZ&&a.shore.at(-1).z===land.maxZ&&
   a.shore.every(p=>finite(p.x)&&p.x>=land.minX&&p.x<land.maxX),'waterfront');
  const arrival={startZ:a.startZ,shore:Object.freeze(a.shore.map(p=>Object.freeze({...p})))};
  for(const key of ['parkingReserve','coachReserve','dockReserve']){
   if(a[key]===undefined)continue;
   const b=rectangle(a[key],finite,key);
   requireMap(encloses(land,b)&&b.minZ>=a.startZ,key+' outside arrival district');
   arrival[key]=b;
  }
  return Object.freeze(arrival);
 }

 return {create,MAX_TILE_KEYS};
})();
if(typeof module!=='undefined')module.exports=ParkMapConfiguration;
