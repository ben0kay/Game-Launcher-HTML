'use strict';
const ParkMapConfiguration=(()=>{
 // Keep the dense path graph and each staff/ride route field bounded.
 const MAX_TILE_KEYS=131072;
 const Exterior=typeof ParkExteriorDefinitions!=='undefined'?ParkExteriorDefinitions:require('../assets/models/environment/transport/definitions.js');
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
  const {frontage,parkingSlots}=compileFrontage(def.frontage,land,entrances[0],bounds.maxX*tile,bounds.maxZ*tile);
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
  const transportSites=compileTransportSites(def.transportSites,land,bounds,tile,frontage,arrival,arrivalShoreX);
  const pedestrianBridges=compilePedestrianBridges(def.pedestrianBridges,transportSites,frontage,land,bounds,tile);
  const securityPlazas=Exterior.security.compile(def.securityPlazas,entrances,frontage,land,{finite,integer,requireMap,rectangle,encloses});
  return Object.freeze({id,tile,starter,starterTiles,bounds,land,entrances,frontage,arrival,parkingSlots,transportSites,pedestrianBridges,securityPlazas,
   keyCount,inside,tileKey,tilePosition,validKey,adjacentKeys,gateKeys,reserved,entranceEdge,arrivalShoreX});
 }

 function compileFrontage(f,land,gate,buildEast,buildSouth){
  requireMap(f&&['roadZ','roadWidth','bayX','bayZ','bayWidth','bayDepth','parkingX','parkingZ','parkingWidth','parkingDepth']
   .every(key=>finite(f[key]))&&[f.roadWidth,f.bayWidth,f.bayDepth,f.parkingWidth,f.parkingDepth].every(n=>n>0),'frontage');
  const roadNear=f.roadZ-f.roadWidth/2,roadFar=f.roadZ+f.roadWidth/2,parkingNear=f.parkingZ-f.parkingDepth/2;
  const bayNear=f.bayZ-f.bayDepth/2,bayFar=f.bayZ+f.bayDepth/2;
  const bayLeft=f.bayX-f.bayWidth/2,bayRight=f.bayX+f.bayWidth/2;
  const taperLeft=bayLeft-4,taperRight=bayRight+4;
  const lotLeft=f.parkingX-f.parkingWidth/2,lotRight=f.parkingX+f.parkingWidth/2,lotFar=f.parkingZ+f.parkingDepth/2;
  requireMap(gate.z<bayNear&&bayFar===roadNear&&roadFar<parkingNear&&lotFar<=land.maxZ&&
   taperLeft>=land.minX&&taperRight<=land.maxX&&lotLeft>=land.minX&&lotRight<=land.maxX,'frontage extents');
  const parkingSlots=Exterior.parking.starter(f,{lotLeft,lotRight,parkingNear,lotFar,bayLeft,bayRight,ordered,finite,integer,requireMap});
  // Synthetic walk-in anchors remain independent of the moving road frontage.
  const debugWalkInOffset=f.debugWalkInOffset??f.roadZ-2.5-gate.z;
  requireMap(finite(debugWalkInOffset)&&debugWalkInOffset>0&&gate.z+debugWalkInOffset<=land.maxZ,'debug walk-in anchor');
  const debugWalkInZ=gate.z+debugWalkInOffset;
  const {eastEnd,eastReserve,interiorPromenade,roadSegments}=Exterior.roads.compile(f,land,{buildEast,buildSouth,gate,roadNear,lotRight,taperRight,bayNear,finite,requireMap,rectangle,encloses});
  const {stalls:_,eastReserve:_reserve,...layout}=f;
  const frontage=Object.freeze({...layout,debugWalkInOffset,debugWalkInZ,eastReserve,interiorPromenade,roadSegments:Object.freeze(roadSegments),roadEastEnd:eastEnd,roadNorthZ:land.minZ,gateX:gate.x,gateZ:gate.z,crossingWidth:gate.crossingWidth,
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

 // Map-owned exterior sites. All destination metadata is inert until an operational
 // provider explicitly registers a completed site; never append to starter stalls.
 function compileTransportSites(raw,land,bounds,tile,f,arrival,shore){
  if(raw===undefined)return Object.freeze([]);
  requireMap(Array.isArray(raw)&&raw.length<=64,'transport sites');
  const ids=new Set(),occupied=[];
  const overlaps=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;
  const build={minX:bounds.minX*tile,maxX:bounds.maxX*tile,minZ:bounds.minZ*tile,maxZ:bounds.maxZ*tile};
  const starterLot={minX:f.parkingX-f.parkingWidth/2-.5,maxX:f.parkingX+f.parkingWidth/2+.5,minZ:f.roadFar,maxZ:f.parkingZ+f.parkingDepth/2+.5};
  const starterBay={minX:f.taperLeft,maxX:f.taperRight,minZ:f.bayNear,maxZ:f.roadNear};
  const protectedAreas=[build,starterLot,starterBay];
  for(const r of f.roadSegments)protectedAreas.push(r.axis==='x'?
   {minX:r.from,maxX:r.to,minZ:r.center-r.width/2,maxZ:r.center+r.width/2}:
   {minX:r.center-r.width/2,maxX:r.center+r.width/2,minZ:r.from,maxZ:r.to});
  const dry=b=>{
   const zs=[b.minZ,b.maxZ,...arrival.shore.filter(p=>p.z>b.minZ&&p.z<b.maxZ).map(p=>p.z)];
   return zs.every(z=>z<arrival.startZ||b.minX>=shore(z)-1e-7);
  };
  const point=(x,z)=>Object.freeze({x,z});
  function claim(b,id,allowWater=false,areas=protectedAreas){
   requireMap(encloses(land,b)&&!areas.some(p=>overlaps(b,p))&&!occupied.some(p=>overlaps(b,p))&&(allowWater||dry(b)),'transport site bounds/overlap '+id);
   occupied.push(b);
  }
  const sites=raw.map(s=>{
   requireMap(s&&typeof s.id==='string'&&/^[a-z0-9-]+$/.test(s.id)&&!ids.has(s.id)&&typeof s.label==='string'&&s.label.length>0&&
    Object.hasOwn(Exterior.types,s.type)&&Number.isSafeInteger(s.price*100)&&integer(s.price)&&s.price>=0,'transport site identity');
   ids.add(s.id);
   const r=f.roadSegments.find(r=>r.id===s.roadId);
   requireMap(r&&finite(s.along),'transport site road '+s.id);
   const constructionMinutes=s.constructionMinutes??30,requires=s.requires??[];
   requireMap(finite(constructionMinutes)&&constructionMinutes>0&&Array.isArray(requires)&&
    requires.every(id=>typeof id==='string')&&new Set(requires).size===requires.length,'transport construction '+s.id);
   const purchase={constructionMinutes,requires:Object.freeze([...requires])};
   if(s.recipe==='main-bay-stop'){
    requireMap(s.type==='coach'&&r.id==='south','transport starter bay recipe');
    const footprint=Object.freeze({minX:s.along-5.6,maxX:s.along+5.6,minZ:f.bayNear-1,maxZ:f.bayFar});
    requireMap(footprint.minX>=f.bayLeft+2&&footprint.maxX<=f.bayRight-2&&
     f.coachStops.every(x=>Math.abs(s.along-x)>=11),'transport starter bay stop');
    claim(footprint,s.id,false,protectedAreas.filter(area=>area!==starterBay));
    return Object.freeze({...purchase,id:s.id,type:s.type,label:s.label,price:s.price,roadId:r.id,recipe:s.recipe,
     along:s.along,footprint,capacity:1,stop:point(s.along,f.bayZ),roadAccess:point(s.along,f.roadNear),
     pedestrianAccess:point(s.along,f.bayNear-1)});
   }
   const side=s.side??'exterior';
   requireMap(side==='exterior'||(side==='interior'&&s.type==='coach'),'transport site side '+s.id);
   const sign=side==='interior'?-1:1,edge=r.center+sign*r.width/2,axis=r.axis;
   // Rotate both axes together to preserve mesh winding on the inside frontage.
   const world=(u,v)=>axis==='x'?point(s.along+sign*u,edge+sign*v):point(edge+sign*v,s.along-sign*u);
   const rect=(u0,u1,v0,v1)=>{
    const a=world(u0,v0),b=world(u1,v1);
    return Object.freeze({minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minZ:Math.min(a.z,b.z),maxZ:Math.max(a.z,b.z)});
   };
   const roadAccess=world(0,0);
   if(s.type==='port'){
    return Object.freeze({...Exterior.port.compile(s,{axis,edge,r,roadAccess,finite,rectangle,requireMap,encloses,dry,arrival,shore,claim,point}),...purchase});
   }
   const recipe=s.type==='parking'?Exterior.parking.recipeFor(s,requireMap):s;
   const {width,depth}=recipe;
   requireMap(finite(width)&&finite(depth)&&width>=30&&width<=128&&depth>0&&depth<=100&&
    s.along-width/2>=r.from&&s.along+width/2<=r.to,'transport site dimensions '+s.id);
   const footprint=rect(-width/2,width/2,0,depth);
   claim(footprint,s.id);
   const common={...purchase,id:s.id,type:s.type,label:s.label,price:s.price,roadId:r.id,axis,side,sign,along:s.along,edge,width,depth,footprint,roadAccess};
   if(s.type==='coach'){
    return Exterior.coach.compile(s,common,{world,sign,side,f,footprint,encloses,requireMap});
   }
   return Exterior.parking.compile(s,common,world,requireMap);
  });
  const byId=new Map(sites.map(site=>[site.id,site])),checked=new Set(),visiting=new Set();
  function validate(site){
   requireMap(site&&!visiting.has(site.id),'transport site dependency');
   if(checked.has(site.id))return;
   visiting.add(site.id);
   for(const id of site.requires)validate(byId.get(id));
   visiting.delete(site.id);checked.add(site.id);
  }
  for(const site of sites)validate(site);
  return Object.freeze(sites);
 }

 // A bridge is a fixed, non-operating pedestrian crossing linked to a parking
 // site's central walkway. All spans and landing sockets are compiled once.
 function compilePedestrianBridges(raw,sites,f,land,bounds,tile){
  if(raw===undefined)return Object.freeze([]);
  requireMap(Array.isArray(raw)&&raw.length<=32,'pedestrian bridges');
  const ids=new Set(sites.map(site=>site.id)),used=new Set(),occupied=[];
  const build={minX:bounds.minX*tile,maxX:bounds.maxX*tile,minZ:bounds.minZ*tile,maxZ:bounds.maxZ*tile};
  const overlaps=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;
  return Object.freeze(raw.map(b=>{
   const site=sites.find(s=>s.id===b?.parkingSiteId&&s.type==='parking');
   requireMap(b&&typeof b.id==='string'&&/^[a-z0-9-]+$/.test(b.id)&&!ids.has(b.id)&&!used.has(b.parkingSiteId)&&site,'pedestrian bridge identity');
   ids.add(b.id);used.add(site.id);
   const r=f.roadSegments.find(r=>r.id===site.roadId);
   return Exterior.bridge.compile(b,site,{r,land,build,f,sites,occupied,encloses,overlaps,requireMap});
  }));
 }

 return {create,MAX_TILE_KEYS};
})();
if(typeof module!=='undefined')module.exports=ParkMapConfiguration;
