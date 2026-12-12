'use strict';
const ParkModel=(()=>{
 const T=typeof ParkTrack!=='undefined'?ParkTrack:require('./track.js');
 const SAVE='gpt-theme-park-save-v1',MAPS='gpt-theme-park-maps-v1',PREF='gpt-theme-park-settings-v1',SIZE=80,TILE=2,GRID=SIZE/TILE;
 // Keep local tile coordinates stable while surrounding land is reserved for future expansion.
 const LAND=Object.freeze({minX:-266,maxX:346,minZ:-338,maxZ:280}),STARTER=Object.freeze({x:0,z:0,w:SIZE,h:SIZE}),FRONTAGE=Object.freeze({gateX:40,gateZ:80,roadZ:90,roadWidth:8,bayX:40,bayZ:84,bayWidth:44,bayDepth:4,parkingX:40,parkingZ:124,parkingWidth:92,parkingDepth:44,driveways:Object.freeze([4,76]),parkingRows:Object.freeze([105,118,130,143]),parkingAisles:Object.freeze([111.5,136.5]),coachStops:Object.freeze([27,53]),crossingWidth:9});
 // External arrival district is separate from purchasable park tiles. Stable
 // world-space shoreline and reserved extents can later drive transport upgrades.
 const ARRIVAL=Object.freeze({
  startZ:104,
  shore:Object.freeze([[104,-266],[120,-234],[136,-192],[152,-151],[176,-116],[192,-106],[248,-106],[264,-112],[280,-125]].map(([z,x])=>Object.freeze({z,x}))),
  parkingReserve:Object.freeze({minX:-12,maxX:130,minZ:150,maxZ:268}),
  coachReserve:Object.freeze({minX:140,maxX:240,minZ:108,maxZ:268}),
  dockReserve:Object.freeze({minX:-100,maxX:-36,minZ:192,maxZ:248})
 });
 function arrivalShoreX(z){
  const points=ARRIVAL.shore;
  if(z<=points[0].z)return points[0].x;
  for(let i=1;i<points.length;i++){
   const b=points[i],a=points[i-1];
   if(z<=b.z)return a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z);
  }
  return points.at(-1).x;
 }
 // Shared parking geometry: stall positions are the same for painted bays and vehicle destinations.
 const PARKING_SLOTS=Object.freeze(FRONTAGE.parkingRows.flatMap((z,row)=>Array.from({length:28},(_,i)=>-2.5+i*3).filter(x=>Math.abs(x-40)>6&&FRONTAGE.driveways.every(d=>Math.abs(x-d)>5)).map(x=>Object.freeze({x,z,row,aisle:FRONTAGE.parkingAisles[row<2?0:1],drive:x<40?4:76,accessible:Math.abs(x-40)<10}))));
 const PLOT=3,PLOT_PRICE=500,BOUNDS=Object.freeze({minX:-132,maxX:172,minZ:-168,maxZ:40});
 // Preserve all original numeric path/patrol keys, including saved staff patrols.
 const LEGACY=Object.freeze({minX:-39,maxX:79,minZ:-39,maxZ:40});
 const LEGACY_STRIDE=LEGACY.maxX-LEGACY.minX,LEGACY_COUNT=LEGACY_STRIDE*(LEGACY.maxZ-LEGACY.minZ);
 const STRIDE=BOUNDS.maxX-BOUNDS.minX,KEY_COUNT=LEGACY_COUNT+STRIDE*(BOUNDS.maxZ-BOUNDS.minZ);
 const inside=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=BOUNDS.minX&&x<BOUNDS.maxX&&z>=BOUNDS.minZ&&z<BOUNDS.maxZ;
 const legacyTile=(x,z)=>x>=LEGACY.minX&&x<LEGACY.maxX&&z>=LEGACY.minZ&&z<LEGACY.maxZ;
 const tileKey=({x,z})=>legacyTile(x,z)?(z-LEGACY.minZ)*LEGACY_STRIDE+x-LEGACY.minX:LEGACY_COUNT+(z-BOUNDS.minZ)*STRIDE+x-BOUNDS.minX;
 const tilePosition=k=>k<LEGACY_COUNT?{x:k%LEGACY_STRIDE+LEGACY.minX,z:Math.floor(k/LEGACY_STRIDE)+LEGACY.minZ}:{x:(k-LEGACY_COUNT)%STRIDE+BOUNDS.minX,z:Math.floor((k-LEGACY_COUNT)/STRIDE)+BOUNDS.minZ};
 const validKey=k=>Number.isInteger(k)&&k>=0&&k<KEY_COUNT&&tileKey(tilePosition(k))===k;
 const gateKeys=Object.freeze([18,19,20,21].map(x=>tileKey({x,z:GRID-1})));
 const DIRECTIONS=[[0,-1],[1,0],[0,1],[-1,0]];
 function adjacentKeys(k) {
  const p=tilePosition(k);
  return DIRECTIONS.map(([dx,dz])=>({x:p.x+dx,z:p.z+dz})).filter(p=>inside(p.x,p.z)).map(tileKey);
 }
 function plotAt(x,z) {
  if(!inside(x,z)||z>=0&&x>=0&&x<GRID)return null;
  const origin=z>=0&&x>=GRID?GRID:0;
  const p={x:origin+Math.floor((x-origin)/PLOT)*PLOT,z:Math.floor(z/PLOT)*PLOT};
  return p.x+PLOT<=BOUNDS.maxX&&p.z+PLOT<=BOUNDS.maxZ?p:null;
 }
 const plotKey=p=>p.x+':'+p.z,parcelCache=new WeakMap(),emptyPlots=new Set();
 function parcelSet(parcels) {
  if(!parcels?.length)return emptyPlots;
  let set=parcelCache.get(parcels);
  if(!set){set=new Set(parcels.map(plotKey));parcelCache.set(parcels,set)}
  return set;
 }
 function owns(x,z,plots) {
  if(x>=0&&x<GRID&&z>=0&&z<GRID)return true;
  const p=plotAt(x,z);
  return !!p&&plots.has(plotKey(p));
 }
 function owned(s,x,z){return inside(x,z)&&owns(x,z,parcelSet(s.parcels))}
 function touchesOwned(p,plots) {
  for(let n=0;n<PLOT;n++){
   if(owns(p.x+n,p.z-1,plots)||owns(p.x+n,p.z+PLOT,plots)||
      owns(p.x-1,p.z+n,plots)||owns(p.x+PLOT,p.z+n,plots))return true;
  }
  return false;
 }
 // Both selection modes share ownership, connectivity and affordability checks.
 function landSelection(s,candidates) {
  const plots=new Map(),existing=parcelSet(s.parcels);
  const fail=(reason,plots=[])=>({ok:false,reason,plots,cost:plots.length*PLOT_PRICE});
  for(const p of candidates){
   if(!p)continue;
   const q=plotAt(p.x,p.z);
   if(q&&q.x===p.x&&q.z===p.z&&!existing.has(plotKey(q)))plots.set(plotKey(q),q);
  }
  if(!plots.size)return fail('No unowned expansion plots selected');
  const chosen=new Set(existing),ordered=[];
  let added;
  do{
   added=false;
   for(const [k,p] of plots){
    if(!touchesOwned(p,chosen))continue;
    plots.delete(k);chosen.add(k);ordered.push(p);added=true;
   }
  }while(added&&plots.size);
  if(!ordered.length)return fail('Plots must share an edge with owned land',[...plots.values()]);
  const cost=ordered.length*PLOT_PRICE;
  if(s.cash<cost)return fail('Not enough cash for these plots',ordered);
  return {ok:true,reason:'Release to buy',plots:ordered,cost};
 }
 function landPlan(s,a,b=a) {
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger))return {ok:false,reason:'Choose expansion land beside the park',plots:[],cost:0};
  // Clip large rectangles to the finite map. Owned and public land are skipped.
  const plots=new Map();
  for(let z=Math.max(BOUNDS.minZ,Math.min(a.z,b.z));z<=Math.min(BOUNDS.maxZ-1,Math.max(a.z,b.z));z++)for(let x=Math.max(BOUNDS.minX,Math.min(a.x,b.x));x<=Math.min(BOUNDS.maxX-1,Math.max(a.x,b.x));x++){
   const p=plotAt(x,z);
   if(p)plots.set(plotKey(p),p);
  }
  return landSelection(s,plots.values());
 }
 // Interpolate sparse pointer samples with cardinal steps, storing unique plots.
 function landStroke(plots,a,b=a) {
  if(!a||!b||!inside(a.x,a.z)||!inside(b.x,b.z))return;
  let x=a.x,z=a.z,ix=0,iz=0;
  const nx=Math.abs(b.x-x),nz=Math.abs(b.z-z),dx=Math.sign(b.x-x),dz=Math.sign(b.z-z);
  function add(){const p=plotAt(x,z);if(p)plots.set(plotKey(p),p)}
  add();
  while(ix<nx||iz<nz){
   if(ix<nx&&(iz===nz||(1+2*ix)*nz<=(1+2*iz)*nx)){x+=dx;ix++}
   else {z+=dz;iz++}
   add();
  }
 }
 function purchaseLand(s,plan) {
  if(plan.ok){s.parcels=[...(s.parcels||[]),...plan.plots];s.cash-=plan.cost}
  return plan;
 }
 function buyLand(s,a,b=a){return purchaseLand(s,landPlan(s,a,b))}
 function buyLandBrush(s,plots){return purchaseLand(s,landSelection(s,plots))}
 function boundary(s) {
  const plots=parcelSet(s.parcels),runs=new Map();
  function add(x,z,dx,dz){
   if(owns(x+dx,z+dz,plots))return;
   const alongX=dz!==0,line=alongX?z+(dz>0?1:0):x+(dx>0?1:0),side=dx||dz,start=alongX?x:z;
   if(alongX&&line===GRID&&side===1&&start>=17&&start<=22)return;
   const key=[alongX,line,side].join(':');
   if(!runs.has(key))runs.set(key,{alongX,line,side,starts:[]});
   runs.get(key).starts.push(start);
  }
  function trace(x,z,w,h){
   for(let X=x;X<x+w;X++){add(X,z,0,-1);add(X,z+h-1,0,1)}
   for(let Z=z;Z<z+h;Z++){add(x,Z,-1,0);add(x+w-1,Z,1,0)}
  }
  trace(0,0,GRID,GRID);
  for(const p of s.parcels||[])trace(p.x,p.z,PLOT,PLOT);
  const segments=[];
  for(const {alongX,line,side,starts} of runs.values()){
   starts.sort((a,b)=>a-b);
   let start=starts[0],end=start+1;
   for(const n of starts.slice(1)){if(n===end){end++;continue}segments.push({alongX,line,side,start,end});start=n;end=n+1}
   segments.push({alongX,line,side,start,end});
  }
  return segments;
 }
 function availableLand(s,segments=boundary(s)) {
  const result=new Map();
  for(const {alongX,line,side,start,end} of segments){
   const outside=line+(side<0?-1:0);
   for(let i=start;i<end;i++){
    const p=alongX?plotAt(i,outside):plotAt(outside,i);
    if(p&&!owned(s,p.x,p.z))result.set(plotKey(p),p);
   }
  }
  return [...result.values()];
 }
 const benchRest={seconds:14,effects:{stamina:{recovery:true}},slots:[
  {x:-.32,z:.02,y:.30},{x:.32,z:.02,y:.30}
 ]};
 // Local dining layout shared by geometry and the indoor seat allocator.
 const restaurantTables=Object.freeze([-6.45,-2.25,2.25,6.45].map(x=>Object.freeze({x,z:3.25})));
 const restaurantSeats=Object.freeze(restaurantTables.flatMap((t,table)=>[[0,-1.10],[1.10,0],[0,1.10],[-1.10,0]].map(([dx,dz])=>Object.freeze({x:t.x+dx,z:t.z+dz,y:.43,heading:Math.atan2(-dx,-dz),table}))));
 const items={
 carnival_water_blaster:{name:'Water Blaster Race',cat:'carnival',w:4,h:3,cost:1200,construction:{shell:5,finish:5,style:'assembly',lift:3.6},height:4.7,
  carnival:{price:3,capacity:4,waitLimit:4,seconds:8,appeal:['family','gentle','competitive'],
   staminaCost:2,enjoyment:8,winBonus:7,prize:{id:'ribbon',quantity:1},staffRequired:0,
   maintenance:{wear:.8,threshold:25,cost:35}}},
 staff_lounge:{name:'Staff Lounge',cat:'staff',w:5,h:3,cost:1250,construction:{shell:6,finish:6,style:'assembly',lift:2.8},height:3.9,tags:['staff-only','rest','seating'],staffRest:{capacity:10}},
 staff_lounge_legacy:{name:'Staff Lounge',cat:'staff',w:2,h:2,cost:650,construction:{shell:4,finish:4,style:'assembly',lift:2.4},height:2.9,tags:['staff-only','rest','seating'],staffRest:{capacity:4}},
 recruitment:{name:'Recruitment Centre',cat:'staff',w:5,h:3,cost:900,height:4.5,tags:['recruitment'],recruitment:true,construction:{shell:6,finish:6,style:'office'}},
 recruitment_legacy:{name:'Recruitment Centre',cat:'staff',w:2,h:2,cost:900,height:3.15,tags:['recruitment'],recruitment:true},
 land:{name:'Buy land',cat:'manage',w:PLOT,h:PLOT,cost:PLOT_PRICE,tags:['land-expansion']},
 garden:{name:'Garden path',cat:'paths',w:1,h:1,cost:30,tags:['public-path', 'garden-path']},plaza:{name:'Plaza paving',cat:'paths',w:1,h:1,cost:50,tags:['public-path', 'plaza-paving']},queue:{name:'Queue path',cat:'paths',w:1,h:1,cost:40,tags:['queue-path']},
 coaster:{name:'Skyloop',cat:'rides',maintenanceStats:{durability:45,resistance:45},w:12,h:12,cost:8500,height:15,construction:{shell:6,finish:10},ride:{kind:'coaster',appeal:['thrill'],price:9,duration:22,slots:Array.from({length:12},(_,i)=>({car:Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.63,accessible:false}))},ports:[{role:'entrance',x:2,z:12,dx:0,dz:1,apron:3},{role:'exit',x:9,z:12,dx:0,dz:1,apron:3}]},
 ferris_wheel:{name:'Ferris wheel',cat:'rides',maintenanceStats:{durability:55,resistance:55},w:8,h:4,cost:4200,construction:{shell:6,finish:8,style:'assembly',lift:8.4},height:14.9,ride:{kind:'ferris',appeal:['gentle','family'],price:6,duration:32,wheel:{cars:8,radius:6.25,hub:8.20,moveSeconds:1.8,dwellSeconds:2.5},slots:Array.from({length:16},(_,i)=>({car:Math.floor(i/2),x:i%2?.38:-.38,y:-1.22,z:0,accessible:false}))},ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:6,z:4,dx:0,dz:1,apron:2}]},
 ferris_wheel_legacy:{name:'Ferris wheel',cat:'rides',maintenanceStats:{durability:55,resistance:55},w:6,h:4,cost:4200,construction:{shell:6,finish:8,style:'assembly',lift:6.6},height:11.3,ride:{kind:'ferris',appeal:['gentle','family'],price:6,duration:32,wheel:{cars:8,radius:4.5,hub:6.45,moveSeconds:1.8,dwellSeconds:2.5},slots:Array.from({length:16},(_,i)=>({car:Math.floor(i/2),x:i%2?.38:-.38,y:-1.22,z:0,accessible:false}))},ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:4,z:4,dx:0,dz:1,apron:2}]},
 mini_roundabout:{name:'Mini Swing Roundabout',cat:'play',w:3,h:3,cost:950,height:3.2,
  construction:{shell:3,finish:4,style:'assembly',lift:.65},
  ride:{walkUp:true,appeal:['gentle','family'],price:0,minAge:4,maxAge:12,adjustableMaxAge:true,
   duration:8,dispatchDelay:2,spinRate:.85,slots:Array.from({length:4},(_,i)=>{
    const a=i*Math.PI/2;
    return {x:Math.cos(a)*1.55,z:Math.sin(a)*1.55,y:.59,heading:Math.PI/2-a};
   })},ports:[{role:'exit',x:1,z:3,dx:0,dz:1,apron:.7}]},
 carousel:{name:'Merry-go-round',cat:'rides',maintenanceStats:{durability:50,resistance:60},w:4,h:4,cost:2500,construction:{shell:4,finish:6,style:'assembly',lift:0.5},height:5.5,ride:{appeal:['gentle','family'],price:5,duration:12,spinRate:.68,slots:Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4)*2.5,z:Math.sin(i*Math.PI/4)*2.5,y:i===0?.48:1.36,accessible:i===0}))},ports:[{role:'entrance',x:0,z:4,dx:0,dz:1,apron:2},{role:'exit',x:3,z:4,dx:0,dz:1,apron:2}]},
 splash:{name:'Splash Ride',cat:'rides',maintenanceStats:{durability:50,resistance:50},w:6,h:4,cost:4200,construction:{shell:5,finish:5,style:'assembly',lift:3.2},height:5.8,
  track:{launch:1,return:4,dock:1,speed:2.7},
  ride:{kind:'track',appeal:['family','water'],price:6,slots:Array.from({length:4},(_,i)=>({forward:i<2?.39:-.42,lateral:i%2?.32:-.32,y:.23,accessible:false}))},
  ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:1.5},{role:'exit',x:4,z:4,dx:0,dz:1,apron:1.5}]},
 lemonade:{name:'Lemonade stand',cat:'shops',w:2,h:2,cost:450,construction:{shell:3,finish:3,style:'assembly',lift:2},tags:['drinks'],service:{effects:{thirst:{threshold:60,relief:50}},price:3,seconds:1.5,capacity:2,unit:'drink',servedThought:'refreshed',moodBonus:12,visitRelief:8,seekWithoutShop:true}},
 restroom:{name:'Universal toilet',cat:'shops',w:2,h:2,cost:500,height:5.31,tags:['toilet'],construction:{shell:3,finish:3,style:'assembly',lift:2.7},service:{indoor:true,capacity:4,seconds:5,dwellVariation:.35,queueCapacity:6,doorInset:1.3,price:0,effects:{toilet:{threshold:60,relief:100}},seekingThought:'toilet',waitingThought:'toiletWait',servedThought:'toiletRelieved'}},
 restaurant:{name:'Garden Restaurant',cat:'shops',w:9,h:6,cost:4800,height:4.75,tags:['food','drinks','seating'],construction:{shell:10,finish:8,style:'assembly',lift:3.3},service:{indoor:true,capacity:50,maxCapacity:50,seconds:22.5,dwellVariation:1,durationRange:[15,30],doorInset:5.12,centerAccess:true,activity:'dining',tables:restaurantTables,slots:restaurantSeats,price:12,effects:{hunger:{threshold:60,relief:100},thirst:{threshold:60,relief:100}},seekingThought:'dining',servedThought:'mealEnjoyed',moodBonus:18,visitRelief:15,unit:'meal'}},
 balloon_shop:{name:'Balloon gift shop',cat:'shops',w:2,h:2,cost:850,height:4.25,tags:['gifts','souvenirs'],construction:{shell:4,finish:4,style:'shop'},service:{indoor:true,capacity:4,seconds:8,dwellVariation:.85,price:0,effects:{},servedThought:'browsed'}},
 burger:{name:'Burger stand',cat:'shops',w:2,h:2,cost:600,construction:{shell:3,finish:3,style:'assembly',lift:2},tags:['food'],service:{effects:{hunger:{threshold:60,relief:55}},price:5,seconds:2,capacity:2,unit:'burger',servedThought:'fed'}},
 tree:{name:'Shade tree',cat:'scenery',w:1,h:1,cost:90},flower:{name:'Flower bed',cat:'scenery',w:1,h:1,cost:55},bench:{facing:true,name:'Park bench',cat:'scenery',w:1,h:1,cost:75,tags:['seating'],amenity:benchRest},
 pine:{name:"Pine tree",cat:'scenery',w:1,h:1,cost:110,height:3.7},
 birch:{name:"Birch tree",cat:'scenery',w:1,h:1,cost:120,height:3.6},
 maple:{name:"Autumn maple",cat:'scenery',w:1,h:1,cost:135,height:2.9},
 palm:{name:"Palm tree",cat:'scenery',w:1,h:1,cost:145,height:3.4},
 roses:{name:"Rose planter",cat:'scenery',w:1,h:1,cost:75,height:0.68},
 tulips:{name:"Tulip bed",cat:'scenery',w:1,h:1,cost:65,height:0.65},
 sunflowers:{name:"Sunflower bed",cat:'scenery',w:1,h:1,cost:85,height:1.25},
 shrub:{name:"Rounded shrub",cat:'scenery',w:1,h:1,cost:45,height:0.9},
 hedge:{name:"Trimmed hedge",cat:'scenery',w:1,h:1,cost:60,height:0.92},
 topiary:{name:"Topiary",cat:'scenery',w:1,h:1,cost:100,height:1.85},
 ornamental_grass:{name:"Ornamental grass",cat:'scenery',w:1,h:1,cost:40,height:0.8},
 iron_bench:{facing:true,name:"Ornate bench",cat:'scenery',w:1,h:1,cost:110,height:0.85,tags:['seating'],amenity:benchRest},
 picnic:{name:"Picnic table",cat:'scenery',w:1,h:1,cost:145,height:0.85,tags:['seating']},
 bin:{facing:true,name:"Park bin",cat:'scenery',w:1,h:1,cost:35,height:0.82,tags:['waste-disposal']},
 lantern:{name:"Garden lantern",cat:'scenery',w:1,h:1,cost:85,height:2.15},
 tall_lamp:{name:"Tall park lamp",cat:'scenery',w:1,h:1,cost:160,height:3.5},
 fountain:{name:"Stone fountain",cat:'scenery',w:1,h:1,cost:240,height:1.55},
 statue:{name:"Star monument",cat:'scenery',w:1,h:1,cost:190,height:2.4},
 grand_fountain:{name:"Grand fountain",cat:'scenery',w:2,h:2,cost:620,height:2.8},
 flower_island:{name:"Flower island",cat:'scenery',w:2,h:2,cost:210,height:0.9},
 garden_gazebo:{name:"Garden gazebo",cat:'scenery',w:2,h:2,cost:480,height:3.4,tags:['seating', 'shelter']},
 hedge_row:{name:"Long hedge",cat:'scenery',w:2,h:1,cost:110,height:1.1},
 lily_pond:{name:"Lily pond",cat:'scenery',w:3,h:2,cost:540,height:1}
 };
 const rideGroups=[
  {key:'scenic',title:'Scenic',symbol:'ride-scenic',ids:[]},
  {key:'thrill',title:'Thrill',symbol:'ride-thrill',ids:['coaster','splash']},
  {key:'gentle',title:'Gentle',symbol:'i-wheel',ids:['carousel','ferris_wheel']},
  {key:'children',title:'Children',symbol:'i-play-area',ids:['mini_roundabout']}
 ];
 // Future entries are display-only names, never asset IDs or operational buildings.
 const facilityGroups=[
  {key:'staff',title:'Staff',symbol:'i-staff',ids:['recruitment','staff_lounge'],future:['Information booth']},
  {key:'hygiene',title:'Hygiene',symbol:'facility-hygiene',ids:['restroom'],future:['Showers']},
  {key:'medical',title:'Medical',symbol:'facility-medical',ids:[],future:['First aid stall','Medical building']},
  {key:'waste',title:'Waste',symbol:'facility-waste',ids:['bin'],future:['Recycling building']},
  {key:'utilities',title:'Utilities',symbol:'facility-utilities',ids:[],future:['Power','Water']},
  {key:'security',title:'Security',symbol:'facility-security',ids:[],future:['CCTV station','Security cameras']}
 ];
 const sceneryGroups=[{"key":"trees","title":"Trees","icon":"tree","ids":["tree","pine","birch","maple","palm"]},{"key":"flowers","title":"Flowers","icon":"flower","ids":["flower","roses","tulips","sunflowers","flower_island"]},{"key":"shrubs","title":"Shrubs","icon":"shrubs","ids":["shrub","hedge","topiary","ornamental_grass","hedge_row"]},{"key":"furniture","title":"Furniture","icon":"bench","ids":["bench","iron_bench","picnic","garden_gazebo"]},{"key":"decor","title":"Decor","icon":"decor","ids":["lantern","tall_lamp","fountain","statue","grand_fountain","lily_pond"]}];
 // Role metadata is the single source for recruitment, job eligibility and staff appearance.
 const staffRoles=Object.freeze({
  mechanic:{id:'mechanic',name:'Mechanic',icon:'⚙',description:'Keep attractions running and maintain park equipment.',recruitable:true,uniform:{hair:'#392d2a',shirt:'#f5f2e9',bib:'#346da3',hat:'#f7d34e',hatStyle:'helmet',trousers:'#405474',portrait:'#397f89'}},
  janitor:{id:'janitor',name:'Janitor',icon:'✦',description:'Keep paths, facilities and public spaces clean. Cleaning jobs follow in the next update.',recruitable:true,uniform:{shirt:'#f0e8cf',bib:'#34865b',hat:'#34865b',hatStyle:'cap',trousers:'#315b48',portrait:'#34865b',tool:'mop',pouch:'#bda875'}},
  security:{id:'security',name:'Security',icon:'⬟',description:'Help maintain a safe and orderly park.'},
  medic:{id:'medic',name:'Medic',icon:'✚',description:'Provide first aid and visitor care.'},
  scientist:{id:'scientist',name:'Scientist',icon:'⚗',description:'Research new attractions and improvements.'},
  entertainer:{id:'entertainer',name:'Entertainer',icon:'★',description:'Bring energy and enjoyment to visitors.'}
 });
 const staffCandidates=Object.freeze({
  maya:{roleId:'mechanic',name:'Maya Patel',age:29,stars:4,pace:2.2,hunger:18,cost:350,skin:'#b9815d',portrait:{hair:'#302337',light:'#d99e77',shirt:'#397f89',bg:'#345d72',style:'long'}},
  lucas:{roleId:'mechanic',name:'Lucas Chen',age:42,stars:5,pace:1.95,hunger:24,cost:450,skin:'#d7a07b',portrait:{hair:'#252d39',light:'#edbb98',shirt:'#436d9d',bg:'#3c587c',style:'short',glasses:true}},
  sam:{roleId:'mechanic',name:'Sam Brooks',age:24,stars:3,pace:2.45,hunger:15,cost:250,skin:'#a06b4c',portrait:{hair:'#3b2a25',light:'#c18c68',shirt:'#437f79',bg:'#315f60',style:'curl'}},
  janitor_ella:{roleId:'janitor',name:'Ella Morgan',age:32,stars:4,pace:2.2,hunger:18,cost:300,skin:'#d5a17d',portrait:{hair:'#623b2e',light:'#eac19f',bg:'#365f51',style:'long'}},
  janitor_noah:{roleId:'janitor',name:'Noah Rivera',age:46,stars:5,pace:1.95,hunger:22,cost:400,skin:'#ad7656',portrait:{hair:'#352b26',light:'#ca946f',bg:'#385e51',style:'short',glasses:true}},
  janitor_amina:{roleId:'janitor',name:'Amina Okafor',age:25,stars:3,pace:2.45,hunger:15,cost:200,skin:'#875a43',portrait:{hair:'#2e2523',light:'#ab7858',bg:'#345b54',style:'curl'}}
 });
 const staffRoleFor=id=>staffRoles[staffCandidates[id]?.roleId]??null;
 const staffApplicants=roleId=>Object.entries(staffCandidates).filter(([,candidate])=>candidate.roleId===roleId);
 const catalogue={paths:{title:'Paths',icon:'path',ids:['garden','plaza','queue']},rides:{title:'Rides',icon:'wheel',ids:rideGroups.flatMap(g=>g.ids),groups:rideGroups,defaultGroup:'gentle'},carnival:{title:'Carnival Games',icon:'carnival',ids:['carnival_water_blaster']},shops:{title:'Food & shops',icon:'shop',ids:['lemonade','burger','restaurant','balloon_shop']},scenery:{title:'Scenery',icon:'tree',ids:sceneryGroups.flatMap(g=>g.ids),groups:sceneryGroups},facilities:{title:'Facilities',icon:'facility',ids:facilityGroups.flatMap(g=>g.ids),groups:facilityGroups,defaultGroup:'staff'},manage:{title:'Park management',icon:'chart',ids:['land'],future:['Finances','Guest thoughts','Park rating']}};
 const categoryTags={paths:'path',rides:'ride',play:'play-area',shops:'shop',carnival:'carnival-game',scenery:'scenery',staff:'staff',manage:'management'};
 // Device-local build shortcuts contain stable, currently catalogued asset IDs only.
 const FAVORITES='gpt-theme-park-favorites-v1',FAVORITE_LIMIT=10;
 const favoriteAssets=new Set(Object.entries(catalogue).filter(([key])=>key!=='manage').flatMap(([,c])=>c.ids||[]));
 const canFavorite=id=>favoriteAssets.has(id);
 function normalizeFavorites(raw){
  const result=[];
  if(Array.isArray(raw))for(const id of raw){
   if(canFavorite(id)&&!result.includes(id))result.push(id);
   if(result.length===FAVORITE_LIMIT)break;
  }
  return result;
 }
 function toggleFavorite(raw,id){
  const ids=normalizeFavorites(raw);
  if(!canFavorite(id))return {ok:false,ids,reason:'This tool cannot be favorited'};
  const index=ids.indexOf(id);
  if(index>=0){ids.splice(index,1);return {ok:true,ids}}
  if(ids.length>=FAVORITE_LIMIT)return {ok:false,ids,reason:'Favorites full · Remove an item first (10 maximum)'};
  ids.push(id);return {ok:true,ids};
 }
 const rideTypeTags={ferris:'flat-ride',coaster:'coaster',track:'water-ride',flat:'flat-ride'};
 const sceneryGroupById=new Map(sceneryGroups.flatMap(group=>group.ids.map(id=>[id,group.key])));
 const tagLabels={
  path:'Path',ride:'Ride','play-area':'Play Area',shop:'Shop','carnival-game':'Carnival Game',competitive:'Competitive',scenery:'Scenery',staff:'Staff','staff-only':'Staff only',recruitment:'Recruitment',management:'Management',
  'land-expansion':'Land expansion','public-path':'Public path','garden-path':'Garden path',
  'plaza-paving':'Plaza paving','queue-path':'Queue path',
  coaster:'Coaster','water-ride':'Water ride','flat-ride':'Flat ride',
  food:'Food',drinks:'Drinks',gifts:'Gifts',souvenirs:'Souvenirs',hunger:'Hunger',thirst:'Thirst',toilet:'Toilet',stamina:'Rest',
  rest:'Rest',gentle:'Gentle',family:'Family',thrill:'Thrill',water:'Water',
  seating:'Seating',shelter:'Shelter','waste-disposal':'Waste disposal',
  ...Object.fromEntries(sceneryGroups.map(group=>[group.key,group.title]))
 };
 // Category, catalogue subtype, then capabilities, need effects and audience.
 function buildingTagIds(id){
  const item=items[id];
  if(!item)return [];
  const subtype=item.ride?rideTypeTags[item.ride.kind||'flat']:sceneryGroupById.get(id);
  return [...new Set([categoryTags[item.cat],subtype,...(item.tags||[]),
   ...Object.keys(item.service?.effects||{}),...(item.ride?.appeal||item.carnival?.appeal||[])])]
   .filter(key=>Object.hasOwn(tagLabels,key));
 }
 const buildingTags=id=>buildingTagIds(id).map(key=>tagLabels[key]);
 const defaults=()=>({version:3,minutes:540,speed:1,cash:100000,builds:[]});
 function footprint(id,x,z,rot=0){const i=items[id];if(!i)return null;return {x,z,w:rot%2?i.h:i.w,h:rot%2?i.w:i.h}}
 const publicPath=id=>items[id]?.cat==='paths'&&id!=='queue';
 const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.z===b.z;
 const adjacent=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)===1;
 const ownerKey=b=>b.x+':'+b.z;
 function ports(id,x,z,rot=0){
  const i=items[id];if(!i?.ports)return [];
  return i.ports.map(p=>{let X=p.x,Z=p.z,dx=p.dx,dz=p.dz,w=i.w,h=i.h;
   for(let k=0;k<rot;k++){[X,Z]=[h-1-Z,X];[dx,dz]=[-dz,dx];[w,h]=[h,w]}
   return {role:p.role,x:x+X,z:z+Z,dx,dz,owner:x+':'+z};
  });
 }
 const buildingPorts=b=>ports(b.id,b.x,b.z,b.rot);
 function accessMap(s){const m=new Map();for(const b of s.builds)for(const p of buildingPorts(b))if(inside(p.x,p.z))m.set(tileKey(p),p);return m}
 function at(s,map,x,z){return inside(x,z)?s.builds[map.get(tileKey({x,z}))]:undefined}
 function cells(f){const a=[];for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++)a.push(tileKey({x,z}));return a}
 function reserved(x,z){return z===GRID-1&&x>=17&&x<=22}
 // Public paths remain the primary occupancy layer; scenery is a separate removable overlay.
 function register(map,b,i){if(!map.scenery)map.scenery=new Map();for(const k of cells(footprint(b.id,b.x,b.z,b.rot))){if(items[b.id].cat==='scenery'){map.scenery.set(k,i);if(!map.has(k))map.set(k,i)}else map.set(k,i)}}
 function occupancy(s){const map=new Map();s.builds.forEach((b,i)=>register(map,b,i));return map}
 function removalIndex(s,x,z,map=occupancy(s)){if(!inside(x,z))return undefined;const k=tileKey({x,z});return map.scenery?.get(k)??map.get(k)}
 function sceneryPaving(s,b,map=occupancy(s)){if(items[b.id]?.cat!=='scenery')return null;for(const k of cells(footprint(b.id,b.x,b.z,b.rot))){const base=s.builds[map.get(k)];if(publicPath(base?.id))return base.id}return null}
 const visitLimits={visitCapacity:[1,24],visitSeconds:[1,120]};
 function setVisitSetting(b,key,value){
  if(!items[b.id]?.service?.indoor||!Object.hasOwn(visitLimits,key)||!Number.isFinite(value))return false;
  const [min,defaultMax]=visitLimits[key],max=key==='visitCapacity'?(items[b.id].service.maxCapacity??defaultMax):defaultMax;
  b[key]=Math.min(max,Math.max(min,Math.round(value)));
  return true;
 }
 function rideMaxAge(b){return b.maxRideAge??items[b.id]?.ride?.maxAge}
 function setRideMaxAge(b,value){
  const ride=items[b.id]?.ride;
  if(!ride?.adjustableMaxAge||!Number.isFinite(value))return false;
  b.maxRideAge=Math.max(ride.minAge??0,Math.min(ride.maxAge,Math.round(value)));
  return true;
 }
 function usesFrontage(id){
  const item=items[id];
  return !!(item&&(item.service||item.carnival||item.staffRest||item.cat==='shops'||item.recruitment));
 }
 // A facing capability is separate from path access: future cameras and props
 // can opt in without becoming shops or changing their navigation.
 function hasFacing(id){const item=items[id];return !!(item&&(item.facing??(item.ports?.length>0||usesFrontage(id))))}
 function wheelRotates(id){const item=items[id];return !!(item&&item.cat!=='paths'&&id!=='land'&&(hasFacing(id)||item.w!==item.h))}
 function placementFacing(id,f,rot=0){
  if(!f||!hasFacing(id))return null;
  const [dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][rot];
  const x=(f.x+f.w/2)*TILE,z=(f.z+f.h/2)*TILE,edge=(dx?f.w:f.h)*TILE/2;
  return {x:x+dx*edge,z:z+dz*edge,dx,dz,width:(dx?f.h:f.w)*TILE};
 }
 function shopFront(b) {
  if(!usesFrontage(b.id))return null;
  const f=footprint(b.id,b.x,b.z,b.rot),[dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][b.rot];
  const x=f.x+(f.w-1)/2,z=f.z+(f.h-1)/2,depth=dx?f.w:f.h,width=dx?f.h:f.w;
  const edge=(depth+1)/2,offset=(width-1)/2;
  return {x:x*TILE+1,z:z*TILE+1,dx,dz,edge:depth*TILE/2,
   ...(width%2?{middle:{x:x+dx*edge,z:z+dz*edge}}:{}),
   left:{x:x+dx*edge-dz*offset,z:z+dz*edge+dx*offset},
   right:{x:x+dx*edge+dz*offset,z:z+dz*edge-dx*offset}};
 }
 function frontageTiles(front) {
  const {left,right,dx,dz}=front;
  const width=Math.round(Math.hypot(right.x-left.x,right.z-left.z))+1;
  return Array.from({length:width},(_,i)=>({x:left.x+dz*i,z:left.z-dx*i}));
 }
 function shopPaving(s,b,map) {
  const front=shopFront(b);
  if(!front)return null;
  for(const p of items[b.id].carnival?frontageTiles(front):[front.middle,front.left,front.right].filter(Boolean)){
   const tile=at(s,map,p.x,p.z);
   if(items[b.id].carnival?tile?.id==='plaza':publicPath(tile?.id))return tile.id;
  }
  return null;
 }
 function shopPlacement(s,id,t,rotation,map=occupancy(s),lockRotation=false) {
  const f=footprint(id,0,0,rotation),fallback={id,x:t.x-Math.floor(f.w/2),z:t.z-Math.floor(f.h/2),rot:rotation};
  if(!usesFrontage(id))return fallback;
  if(shopPaving(s,fallback,map)&&check(s,id,fallback.x,fallback.z,rotation,map).ok)return fallback;
  const candidates=[],carnival=items[id].carnival;
  for(let rot=0;rot<4;rot++){
   if(lockRotation&&rot!==rotation)continue;
   const size=footprint(id,0,0,rot),radius=carnival?Math.ceil(Math.max(size.w,size.h)/2):1;
   for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){
    const x=t.x-Math.floor(size.w/2)+dx,z=t.z-Math.floor(size.h/2)+dz,b={id,x,z,rot};
    const distance=Math.hypot(x+(size.w-1)/2-t.x,z+(size.h-1)/2-t.z);
    if(distance>(carnival?radius+.6:1.7)||!shopPaving(s,b,map))continue;
    if(check(s,id,x,z,rot,map).ok)candidates.push({b,score:distance+(rot===rotation?0:.15)});
   }
  }
  return candidates.sort((a,b)=>a.score-b.score)[0]?.b||fallback;
 }
 const trackCache=new WeakMap();
 function routeTiles(b) {
  let tiles=trackCache.get(b.route);
  if(!tiles){tiles=T.covered(T.route(b,items[b.id]));trackCache.set(b.route,tiles)}
  return tiles;
 }
 function tracks(builds,skip=null) {
  const tiles=new Set();
  for(const b of builds){
   if(b===skip||!b.route)continue;
   for(const p of routeTiles(b))if(inside(p.x,p.z))tiles.add(tileKey(p));
   tiles.add(tileKey(T.anchors(b,items[b.id]).return));
  }
  return tiles;
 }
 function trackPlan(s,b,p) {
  if(!b?.route||!s.builds.includes(b))return {ok:false,reason:'Select an unfinished ride'};
  const map=occupancy(s),access=accessMap(s),other=tracks(s.builds,b);
  return T.plan(b,items[b.id],p,tile=>{
   const k=tileKey(tile);
   if(!owned(s,tile.x,tile.z)||reserved(tile.x,tile.z))return 'Keep track within owned land and clear of the gate';
   if(other.has(k))return 'Flat tracks cannot intersect each other';
   if(map.has(k)||access.has(k))return 'Track needs clear ground';
   return '';
  });
 }
 function addTrack(s,b,p) {
  const plan=trackPlan(s,b,p);
  if(plan.ok)b.route=plan.route;
  return plan;
 }
 function undoTrack(b) {
  if(!b?.route||b.route.complete||!b.route.points.length)return false;
  b.route={points:b.route.points.slice(0,-1),complete:false};
  return true;
 }
 const bridgeCache=new WeakMap();
 function trackLine(b,paths) {
  const line=T.route(b,items[b.id]);
  if(!b.route.complete)return line;
  const tiles=routeTiles(b).filter(p=>paths.has(tileKey(p)));
  if(!tiles.length)return line;
  const key=tiles.map(tileKey).join(',');
  const cached=bridgeCache.get(b.route);
  if(cached?.key===key)return cached.line;
  const raised=T.bridge(line,tiles);
  bridgeCache.set(b.route,{key,line:raised});
  return raised;
 }
 function check(s,id,x,z,rot=0,map=occupancy(s),ignoreCash=false){
 const f=footprint(id,x,z,rot);if(!f||!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(rot)||rot<0||rot>3)return {ok:false,reason:'Invalid footprint'};
 if(id==='land')return {ok:false,reason:'Use the land purchase tool'};
 if(!inside(x,z)||!inside(x+f.w-1,z+f.h-1))return {ok:false,reason:'Outside owned park land'};
 for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){if(!owned(s,X,Z))return {ok:false,reason:'Outside owned park land'};if(reserved(X,Z)&&items[id].cat!=='paths')return {ok:false,reason:'Keep the entrance clear'};const k=tileKey({x:X,z:Z}),base=s.builds[map.get(k)];if(map.has(k)&&!(ignoreCash&&items[id].cat==='scenery'&&publicPath(base?.id)&&!map.scenery?.has(k)))return {ok:false,reason:'Space already occupied'}}
 if(!ignoreCash){
  if(id==='queue')return {ok:false,reason:'Start a queue from a ride entrance'};
  const access=accessMap(s),channels=tracks(s.builds);
  for(const k of cells(f))if(channels.has(k)&&!publicPath(id))return {ok:false,reason:'Keep the ride track clear'};
  for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){const p=access.get(tileKey({x:X,z:Z}));if(p&&!(p.role==='exit'&&publicPath(id)))return {ok:false,reason:p.role==='entrance'?'Reserved ride queue entrance':'Keep ride exit clear'}}
  for(const p of ports(id,x,z,rot)){
   if(!owned(s,p.x,p.z)||reserved(p.x,p.z)||access.has(tileKey(p))||channels.has(tileKey(p)))return {ok:false,reason:'Entrance and exit need clear tiles'};
   const b=at(s,map,p.x,p.z);if(map.scenery?.has(tileKey(p))||b&&!(p.role==='exit'&&publicPath(b.id)))return {ok:false,reason:'Entrance and exit need clear tiles'};
  }
  if(items[id].track){
   const sockets=T.anchors({id,x,z,rot},items[id]);
   for(const p of [sockets.launch,sockets.return])if(!owned(s,p.x,p.z)||reserved(p.x,p.z)||map.has(tileKey(p))||access.has(tileKey(p))||channels.has(tileKey(p)))return {ok:false,reason:'Leave space behind the station for both track sockets'};
  }
  if(publicPath(id)&&tracks(s.builds.filter(b=>b.route&&!b.route.complete)).has(tileKey({x,z})))return {ok:false,reason:'Complete the ride circuit before crossing it'};
 }
 if(!ignoreCash&&s.cash<items[id].cost)return {ok:false,reason:'Not enough cash'};
 return {ok:true,reason:'Ready to build',f};
 }
 const HOARD_RISE=1.4; // park minutes, included in the existing shell phase
 function constructionTime(id){
  const c=items[id]?.construction;
  return c?c.shell+c.finish:0;
 }
 // Shared building lifecycle: legacy open=false is manual closure.
 const shutdownReasons=Object.freeze(['manual','breakdown','hazard']);
 const maintainable=b=>{const i=items[b?.id];return !!(i&&(i.ride||i.service||i.carnival||i.staffRest||i.recruitment||i.amenity))};
 const condition=b=>Math.max(0,Math.min(100,Number.isFinite(b?.condition)?b.condition:100));
 // Shared ratings and maintenance attributes; 50 is the neutral baseline.
 const conditionRatings=Object.freeze([
  {min:95,id:'excellent',label:'Excellent',happiness:1.10},
  {min:85,id:'very-good',label:'Very good',happiness:1.05},
  {min:70,id:'good',label:'Good',happiness:1},
  {min:55,id:'fair',label:'Fair',happiness:.98},
  {min:40,id:'worn',label:'Worn',happiness:.95},
  {min:20,id:'poor',label:'Poor',happiness:.90},
  {min:0,id:'critical',label:'Critical',happiness:.80}
 ].map(Object.freeze));
 const failedRating=Object.freeze({id:'failed',label:'Failed',happiness:0});
 function conditionRating(b){const c=condition(b);return c===0?failedRating:conditionRatings.find(r=>c>=r.min)}
 const maintenanceAttribute=(b,key)=>{
  const base=items[b?.id]?.maintenanceStats?.[key]??50;
  const bonus=b?.[key+'Bonus'];
  return Math.max(0,Math.min(100,base+(Number.isFinite(bonus)?bonus:0)));
 };
 const durability=b=>maintenanceAttribute(b,'durability');
 const resistance=b=>maintenanceAttribute(b,'resistance');
 const maintenanceFactor=value=>1-(value-50)/100;
 const rideHappinessMultiplier=b=>conditionRating(b).happiness;
 const breakdownThreshold=b=>items[b.id]?.carnival?.maintenance.threshold??40;
 const isDown=b=>!!b&&(b.open===false||b.breakdown===true||b.hazard===true||!!(items[b.id]?.carnival&&condition(b)<breakdownThreshold(b)));
 function downReasons(b){return shutdownReasons.filter(reason=>reason==='manual'?b.open===false:reason==='breakdown'?b.breakdown===true||!!(items[b.id]?.carnival&&condition(b)<breakdownThreshold(b)):b.hazard===true)}
 function setDownReason(b,reason,active){
  if(!maintainable(b)||!shutdownReasons.includes(reason))return false;
  if(reason==='manual')b.open=!active;
  else if(active)b[reason]=true;
  else {delete b[reason];if(reason==='breakdown')delete b.repairWork;}
  return true;
 }
 function copyLifecycle(b,source){
  if(!maintainable(b))return;
  if(Number.isFinite(source.condition))b.condition=condition(source);
  for(const key of ['durabilityBonus','resistanceBonus'])if(Number.isFinite(source[key]))b[key]=Math.max(-100,Math.min(100,source[key]));
  if(Number.isFinite(source.wearMultiplier))b.wearMultiplier=Math.max(.8,Math.min(2.25,source.wearMultiplier));
  for(const reason of ['breakdown','hazard'])if(source[reason]===true)b[reason]=true;
  if(b.breakdown&&items[b.id]?.ride&&Number.isFinite(source.repairWork))
   b.repairWork=Math.max(0,Math.min(1,source.repairWork));
 }
 // One pass per elapsed park minute, not per frame or guest.
 function tickWear(builds,minutes,random=Math.random,rideOperations=null){
  if(!Number.isFinite(minutes)||minutes<=0)return;
  for(const b of builds){
   if(!maintainable(b)||constructing(b))continue;
   const item=items[b.id],ride=!!item.ride,mechanical=ride||!!item.carnival;
   if(!Number.isFinite(b.wearMultiplier))b.wearMultiplier=ride&&random()<.15?1.5+random()*.75:.8+random()*.4;
   const base=mechanical?1.2:.6;
   const operation=ride&&rideOperations?.get(ownerKey(b));
   // A stationary ride ages slowly; mechanical motion and passenger load cause most wear.
   // Finish an occupied cycle at its normal wear rate even during safe evacuation.
   let rate=isDown(b)?.25:1;
   if(ride){
    if(operation?.phase==='running'){
     const count=operation.riders?.length??0;
     const capacity=Math.max(1,operation.def?.slots?.length??item.ride.slots.length);
     rate=count>0?.65+.45*Math.min(1,count/capacity):.25;
    }else if(isDown(b))rate=.05;
    else if(rideOperations)rate=operation?.riders?.length?.15:.10;
   }
   b.condition=Math.max(0,condition(b)-base*b.wearMultiplier*minutes/1440*rate*maintenanceFactor(durability(b)));
   const threshold=breakdownThreshold(b);
   if(mechanical&&!b.breakdown&&b.condition<=threshold){
    const hazardPerHour=(.01+.11*(1-b.condition/threshold))*maintenanceFactor(resistance(b));
    if(b.condition<=0||random()<1-Math.exp(-hazardPerHour*minutes/60))setDownReason(b,'breakdown',true);
   }
  }
 }
 const repairCost=b=>items[b.id]?.carnival?.maintenance.cost??Math.max(10,Math.ceil((items[b.id]?.cost??0)*.12*(100-condition(b))/100));
 function finishRepair(b){
  if(!maintainable(b)||constructing(b))return false;
  b.condition=100;setDownReason(b,'breakdown',false);return true;
 }
 function repairBuilding(b,state){
  if(!maintainable(b)||constructing(b)||(condition(b)>=100&&!b.breakdown)||state.cash<repairCost(b))return false;
  state.cash-=repairCost(b);return finishRepair(b);
 }
 function buildingState(b,operation){
  if(operation?.evacuating||(isDown(b)&&(operation?.queue?.length||operation?.riders?.length)))return 'closing';
  if(operation?.broken||downReasons(b).includes('breakdown'))return 'broken';
  if(b.hazard===true)return 'hazard';
  if(b.open===false)return 'closed';
  if(constructing(b))return 'construction';
  if(operation&&!operation.ready)return 'setup';
  return 'active';
 }
 function constructing(b){return Number.isFinite(b?.completesAt)&&constructionTime(b.id)>0}
 function constructionStatus(b,minutes){
  if(!constructing(b)||b.completesAt<=minutes)return null;
  const c=items[b.id].construction,remaining=b.completesAt-minutes;
  const rawElapsed=c.shell+c.finish-remaining,rise=Math.min(HOARD_RISE,c.shell*.5),elapsed=Math.abs(rawElapsed-rise)<1e-8?rise:rawElapsed;
  return {remaining,wallRise:Math.max(0,Math.min(1,elapsed/rise)),
   shell:Math.max(0,Math.min(1,(elapsed-rise)/(c.shell-rise))),
   finish:Math.max(0,1-remaining/c.finish)};
 }
 function finishConstruction(builds,minutes){
  let changed=false;
  for(const b of builds){
   if(!constructing(b)||b.completesAt>minutes)continue;
   delete b.completesAt;changed=true;
  }
  return changed;
 }
 function newBuild(s,id,x,z,rot){
  const build={id,x,z,rot},duration=constructionTime(id);
  if(id==='recruitment'||id==='staff_lounge'||id==='ferris_wheel')build.layout=2;
  if(duration)build.completesAt=s.minutes+duration;
  if(items[id].track)build.route={points:[],complete:false};
  return build;
 }
 function place(s,id,x,z,rot=0){
  const r=check(s,id,x,z,rot);if(!r.ok)return r;
  r.build=newBuild(s,id,x,z,rot);s.builds.push(r.build);s.cash-=items[id].cost;return r;
 }
 // Fill the available tiles in a bounded rectangle with one transaction.
 const PATH_LIMIT=64;
 function pathRect(s,id,a,b,map=occupancy(s)){
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger)||!items[id]||!publicPath(id))return {ok:false,reason:'Invalid path selection',f:null,tiles:[],cost:0};
  const f={x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1};
  const fail=reason=>({ok:false,reason,f,tiles:[],count:0,cost:0});
  if(!inside(f.x,f.z)||!inside(f.x+f.w-1,f.z+f.h-1))return fail('Outside park boundary');
  if(f.w>PATH_LIMIT||f.h>PATH_LIMIT)return fail('Maximum '+PATH_LIMIT+' × '+PATH_LIMIT+' tiles per selection');
  const tiles=[],access=accessMap(s),drafts=tracks(s.builds.filter(b=>b.route&&!b.route.complete));
  for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++){
   const k=tileKey({x,z});
   if(!owned(s,x,z)||map.has(k)||drafts.has(k)||access.get(k)?.role==='entrance')continue;
   tiles.push({id,x,z,rot:0});
  }
  const count=tiles.length,cost=count*items[id].cost;
  if(!count)return fail('No open tiles to pave');
  if(s.cash<cost)return {ok:false,reason:'Not enough cash',f,tiles,count,cost};
  // Order the visual cascade from the selected start corner.
  tiles.sort((p,q)=>(Math.abs(p.x-a.x)+Math.abs(p.z-a.z))-(Math.abs(q.x-a.x)+Math.abs(q.z-a.z)));
  return {ok:true,reason:'Select end to build',f,tiles,count,cost};
 }
 function placePaths(s,id,a,b){const r=pathRect(s,id,a,b);if(!r.ok)return r;s.builds.push(...r.tiles);s.cash-=r.cost;return r}
 function queueChain(s,owner){return s.builds.filter(b=>b.id==='queue'&&b.owner===owner).sort((a,b)=>a.order-b.order)}
 function publicNeighbors(s,map,p){return [{x:p.x+1,z:p.z},{x:p.x-1,z:p.z},{x:p.x,z:p.z+1},{x:p.x,z:p.z-1}].filter(n=>publicPath(at(s,map,n.x,n.z)?.id)).sort((a,b)=>map.get(tileKey(a))-map.get(tileKey(b)))}
 function queueInfo(s,owner,map=occupancy(s)){
  const ride=s.builds.find(b=>items[b.id]?.ports&&ownerKey(b)===owner);if(!ride)return null;
  const entry=buildingPorts(ride).find(p=>p.role==='entrance');if(!entry)return null;const chain=queueChain(s,owner),tail=chain.at(-1)||entry;
  const links=chain.length?publicNeighbors(s,map,tail):[];
  return {ride,entry,chain,tail,complete:links.length>0,connection:links[0]||null,connections:links};
 }
 function queueStart(s,a,map=occupancy(s)){
  if(!a||!inside(a.x,a.z))return null;
  const b=at(s,map,a.x,a.z),p=accessMap(s).get(tileKey(a));
  const q=b?.id==='queue'?queueInfo(s,b.owner,map):p?.role==='entrance'?queueInfo(s,p.owner,map):null;
  return q&&same(q.tail,a)?q:null;
 }
 function queuePlan(s,a,b,map=occupancy(s)){
  const f=a&&b?{x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1}:null;
  const fail=reason=>({ok:false,reason,f,tiles:[],count:0,cost:0});
  if(!a||!b||!owned(s,a.x,a.z)||!owned(s,b.x,b.z))return fail('Outside park boundary');
  if(a.x!==b.x&&a.z!==b.z)return fail('Queue must be a single straight line');
  const q=queueStart(s,a,map);if(!q)return fail('Start at a ride entrance or queue endpoint');
  // An existing public connection is provisional: only the final chain tile connects.
  const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),len=Math.abs(b.x-a.x)+Math.abs(b.z-a.z);
  if(len+(q.chain.length?0:1)>PATH_LIMIT)return fail('Maximum '+PATH_LIMIT+' tiles per segment');
  const tiles=[],access=accessMap(s),channels=tracks(s.builds),start=q.chain.length?1:0,owner=ownerKey(q.ride);
  for(let n=start;n<=len;n++){
   const x=a.x+dx*n,z=a.z+dz*n,existing=at(s,map,x,z),p=access.get(tileKey({x,z}));
   if(existing){if(n===len&&publicPath(existing.id)&&tiles.length)break;return fail('Queue cannot intersect existing construction')}
   if(channels.has(tileKey({x,z})))return fail('Queue cannot cross a ride track');
   if(!owned(s,x,z)||reserved(x,z)||p&&(p.role!=='entrance'||p.owner!==owner))return fail('Keep entrances and exits clear');
   
   tiles.push({id:'queue',x,z,rot:0,owner,order:q.chain.length+tiles.length});
  }
  if(!tiles.length)return fail('Choose an end beyond the queue endpoint');
  const cost=tiles.length*items.queue.cost;if(cost>s.cash)return fail('Not enough cash');
  return {ok:true,reason:publicNeighbors(s,map,tiles.at(-1)).length?'Connect to public path':'Extend queue',f,tiles,count:tiles.length,cost};
 }
 function placeQueue(s,a,b){const r=queuePlan(s,a,b);if(r.ok){s.builds.push(...r.tiles);s.cash-=r.cost}return r}
 function removalReason(s,b){if(b?.id==='queue'&&queueChain(s,b.owner).at(-1)!==b)return 'Remove queue from its free end';if(items[b?.id]?.ports&&queueChain(s,ownerKey(b)).length)return 'Remove the ride queue from its end first';return ''}
 function remove(s,x,z){if(!inside(x,z))return false;const n=removalIndex(s,x,z);if(n===undefined||removalReason(s,s.builds[n]))return false;s.builds.splice(n,1);return true}
 // Pure selection and dependency planning: no mutation until the UI confirms.
 // A rectangle includes both occupancy layers and entire intersected objects.
 function demolitionSelection(s,a,b){
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger))return {f:null,objects:[]};
  const f={x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1};
  const objects=s.builds.filter(o=>{const p=footprint(o.id,o.x,o.z,o.rot);return p&&p.x<f.x+f.w&&p.x+p.w>f.x&&p.z<f.z+f.h&&p.z+p.h>f.z});
  return {f,objects};
 }
 function demolitionPlan(s,objects){
  const fail=reason=>({ok:false,reason});
  const live=new Set(s.builds),chosen=new Set(objects);
  if(!chosen.size)return fail('Nothing to remove');
  for(const b of chosen)if(!live.has(b))return fail('Selection changed · Select again');
  const owners=new Set([...chosen].filter(b=>items[b.id]?.ports).map(ownerKey));
  let attached=0;
  for(const b of s.builds)if(b.id==='queue'&&owners.has(b.owner)&&!chosen.has(b)){chosen.add(b);attached++}
  // A queue can only be shortened from its free end unless its ride is removed.
  const first=new Map();
  for(const b of chosen)if(b.id==='queue')first.set(b.owner,Math.min(first.get(b.owner)??Infinity,b.order));
  for(const b of s.builds)if(b.id==='queue'&&first.has(b.owner)&&b.order>=first.get(b.owner)&&!chosen.has(b))return fail('Include the remaining queue tiles to its free end');
  const removed=[...chosen],paths=removed.filter(b=>items[b.id]?.cat==='paths').length;
  return {ok:true,removed,builds:s.builds.filter(b=>!chosen.has(b)),paths,objects:removed.length-paths,attached};
 }
 function prepareStructureEdit(s,b,{move=false}={}){
  if(!s.builds.includes(b))return {ok:false,reason:'Select a placed object'};
  if(b.id==='queue'&&move&&removalReason(s,b))return {ok:false,reason:'Move queues from the free end'};
  const owner=b.id==='queue'?b.owner:items[b.id].ride?ownerKey(b):null;
  const firstOrder=b.id==='queue'?b.order:0;
  const builds=s.builds.filter(o=>o!==b&&!(o.id==='queue'&&o.owner===owner&&o.order>=firstOrder));
  return {ok:true,builds};
 }
 function structureMovePlan(s,b,t,rot=b.rot,edit=prepareStructureEdit(s,b,{move:true}),lockRotation=false){
  if(!edit.ok)return edit;
  const id=b.id==='recruitment_legacy'?'recruitment':b.id==='staff_lounge_legacy'?'staff_lounge':b.id==='ferris_wheel_legacy'?'ferris_wheel':b.id,item=items[id];
  // Geometry applies the normal construction rules. Relocating has no purchase cost.
  const work={...s,builds:edit.builds,cash:Math.max(s.cash,item.cost)},map=occupancy(work);
  const target=usesFrontage(id)?shopPlacement(work,id,t,rot,map,lockRotation):
   {x:t.x-Math.floor((rot%2?item.h:item.w)/2),z:t.z-Math.floor((rot%2?item.w:item.h)/2),rot};
  const {x,z}=target;
  rot=target.rot;
  const f=footprint(id,x,z,rot);
  if(id===b.id&&same(b,target)&&rot===b.rot)return {ok:false,reason:'Choose a new location',f,rot};
  if(b.id==='queue'){
   const q=queueInfo(work,b.owner,map);
   if(!q?.chain.length)return {ok:false,reason:'The queue entrance stays attached to the ride',f};
   if(!adjacent(q.tail,target))return {ok:false,reason:'The queue end must touch the previous tile',f};
   const plan=queuePlan(work,q.tail,target,map);
   if(!plan.ok)return {...plan,f};
   const build=plan.tiles[0];
   return {ok:true,build,builds:[...work.builds,build],f};
  }
  const checkResult=check(work,id,x,z,rot,map);
  if(!checkResult.ok)return {...checkResult,f,rot};
  const build=newBuild(s,id,x,z,rot);
  for(const key of Object.keys(visitLimits))setVisitSetting(build,key,b[key]);
  setGuestPrice(build,b.price);
  setRideMaxAge(build,b.maxRideAge);
  if(item.carnival)copyCarnivalSettings(build,b);
  if(typeof b.open==='boolean')build.open=b.open;
   copyLifecycle(build,b);
  return {ok:true,build,builds:[...work.builds,build],f,
   paving:shopPaving(work,build,map),sceneryBase:sceneryPaving(work,build,map)};
 }
 // Guest-facing prices belong to individual placed buildings, never the asset cost.
 const PRICE_MAX=100;
 function defaultGuestPrice(b){const item=items[b?.id],def=item?.ride||item?.service||item?.carnival;return Number.isFinite(def?.price)?def.price:null}
 function guestPrice(b){const base=defaultGuestPrice(b);return base===null?null:Number.isFinite(b.price)?Math.max(0,Math.min(PRICE_MAX,Math.round(b.price))):base}
 function setGuestPrice(b,value){if(defaultGuestPrice(b)===null||!Number.isFinite(value))return false;b.price=Math.max(0,Math.min(PRICE_MAX,Math.round(value)));return true}
 function resetGuestPrice(b){if(defaultGuestPrice(b)===null)return false;delete b.price;return true}
 function copyCarnivalSettings(build,source){
  for(const [key,min,max] of [['waitLimit',1,8],['condition',0,100],['carnivalSessions',0,Number.MAX_SAFE_INTEGER],['carnivalRevenue',0,Number.MAX_SAFE_INTEGER]]){
   if(Number.isFinite(source[key]))build[key]=Math.min(max,Math.max(min,key==='condition'?source[key]:Math.round(source[key])));
  }
 }
 function normalize(s){if(!s||![1,2,3].includes(s.version)||!Number.isFinite(s.minutes)||s.minutes<0||!Number.isFinite(s.cash)||s.cash<0||![0,1,2,4].includes(s.speed))return null;
 const out={version:3,minutes:s.minutes,cash:s.cash,speed:s.speed,builds:[]};if(s.version===1)return out;if(!Array.isArray(s.builds)||s.builds.length>2*KEY_COUNT)return null;
 if(s.parcels!==undefined){
  if(!Array.isArray(s.parcels)||s.parcels.length>KEY_COUNT/(PLOT*PLOT))return null;
  const ownedPlots=new Set(),parcels=[];
  for(const p of s.parcels){
   if(!p||!same(p,plotAt(p.x,p.z))||ownedPlots.has(plotKey(p))||!touchesOwned(p,ownedPlots))return null;
   ownedPlots.add(plotKey(p));parcels.push({x:p.x,z:p.z});
  }
  if(parcels.length)out.parcels=parcels;
 }
 const routes=[];const map=new Map();for(const raw of s.builds){if(!raw)return null;const b=raw.id==='recruitment'&&raw.layout!==2?{...raw,id:'recruitment_legacy'}:raw.id==='staff_lounge'&&raw.layout!==2?{...raw,id:'staff_lounge_legacy'}:raw.id==='ferris_wheel'&&raw.layout!==2?{...raw,id:'ferris_wheel_legacy'}:s.version<3&&raw.id==='queue'?{...raw,id:'plaza'}:raw;const r=check(out,b.id,b.x,b.z,b.rot,map,true);if(!r.ok)return null;const n=out.builds.length,entry={id:b.id,x:b.x,z:b.z,rot:b.rot};if(b.id==='recruitment'||b.id==='staff_lounge'||b.id==='ferris_wheel')entry.layout=2;if(constructing(b)&&b.completesAt>out.minutes)entry.completesAt=Math.min(b.completesAt,out.minutes+constructionTime(b.id));if(items[b.id].track)routes.push([entry,b.route]);setGuestPrice(entry,b.price);setRideMaxAge(entry,b.maxRideAge);if(items[b.id].carnival)copyCarnivalSettings(entry,b);if(typeof b.open==='boolean')entry.open=b.open;copyLifecycle(entry,b);if(b.id==='queue'){if(typeof b.owner!=='string'||!Number.isInteger(b.order)||b.order<0)return null;entry.owner=b.owner;entry.order=b.order}for(const key of Object.keys(visitLimits))setVisitSetting(entry,key,b[key]);out.builds.push(entry);register(map,entry,n)}
 const access=accessMap(out);for(const b of out.builds)if(items[b.id].cat==='scenery'&&cells(footprint(b.id,b.x,b.z,b.rot)).some(k=>access.has(k)))return null;
 const validation={parcels:out.parcels,builds:out.builds.filter(b=>!publicPath(b.id))};
 for(const [b,raw] of routes){
  if(!raw||typeof raw.complete!=='boolean'||!Array.isArray(raw.points)||raw.points.length>65)return null;
  const sockets=T.anchors(b,items[b.id]),used=occupancy(validation),access=accessMap(out),other=tracks(validation.builds);
  for(const p of [sockets.launch,sockets.return])if(!owned(out,p.x,p.z)||reserved(p.x,p.z)||used.has(tileKey(p))||access.has(tileKey(p))||other.has(tileKey(p)))return null;
  b.route={points:[],complete:false};
  for(const p of raw.points)if(!addTrack(validation,b,p).ok)return null;
  if(b.route.complete!==raw.complete)return null;
  if(!b.route.complete){const draft=tracks([b]);if(out.builds.some(p=>publicPath(p.id)&&draft.has(tileKey(p))))return null;}
 }
 for(const owner of new Set(out.builds.filter(b=>b.id==='queue').map(b=>b.owner))){const q=queueInfo(out,owner,map);if(!q||!same(q.entry,q.chain[0]))return null;for(let i=0;i<q.chain.length;i++){const b=q.chain[i];if(b.order!==i||i>0&&!adjacent(b,q.chain[i-1]))return null}}
 if(Array.isArray(s.staff)){
  const staff=[],seen=new Set();
  for(const raw of s.staff){
   if(!raw||!Object.hasOwn(staffCandidates,raw.id)||seen.has(raw.id))continue;
   const record={id:raw.id,home:typeof raw.home==='string'&&/^-?\d+:-?\d+$/.test(raw.home)?raw.home:''};
   const role=staffRoleFor(raw.id);
   if(!role?.recruitable)continue;
   // Legacy mechanic records omit roleId; stable candidate IDs still identify their role.
   if(raw.roleId!==undefined||role.id!=='mechanic')record.roleId=role.id;
   if(Array.isArray(raw.patrol)&&raw.patrol.length===2&&raw.patrol[0]!==raw.patrol[1]&&
    raw.patrol.every(validKey))record.patrol=raw.patrol.slice();
   for(const key of ['hunger','thirst','toilet','mood'])if(Number.isFinite(raw[key]))record[key]=Math.max(0,Math.min(100,raw[key]));
   const stamina=raw.stamina??raw.energy;
   if(Number.isFinite(stamina))record.stamina=Math.max(0,Math.min(100,stamina));
   seen.add(raw.id);staff.push(record);
  }
  if(staff.length)out.staff=staff;
 }
 return out}
 function read(store,key){try{return JSON.parse(store.getItem(key))}catch{return null}}
 function write(store,key,value){try{store.setItem(key,JSON.stringify(value));return true}catch{return false}}
 const mapName=value=>typeof value==='string'?value.trim():'';
 const mapKey=name=>name.toLowerCase();
 function savedMaps(store){
  const raw=read(store,MAPS),maps=[];
  if(Array.isArray(raw)){
   for(const entry of raw){
    const name=mapName(entry?.name),park=normalize(entry?.park);
    if(name&&name.length<=60&&park)maps.push({name,park});
   }
  }
  const legacy=normalize(read(store,SAVE));
  if(legacy)maps.push({name:'Previous park (legacy save)',park:legacy,legacy:true});
  return maps;
 }
 function saveMap(store,name,state,currentName=null){
  name=mapName(name);
  if(!name||name.length>60)return {ok:false,reason:'Enter a map name of up to 60 characters'};
  const park=normalize(state);
  if(!park)return {ok:false,reason:'This park could not be saved'};
  const maps=savedMaps(store).filter(entry=>!entry.legacy),key=mapKey(name);
  const existing=maps.findIndex(entry=>mapKey(entry.name)===key);
  if(existing>=0&&key!==mapKey(currentName||''))return {ok:false,reason:'That map name is already taken. Choose another name.'};
  if(existing>=0)maps.splice(existing,1);
  maps.unshift({name,park});
  return write(store,MAPS,maps)?{ok:true,name}:{ok:false,reason:'Unable to save. Browser storage may be full or unavailable.'};
 }
 const graphicsDefaults={quality:1,dynamicShadows:false,directionalSunlight:false,softDiffuse:true,sunIntensity:.75,ambientFill:1,sunBearing:0,reflections:0,reflectionStrength:.65,contactOcclusion:0,contactStrength:.75,groundDetail:0};
 const graphicsPresets={
  classic:{},performance:{quality:.75},balanced:{directionalSunlight:true},
  enhanced:{quality:1.5,dynamicShadows:true,directionalSunlight:true,reflections:1,contactOcclusion:2,groundDetail:2}
 };
 function graphicsPreset(name,phone=false){
  const preset=Object.hasOwn(graphicsPresets,name)?name:'classic';
  return {...graphicsDefaults,graphicsVersion:2,graphicsPresetId:preset,quality:preset==='classic'&&phone ? .75 : 1,...graphicsPresets[preset]};
 }
 function graphicsPrefs(raw){
  const saved=[1,2].includes(raw?.graphicsVersion)?raw:null;
  const bounded=(key,min,max)=>Number.isFinite(saved?.[key])?Math.max(min,Math.min(max,saved[key])):graphicsDefaults[key];
  return {
   graphicsVersion:2,graphicsPresetId:Object.hasOwn(graphicsPresets,saved?.graphicsPresetId)?saved.graphicsPresetId:'classic',
   quality:[.75,1,1.5].includes(raw?.quality)?raw.quality:1,
   dynamicShadows:raw?.dynamicShadows===true,directionalSunlight:saved?.directionalSunlight===true,
   softDiffuse:saved?.softDiffuse!==false,sunIntensity:bounded('sunIntensity',0,1.25),
   ambientFill:bounded('ambientFill',.55,1.25),sunBearing:bounded('sunBearing',-180,180),
   reflections:[1,2].includes(saved?.reflections)?saved.reflections:0,reflectionStrength:bounded('reflectionStrength',0,1),
   contactOcclusion:[1,2].includes(saved?.contactOcclusion)?saved.contactOcclusion:0,contactStrength:bounded('contactStrength',0,1),
   groundDetail:[1,2].includes(saved?.groundDetail)?saved.groundDetail:0
  };
 }
 function prefs(raw,reduced=false){return {...graphicsPrefs(raw),motion:typeof raw?.motion==='boolean'?raw.motion:!reduced,pathMotion:typeof raw?.pathMotion==='boolean'?raw.pathMotion:!reduced,thoughtDisplay:['always','change','hidden'].includes(raw?.thoughtDisplay)?raw.thoughtDisplay:'always'}}
 function clock(minutes){const m=Math.floor(minutes)%1440;return {day:Math.floor(minutes/1440)+1,time:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}}
 return {SAVE,PREF,FAVORITES,FAVORITE_LIMIT,canFavorite,normalizeFavorites,toggleFavorite,savedMaps,saveMap,SIZE,TILE,GRID,LAND,STARTER,FRONTAGE,ARRIVAL,arrivalShoreX,PARKING_SLOTS,KEY_COUNT,PLOT,inside,owned,tilePosition,adjacentKeys,gateKeys,landPlan,buyLand,landSelection,landStroke,buyLandBrush,boundary,availableLand,items,catalogue,staffRoles,staffCandidates,staffRoleFor,staffApplicants,buildingTagIds,buildingTags,defaults,footprint,ports,buildingPorts,accessMap,ownerKey,publicPath,tileKey,visitLimits,setVisitSetting,rideMaxAge,setRideMaxAge,PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,usesFrontage,hasFacing,wheelRotates,placementFacing,shopFront,frontageTiles,shopPaving,shopPlacement,tracks,trackPlan,addTrack,undoTrack,trackLine,queueChain,queueInfo,queueStart,queuePlan,placeQueue,removalReason,demolitionSelection,demolitionPlan,prepareStructureEdit,structureMovePlan,cells,occupancy,removalIndex,sceneryPaving,check,place,buildingState,constructing,HOARD_RISE,constructionStatus,finishConstruction,PATH_LIMIT,pathRect,placePaths,remove,normalize,read,write,prefs,clock,maintainable,condition,conditionRating,durability,resistance,rideHappinessMultiplier,isDown,downReasons,setDownReason,tickWear,repairCost,finishRepair,repairBuilding,graphicsPreset};
})();
if(typeof module!=='undefined')module.exports=ParkModel;
