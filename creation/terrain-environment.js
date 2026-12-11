'use strict';
const TerrainEnvironment=(()=>{
 const C=typeof module!=='undefined'?require('./terrain-core.js'):TerrainCore,F=typeof module!=='undefined'?require('./terrain-features.js'):TerrainFeatures;
 const G=typeof module!=='undefined'?require('./terrain-geography.js'):TerrainGeography,M=typeof module!=='undefined'?require('./terrain-edits.js'):TerrainEdits;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),smooth=(a,b,v)=>{const q=clamp((v-a)/(b-a),0,1);return q*q*(3-2*q)};
 const BIOMES=[{name:'Water',color:[38,113,144]},{name:'Shore / sand',color:[192,174,125]},{name:'Grassland',color:[104,132,69]},{name:'Forest',color:[48,85,52]},{name:'Scrub / dryland',color:[153,125,83]},{name:'Rock',color:[136,131,121]},{name:'Snow',color:[230,237,235]},{name:'Wetland',color:[65,125,104]},{name:'Tundra',color:[146,155,119]}];
 function waterHeight(t){return t.settings.water>0&&t.max>t.min?t.min+(t.max-t.min)*t.settings.water/100:null}
 function slopeAt(t,u,v){const d=1/(t.n-1),u0=Math.max(0,u-d),u1=Math.min(1,u+d),v0=Math.max(0,v-d),v1=Math.min(1,v+d),dx=(C.sample(t,u1,v)-C.sample(t,u0,v))/Math.max(.001,(u1-u0)*t.world),dz=(C.sample(t,u,v1)-C.sample(t,u,v0))/Math.max(.001,(v1-v0)*t.world);return Math.hypot(dx,dz)}
 function waterColor(h,level){return mix([76,157,171],[22,67,111],clamp((level-h)/45,0,1))}
 function describe(t,u,v,h=C.sample(t,u,v),slope=slopeAt(t,u,v)){
  const s=t.settings,seed=t.environment?.seed??C.hashSeed(s.seed),globalLevel=t.environment?t.environment.waterHeight:waterHeight(t),local=G.localWater(t,u,v,h),level=local===null?globalLevel:globalLevel===null?local:Math.max(local,globalLevel),norm=clamp((h-t.min)/Math.max(1,t.max-t.min),0,1);
  const climate=s.palette,k=s.climateStrength/100,field=C.climateAt(t,u,v,h,seed),wet=field.wet,temperature=field.temperature;
  const snowStart=clamp(s.snowline/100-(climate==='alpine'?.24:climate==='arid'?-.15:0),0,1);
  const snow=s.snowline===100?0:Math.max(smooth(snowStart-.055,snowStart+.045,norm),k*(1-smooth(-5,3,temperature)))*(1-smooth(.65,1.45,slope));
  const stone=smooth(.34,.88,slope),shore=level===null?0:1-smooth(2,10,Math.abs(h-level));
  const coverage=(s.forestCoverage-50)/100*.65,wooded=s.forestCoverage===0?0:smooth(.46-coverage,.70-coverage,wet)*(1-stone)*(1-snow)*(1-k*(1-smooth(-2,8,temperature))),dry=1-smooth(.24,.5,wet);
  const hex=(x,fallback)=>x?[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)]:fallback;const grass=hex(s.customGrass,climate==='arid'?[146,127,75]:climate==='alpine'?[92,123,96]:[106,139,73]),scrub=climate==='arid'?[174,123,76]:[151,134,89];
  let color=mix(grass,scrub,dry),biome=dry>.55?4:2;color=mix(color,hex(s.customForest,[43,82,46]),wooded*.85);if(wooded>.48)biome=3;
  color=mix(color,hex(s.customRock,climate==='arid'?[149,108,81]:[136,132,123]),stone);if(stone>.55)biome=5;
  color=mix(color,[194,177,126],shore*(1-stone)*(1-snow));if(shore>.6&&stone<.55&&snow<.5)biome=1;
  const nearWater=level!==null&&h>=level&&h-level<Math.max(12,t.world*.003),wetland=k*s.wetlands/100*smooth(.62,.88,wet)*(1-smooth(.08,.24,slope))*(nearWater?1:.45),tundra=k*(1-smooth(1,9,temperature))*(1-stone)*(1-snow);
  if(wetland>.12&&wetland>tundra){color=mix(color,[65,125,104],Math.min(1,wetland*2.5));if(wetland>.22)biome=7}
  if(tundra>.28){color=mix(color,[146,155,119],tundra);if(tundra>.48)biome=8}
  if(k&&s.season===2)color=mix(color,[162,145,76],k*.14*(1-stone));if(k&&s.season===3)color=mix(color,[155,103,55],k*.32*wooded);
  color=mix(color,[231,237,234],snow);if(snow>.55)biome=6;
  if(s.groundBlend<100)color=mix(BIOMES[biome].color,color,s.groundBlend/100);
  const detail=(C.noise(u*112+9,v*112+2,seed+77)-.5)*.14*s.surfaceDetail/100;
  color=color.map(x=>clamp(x*(1+detail),0,255));
  if((t.features||s.features).length)color=F.paint(t.features||s.features,u,v,h,slope,color);const manual=M.at(t,u,v);if(manual.biome){biome=manual.biome;color=BIOMES[biome].color.slice()}
  const submerged=level!==null&&h<level;
  return {biome:submerged?0:biome,color,wet,temperature,wooded,dry,snow,stone,shore,submerged,level,slope};
 }
 function prepare(t){
  const seed=C.hashSeed(t.settings.seed),level=waterHeight(t),n=Math.min(t.n,128),biomes=new Uint8Array(n*n),counts=Array(BIOMES.length).fill(0),props=[];
  t.environment={seed,waterHeight:level,biomes,biomeResolution:n,counts,props};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const b=describe(t,x/(n-1),y/(n-1)).biome;biomes[y*n+x]=b;counts[b]++}
  const density=t.settings.forest/100;
  // Seeded jittered grid + clustered moisture mask; positions independent of preview LOD.
  if(density>0){const grid=Math.min(96,Math.max(16,Math.round(66*Math.sqrt(t.world/2000))));outer:for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){
   const r=k=>C.noise(x*1.731+k*18.13+.17,y*1.927+k*9.71+.83,seed+2719+k*7919),u=(x+.13+r(1)*.74)/grid,v=(y+.13+r(2)*.74)/grid,h=C.sample(t,u,v),slope=slopeAt(t,u,v),d=describe(t,u,v,h,slope);
   const manual=M.at(t,u,v);if(F.excluded(t.features||t.settings.features,u,v)||manual.excluded||manual.density<=0||d.submerged||(level!==null&&h<level+2.5)||d.snow>.40||d.stone>.48||slope>.42||d.shore>.55)continue;
   const freq=2+18*(1-t.settings.clusterSize/100),cluster=C.noise(u*freq+10,v*freq+6,seed+873),forest=clamp(d.wooded*1.3+cluster*.62-.15,0,1),isTree=t.settings.palette!=='arid'&&t.settings.forestCoverage>0&&d.biome!==8&&d.wet>.43&&r(3)<forest;
   const chance=clamp(density*manual.density*(isTree?(.24+forest*.72):(.08+cluster*.19)),0,1);if(r(4)>chance)continue;
   const type=isTree?'tree':'shrub',height=isTree?10+r(5)*18:2.5+r(5)*4.5;props.push({id:'veg-'+x+'-'+y,type,u,v,h,height,radius:height*(isTree?.22:.47),shade:.82+r(6)*.28,...(isTree&&(t.settings.treeMix||t.settings.climateStrength)?{species:t.settings.treeMix?['','pine','oak','birch'][t.settings.treeMix]:d.temperature<8?'pine':r(6)>.52?'oak':'birch'}:{})});
   
  }}
  // Independent scenery passes. Global count budget shared with trees; evenly thin each group.
  const extras=[],grid=Math.min(72,Math.max(24,Math.round(50*Math.sqrt(t.world/2000)))),kinds=[['shrub','shrubs'],['rock','rocks'],['grass','grass'],['flower','flowers']];
  if(kinds.some(([_,key])=>t.settings[key]>0))for(let z=0;z<grid;z++)for(let x=0;x<grid;x++){const u=(x+.15+C.noise(x*1.31+.3,z*1.53+.2,seed+917)*.7)/grid,v=(z+.15+C.noise(x*1.83+.8,z*1.19+.7,seed+953)*.7)/grid,h=C.sample(t,u,v),d=describe(t,u,v,h),m=M.at(t,u,v);if(d.submerged||m.excluded||F.excluded(t.features||t.settings.features,u,v))continue;
   for(let k=0;k<kinds.length;k++){const [type,key]=kinds[k],amount=t.settings[key]/100;if(!amount)continue;const r=C.noise(x*2.31+k*19+.3,z*1.77+k*11+.4,seed+1927),cluster=C.noise(u*19+k*4,v*19+k*7,seed+12);if(r>amount*.55*cluster)continue;
   if(type==='rock'?d.slope>1.3: d.slope>.35||d.snow>.5||d.stone>.5||d.shore>.7||m.density<=0)continue;if(type==='flower'&&(d.wet<.38||d.biome===8||d.biome===4))continue;
   const height=type==='rock'?2+r*12:type==='shrub'?2+r*5:type==='grass'?.4+r*1.2:.6+r*1.5;extras.push({id:'eco-'+type+'-'+x+'-'+z,type,u,v,h,height,radius:height*(type==='rock'?.7:.48),shade:.8+cluster*.35})}}
  function thin(a,n){return a.length<=n?a:Array.from({length:n},(_,i)=>a[Math.floor(i*a.length/n)])}
  const extraBudget=extras.length?Math.min(extras.length,1100):0;t.environment.props=[...thin(props,2200-extraBudget),...thin(extras,extraBudget)];
  const temperature=new Float32Array(n*n),moisture=new Float32Array(n*n);for(let z=0;z<n;z++)for(let x=0;x<n;x++){const q=C.climateAt(t,x/(n-1),z/(n-1),C.sample(t,x/(n-1),z/(n-1)),seed);temperature[z*n+x]=q.temperature;moisture[z*n+x]=q.wet}t.environment.temperature=temperature;t.environment.moisture=moisture;
  t.featureProps=F.props(t,t.features||t.settings.features,(u,v)=>C.sample(t,u,v)).filter(p=>!describe(t,p.u,p.v).submerged);
  return t
 }
 function geometry(){return {positions:[],normals:[],colors:[],indices:[]}}
 function vertex(m,x,y,z,n,c){const i=m.positions.length/3;m.positions.push(x,y,z);m.normals.push(...n);m.colors.push(...c.map(v=>v/255));return i}
 function finish(m){return {positions:new Float32Array(m.positions),normals:new Float32Array(m.normals),colors:new Float32Array(m.colors),indices:new Uint16Array(m.indices),triangles:m.indices.length/3}}
 function waterMesh(t){const level=t.environment.waterHeight;if(level===null||!t.environment.counts[0])return null;const m=geometry(),n=64;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/(n-1),v=y/(n-1),h=C.sample(t,u,v);vertex(m,u*2-1,level/t.world*2,v*2-1,[0,1,0],waterColor(h,level));if(x<n-1&&y<n-1){const a=y*n+x,b=a+1,c=a+n,d=c+1;m.indices.push(a,c,b,b,c,d)}}return finish(m)}
 function legacyInlandMesh(t){const g=t.geography;if(!g)return null;const m=geometry(),n=g.n,half=.5/(n-1),global=t.environment.waterHeight;
 for(let i=0;i<g.wet.length;i++){if(!g.wet[i])continue;const u=(i%n)/(n-1),v=Math.floor(i/n)/(n-1),level=g.levels[i],h=C.sample(t,u,v);if(h>=level||(global!==null&&level<=global))continue;const a=m.positions.length/3;if(a+4>65535)break;const y=level/t.world*2+.0003,col=waterColor(h,level);for(const [x,z] of [[u-half,v-half],[u+half,v-half],[u-half,v+half],[u+half,v+half]])vertex(m,clamp(x,0,1)*2-1,y,clamp(z,0,1)*2-1,[0,1,0],col);m.indices.push(a,a+2,a+1,a+1,a+2,a+3)}
 return m.indices.length?finish(m):null}
 // Shared-edge shoreline clipping of the interpolated local water field.
 function inlandMesh(t){const g=t.geography;if(!g||!g.wet.some(Boolean))return null;if(g.version!==2)return legacyInlandMesh(t);const m=geometry(),n=112,global=t.environment.waterHeight,points=[],vertices=new Map();
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){const u=x/(n-1),v=z/(n-1),h=C.sample(t,u,v),q=G.waterField(g,u,v),level=q.coverage?q.level:h,sign=Math.min((q.coverage-.22)*Math.max(1,t.settings.riverDepth),level-h,global===null?Infinity:level-global);points.push({id:z*n+x,u,v,h,level,sign})}
 function add(p,key){if(vertices.has(key))return vertices.get(key);const i=vertex(m,p.u*2-1,p.level/t.world*2+.00015,p.v*2-1,[0,1,0],waterColor(p.h,p.level));vertices.set(key,i);return i}
 function edge(a,b){const key='e'+Math.min(a.id,b.id)+':'+Math.max(a.id,b.id);if(vertices.has(key))return vertices.get(key);const k=clamp(a.sign/(a.sign-b.sign),0,1),mix=(x,y)=>x+(y-x)*k;return add({u:mix(a.u,b.u),v:mix(a.v,b.v),h:mix(a.h,b.h),level:mix(a.level,b.level)},key)}
 function tri(ids){const poly=[];for(let i=0;i<3;i++){const a=points[ids[i]],b=points[ids[(i+1)%3]];if(a.sign>0)poly.push(add(a,'v'+a.id));if((a.sign>0)!==(b.sign>0))poly.push(edge(a,b))}for(let i=1;i+1<poly.length;i++)m.indices.push(poly[0],poly[i],poly[i+1])}
 for(let z=0;z<n-1;z++)for(let x=0;x<n-1;x++){const a=z*n+x,b=a+1,c=a+n,d=c+1;tri([a,c,b]);tri([b,c,d])}return m.indices.length?finish(m):null}
 function vegetationMesh(t,terrainMeshN=192){const m=geometry(),scale=2/t.world;
 // Anchor props to the actual reduced-detail preview surface, not floating above it.
 function previewHeight(u,v){const x=u*(terrainMeshN-1),y=v*(terrainMeshN-1),i=Math.min(terrainMeshN-2,Math.floor(x)),j=Math.min(terrainMeshN-2,Math.floor(y)),a=x-i,b=y-j,d=1/(terrainMeshN-1),h00=C.sample(t,i*d,j*d),h10=C.sample(t,(i+1)*d,j*d),h01=C.sample(t,i*d,(j+1)*d),h11=C.sample(t,(i+1)*d,(j+1)*d);return a+b<=1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b)}
 function cone(x,y,z,r,height,col,sides=5){const start=m.positions.length/3,normalY=r/Math.max(.001,height),len=Math.hypot(1,normalY);for(let i=0;i<sides;i++){const a=i/sides*Math.PI*2,co=Math.cos(a),si=Math.sin(a);vertex(m,x+co*r,y,z+si*r,[co/len,normalY/len,si/len],col)}const tip=vertex(m,x,y+height,z,[0,1,0],col.map(v=>Math.min(255,v*1.12)));for(let i=0;i<sides;i++)m.indices.push(start+i,tip,start+(i+1)%sides)}
 for(const p of t.environment.props){const x=p.u*2-1,z=p.v*2-1,ground=previewHeight(p.u,p.v);if(t.environment.waterHeight!==null&&ground<=t.environment.waterHeight+.5)continue;const y=ground*scale,h=p.height*scale,r=p.radius*scale;const col=(p.type==='tree'?[42,87,48]:t.settings.palette==='arid'?[117,115,63]:[70,111,61]).map(v=>v*p.shade);
  if(p.type==='tree'){const decid=p.species==='oak'||p.species==='birch',season=t.settings.climateStrength?t.settings.season:1,leaf=decid&&season===3?[169,111,49]:decid&&season===0?[110,109,94]:p.species==='birch'?[94,133,62]:col;cone(x,y,z,r*.19,h*.58,p.species==='birch'?[194,190,172]:[92,68,45],4);if(decid){cone(x,y+h*.32,z,r*1.3,h*.55,leaf,6);cone(x,y+h*.55,z,r*.85,h*.45,leaf,6)}else{cone(x,y+h*.20,z,r,h*.58,col);cone(x,y+h*.43,z,r*.72,h*.57,col.map(v=>Math.min(255,v*1.12)))}}else if(p.type==='rock')cone(x,y,z,r,h,[138,128,111],6);else if(p.type==='grass'){cone(x-r*.3,y,z,r*.28,h,[92,143,57],3);cone(x+r*.3,y,z,r*.26,h*.75,[108,151,65],3)}else if(p.type==='flower'){cone(x,y,z,r*.15,h,[71,130,53],3);cone(x,y+h*.8,z,r*.62,h*.25,[231,178,69],5)}else cone(x,y,z,r,h,col,5)
 }
 function prism(x,y,z,r,h,color){const start=m.positions.length/3,sides=6;for(let j=0;j<2;j++)for(let i=0;i<sides;i++){const a=i*Math.PI/3,co=Math.cos(a),si=Math.sin(a);vertex(m,x+co*r,y+j*h*.72,z+si*r,[co,0,si],color.map(v=>Math.min(255,v*(.78+.12*(i%3)+j*.12))))}const tip=vertex(m,x,y+h,z,[0,1,0],[205,239,255]);for(let i=0;i<sides;i++){const j=(i+1)%sides;m.indices.push(start+i,start+6+i,start+j,start+j,start+6+i,start+6+j,start+6+i,tip,start+6+j)}}
 function arch(x,y,z,r,h,rot,dark){const start=m.positions.length/3,a=rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),thick=r*.23;for(let i=0;i<=8;i++){const t=i*Math.PI/8,px=Math.cos(t)*r,py=Math.sin(t)*h;for(let j=0;j<5;j++){const b=j*Math.PI*2/5,xx=px+Math.cos(t)*Math.cos(b)*thick,zz=Math.sin(b)*thick;vertex(m,x+xx*c-zz*s,y+py+Math.sin(t)*Math.cos(b)*thick,z+xx*s+zz*c,[Math.cos(t)*c,Math.sin(t),Math.cos(t)*s],[144,130,112])}}for(let i=0;i<8;i++)for(let j=0;j<5;j++){const k=start+i*5+j,l=start+i*5+(j+1)%5;m.indices.push(k,k+5,l,l,k+5,l+5)}if(dark){const b=vertex(m,x,y,z,[0,0,1],[23,23,26]);for(let i=0;i<=8;i++){const t=i*Math.PI/8,xx=Math.cos(t)*r*.85;vertex(m,x+xx*c,y+Math.sin(t)*h*.88,z+xx*s,[0,0,1],[23,23,26]);if(i)m.indices.push(b,b+i,b+i+1,b,b+i+1,b+i)}}}
 for(const p of t.featureProps||[]){const x=p.u*2-1,z=p.v*2-1,y=previewHeight(p.u,p.v)*scale,r=p.radius*scale,h=p.height*scale;if(p.type==='crystal')prism(x,y,z,r,h,[105,151,227]);else if(p.type==='geyser'){cone(x,y,z,r*1.5,h*.13,[200,166,101]);cone(x,y+h*.08,z,r*.5,h*.92,[181,225,236],6)}else if(p.type==='arch'||p.type==='cave-mouth')arch(x,y,z,r,h,p.rotation||0,p.type==='cave-mouth');else cone(x,y,z,r,h,[142,133,115],6)}
 for(const p of t.manual?.landmarks||[]){const x=p.u*2-1,z=p.v*2-1,y=previewHeight(p.u,p.v)*scale;cone(x,y,z,.004,.045,[240,179,75],5)}
 return m.indices.length?finish(m):null
 }
 function buildScene(t,limit=192){if(!t.environment)prepare(t);const land=C.buildMesh(t,limit,t.settings.palette,(u,v,h,slope)=>describe(t,u,v,h,slope).color);return {land,water:waterMesh(t),inland:inlandMesh(t),vegetation:vegetationMesh(t,land.n),detail:t.settings.surfaceDetail/100}}
 function climateMap(t,kind){const n=Math.min(t.n,256),pixels=new Uint8ClampedArray(n*n*4),e=t.environment;for(let z=0;z<n;z++)for(let x=0;x<n;x++){const u=x/(n-1),v=z/(n-1),q=kind==='temperature'?e?.temperature:e?.moisture,b=q?G.sampleGrid(q,e.biomeResolution,u,v):C.climateAt(t,u,v)[kind==='temperature'?'temperature':'wet'],v0=kind==='temperature'?clamp((b+35)/80,0,1):b,col=kind==='temperature'?v0<.5?mix([45,88,174],[229,230,181],v0*2):mix([229,230,181],[191,45,33],(v0-.5)*2):mix([185,135,64],[26,120,187],v0);pixels.set([...col,255],(z*n+x)*4)}return {n,pixels}}
 function makeMap(t,gray=false,biomeMode=false){if(gray)return C.makeMap(t,t.settings.palette,true);if(!t.environment)prepare(t);const n=Math.min(t.n,512),pixels=new Uint8ClampedArray(n*n*4),step=1/(n-1);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*step,v=y*step,h=C.sample(t,u,v),dx=(C.sample(t,u+step,v)-C.sample(t,u-step,v))/(2*t.world*step),dz=(C.sample(t,u,v+step)-C.sample(t,u,v-step))/(2*t.world*step),d=describe(t,u,v,h,Math.hypot(dx,dz)),shade=clamp(.90+(dx*.5+dz*.55),.55,1.23),c=biomeMode?BIOMES[d.biome].color:d.submerged?waterColor(h,d.level):d.color.map(x=>clamp(x*shade,0,255));pixels.set([...c,255],(y*n+x)*4)}
  if(!biomeMode)for(const p of t.environment.props){const x=Math.round(p.u*(n-1)),y=Math.round(p.v*(n-1)),r=p.type==='tree'?1:0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.abs(dx)+Math.abs(dy)>r||x+dx<0||y+dy<0||x+dx>=n||y+dy>=n)continue;const i=((y+dy)*n+x+dx)*4;if(describe(t,(x+dx)/(n-1),(y+dy)/(n-1)).submerged)continue;pixels.set(p.type==='tree'?[31,69,37,255]:[98,112,60,255],i)}}
  if(!biomeMode)for(const p of t.featureProps||[]){const x=Math.round(p.u*(n-1)),y=Math.round(p.v*(n-1));pixels.set(p.type==='crystal'?[163,182,255,255]:p.type==='geyser'?[177,226,225,255]:[142,130,115,255],(y*n+x)*4)}
  return {n,pixels}
 }
 return {BIOMES,waterHeight,slopeAt,waterColor,describe,prepare,buildScene,makeMap,climateMap};
})();
if(typeof module!=='undefined')module.exports=TerrainEnvironment;
