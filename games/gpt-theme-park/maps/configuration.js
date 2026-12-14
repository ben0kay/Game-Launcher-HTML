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
  requireMap(def.transportSitePreview===undefined||typeof def.transportSitePreview==='boolean','transport site preview');
  return Object.freeze({id,tile,starter,starterTiles,bounds,land,entrances,frontage,arrival,parkingSlots,transportSites,pedestrianBridges,transportSitePreview:def.transportSitePreview===true,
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
  const promenadeWidth=f.interiorPromenadeWidth;
  let interiorPromenade;
  if(promenadeWidth!==undefined){
   requireMap(finite(promenadeWidth)&&promenadeWidth>=12&&promenadeWidth<=roadNear-buildSouth&&
    (east===undefined||east-half-promenadeWidth>=buildEast)&&land.minZ<roadNear-promenadeWidth,'interior promenade');
   const innerEnd=east===undefined?eastEnd:east-half;
   const south=rectangle({minX:land.minX,maxX:innerEnd,minZ:roadNear-promenadeWidth,maxZ:roadNear},finite,'south promenade');
   const strips=[south];
   if(east!==undefined)strips.push(rectangle({minX:innerEnd-promenadeWidth,maxX:innerEnd,minZ:land.minZ,maxZ:south.minZ},finite,'east promenade'));
   interiorPromenade=Object.freeze(strips);
  }
  let eastReserve;
  if(f.eastReserve!==undefined){
   eastReserve=rectangle(f.eastReserve,finite,'east transport reserve');
   requireMap(east!==undefined&&encloses(land,eastReserve)&&eastReserve.minX>=east+half+5&&eastReserve.maxZ<=roadNear,'east transport reserve');
  }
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
  function claim(b,id,allowWater=false){
   requireMap(encloses(land,b)&&!protectedAreas.some(p=>overlaps(b,p))&&!occupied.some(p=>overlaps(b,p))&&(allowWater||dry(b)),'transport site bounds/overlap '+id);
   occupied.push(b);
  }
  return Object.freeze(raw.map(s=>{
   requireMap(s&&typeof s.id==='string'&&/^[a-z0-9-]+$/.test(s.id)&&!ids.has(s.id)&&typeof s.label==='string'&&s.label.length>0&&
    ['parking','coach','port'].includes(s.type)&&integer(s.price)&&s.price>=0,'transport site identity');
   ids.add(s.id);
   const r=f.roadSegments.find(r=>r.id===s.roadId);
   requireMap(r&&finite(s.along),'transport site road '+s.id);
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
    requireMap(axis==='x'&&finite(s.quayX)&&finite(s.approachWidth)&&s.approachWidth>=8&&finite(s.berthLength)&&s.berthLength>=30,'port layout');
    const footprint=rectangle(s.footprint,finite,'port footprint'),t=s.terminal;
    requireMap(t&&[t.x,t.z,t.width,t.depth].every(finite)&&t.width>=16&&t.depth>=12,'port terminal');
    const terminal=Object.freeze({...t}),tb={minX:t.x-t.width/2,maxX:t.x+t.width/2,minZ:t.z-t.depth/2,maxZ:t.z+t.depth/2};
    const approach=rectangle({minX:s.along-s.approachWidth/2,maxX:s.along+s.approachWidth/2,minZ:edge,maxZ:footprint.minZ},finite,'port approach');
    requireMap(approach.minX>=r.from&&approach.maxX<=r.to&&approach.minX>=footprint.minX&&approach.maxX<=footprint.maxX&&
     footprint.minZ>=arrival.startZ&&footprint.minX+12<=s.quayX&&s.quayX+8<footprint.maxX&&
     s.berthLength<=footprint.maxZ-footprint.minZ-14&&encloses(footprint,tb)&&tb.minX>=s.quayX+4&&dry(tb)&&
     [footprint.minZ,footprint.maxZ,...arrival.shore.filter(p=>p.z>footprint.minZ&&p.z<footprint.maxZ).map(p=>p.z)].every(z=>Math.abs(shore(z)-s.quayX)<1e-7),'port shore/access '+s.id);
    claim(footprint,s.id,true);claim(approach,s.id);
    return Object.freeze({id:s.id,type:s.type,label:s.label,price:s.price,roadId:r.id,axis,along:s.along,edge,footprint,approach,terminal,quayX:s.quayX,berthLength:s.berthLength,roadAccess,
     pedestrianAccess:point(s.along,footprint.minZ),berth:point(s.quayX-8,footprint.minZ+4+s.berthLength/2),pierZ:footprint.maxZ-5,capacity:1});
   }
   requireMap(finite(s.width)&&finite(s.depth)&&s.width>=30&&s.width<=128&&s.depth>0&&s.depth<=100&&
    s.along-s.width/2>=r.from&&s.along+s.width/2<=r.to,'transport site dimensions '+s.id);
   const footprint=rect(-s.width/2,s.width/2,0,s.depth);
   claim(footprint,s.id);
   const common={id:s.id,type:s.type,label:s.label,price:s.price,roadId:r.id,axis,side,sign,along:s.along,edge,width:s.width,depth:s.depth,footprint,roadAccess};
   if(s.type==='coach'){
    requireMap(s.width>=30&&s.depth>=10,'coach layout');
    if(side==='interior'&&f.interiorPromenade)requireMap(f.interiorPromenade.some(p=>encloses(p,footprint)),'coach promenade access');
    return Object.freeze({...common,capacity:1,stop:world(0,3),entry:world(sign*(s.width/2-2),0),exit:world(-sign*(s.width/2-2),0),pedestrianAccess:world(0,s.depth-1)});
   }
   requireMap(s.width===64&&s.depth===52,'parking recipe dimensions');
   // Reuse the starter parking art recipe in local site coordinates.
   const layout=Object.freeze({parkingX:0,parkingZ:30,parkingWidth:63,parkingDepth:43,roadFar:0,parkingNear:8.5,
    driveways:Object.freeze([-22,22]),parkingAisles:Object.freeze([17.5,42.5]),parkingRows:Object.freeze([11,24,36,49])});
   const stalls=[];
   for(let row=0;row<layout.parkingRows.length;row++){
    const z=layout.parkingRows[row],aisle=layout.parkingAisles[row<2?0:1];
    for(let x=-27;x<=27;x+=3){
     if(Math.abs(x)<=6||layout.driveways.some(d=>Math.abs(d-x)<=5))continue;
     const drive=x<0?-22:22,local=Object.freeze({x,z,row,aisle,drive,accessible:Math.abs(x)<10});
     const p=world(x,z);
     stalls.push(Object.freeze({id:s.id+':'+row+':'+x,x:p.x,z:p.z,local,aisle:world(x,aisle),drive:world(drive,0)}));
    }
   }
   return Object.freeze({...common,layout,stalls:Object.freeze(stalls),capacity:stalls.length,pedestrianAccess:world(0,0)});
  }));
 }

 // A bridge is a fixed, non-operating pedestrian crossing linked to a parking
 // site's central walkway. All spans and landing sockets are compiled once.
 function compilePedestrianBridges(raw,sites,f,land,bounds,tile){
  if(raw===undefined)return Object.freeze([]);
  requireMap(Array.isArray(raw)&&raw.length<=32,'pedestrian bridges');
  const ids=new Set(),used=new Set(),occupied=[];
  const build={minX:bounds.minX*tile,maxX:bounds.maxX*tile,minZ:bounds.minZ*tile,maxZ:bounds.maxZ*tile};
  const overlaps=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;
  return Object.freeze(raw.map(b=>{
   const site=sites.find(s=>s.id===b?.parkingSiteId&&s.type==='parking');
   requireMap(b&&typeof b.id==='string'&&/^[a-z0-9-]+$/.test(b.id)&&!ids.has(b.id)&&!used.has(b.parkingSiteId)&&site,'pedestrian bridge identity');
   ids.add(b.id);used.add(site.id);
   const r=f.roadSegments.find(r=>r.id===site.roadId);
   const width=3.6,clearance=5.3,deckThickness=.25,deckHalf=r.width/2+1,steps=20,stepRun=.55,reach=deckHalf+steps*stepRun;
   const point=(u,v)=>Object.freeze(r.axis==='x'?{x:site.along+u,z:r.center+v}:{x:r.center+v,z:site.along-u});
   const rect=(a,c)=>Object.freeze({minX:Math.min(a.x,c.x),maxX:Math.max(a.x,c.x),minZ:Math.min(a.z,c.z),maxZ:Math.max(a.z,c.z)});
   const footprint=rect(point(-width/2,-reach),point(width/2,reach));
   const inner=rect(point(-width/2,-reach),point(width/2,-r.width/2));
   const outer=rect(point(-width/2,r.width/2),point(width/2,reach));
   requireMap(encloses(land,footprint)&&!overlaps(build,footprint)&&
    site.along-width/2>=r.from&&site.along+width/2<=r.to&&encloses(site.footprint,outer)&&
    f.interiorPromenade?.some(p=>encloses(p,inner))&&
    !sites.some(s=>s!==site&&(overlaps(s.footprint,footprint)||(s.approach&&overlaps(s.approach,footprint))))&&
    !occupied.some(p=>overlaps(p,footprint)),'pedestrian bridge landing '+b.id);
   occupied.push(footprint);
   return Object.freeze({id:b.id,type:'pedestrian_bridge',parkingSiteId:site.id,roadId:r.id,axis:r.axis,along:site.along,edge:r.center,
    width,clearance,deckThickness,deckHalf,steps,stepRun,reach,footprint,innerLanding:point(0,-reach),outerLanding:point(0,reach),pedestrianOnly:true});
  }));
 }

 return {create,MAX_TILE_KEYS};
})();
if(typeof module!=='undefined')module.exports=ParkMapConfiguration;
