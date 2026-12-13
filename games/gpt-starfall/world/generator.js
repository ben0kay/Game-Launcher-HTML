'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"),require("../core/random.js"),require("./terrain.js"));else root.StarfallWorld=factory(root.StarfallConfig,root.StarfallRandom,root.StarfallTerrain);})(globalThis,function worldFactory(C,R,T){
 const {width:W,height:H}=C;
 const dist=(x,y,s)=>(x-s.x)**2+(y-s.y)**2;
 function generate(options={}){
  const seed=String(options.seed??C.defaultSeed).trim()||C.defaultSeed;
  const theme=Object.hasOwn(C.themes,options.theme)?options.theme:C.defaultTheme;
  const count=C.sectorCounts.includes(Number(options.count))?Number(options.count):100;
  const rng=R.random(seed), terrain=T.generate(seed), height=terrain.elevation, land=[];
  for(let i=0;i<height.length;i++)if(!terrain.water[i])land.push(i);
  if(land.length<count)throw Error("Not enough land for sector count");
  // Deterministic farthest-candidate sampling gives fairly even but irregular Voronoi territories.
  const sites=[];
  for(let i=0;i<count;i++){
   let best=null,score=-1;
   for(let j=0;j<72;j++){
    const k=land[Math.floor(rng()*land.length)],x=k%W,y=Math.floor(k/W);
    if(height[k]<C.seaLevel+.025)continue;
    const d=sites.length?Math.min(...sites.map(s=>dist(x,y,s))):1;
    if(d>score){best={x,y};score=d;}
   }
   if(!best||score<=0){const k=land.find(k=>!sites.some(s=>s.x===k%W&&s.y===Math.floor(k/W)));best={x:k%W,y:Math.floor(k/W)};}
   sites.push(best);
  }
  const owners=[sites[Math.floor(rng()*sites.length)]];
  while(owners.length<C.factions.length){
   let best,score=-1;
   for(const s of sites){const d=Math.min(...owners.map(o=>dist(s.x,s.y,o)));if(d>score){score=d;best=s;}}
   owners.push(best);
  }
  const first=["Aster","Iron","Ash","Dawn","Orion","Vesper","Obsidian","North","Silent","Ebon","Cinder","Nova"];
  const last=["Reach","March","Basin","Ridge","Vale","Expanse","Crown","Coast","Wilds","Spire","Haven","Fields"];
  const sectors=sites.map((s,i)=>{
   let owner=0;for(let f=1;f<owners.length;f++)if(dist(s.x,s.y,owners[f])<dist(s.x,s.y,owners[owner]))owner=f;
   return {id:"sector-"+String(i+1).padStart(3,"0"),name:first[i%first.length]+" "+last[Math.floor(i/first.length)%last.length]+(i>=144?" "+(i+1):""),x:s.x,y:s.y,factionId:C.factions[owner].id,area:0,elevation:0,coastal:false,neighborIds:[]};
  });
  const grid=new Int16Array(W*H).fill(-1);
  for(const k of land){const x=k%W,y=Math.floor(k/W);let best=0,d=Infinity;for(let i=0;i<sites.length;i++){const q=dist(x,y,sites[i]);if(q<d){d=q;best=i;}}grid[k]=best;sectors[best].area++;sectors[best].elevation+=height[k];}
  const neighbors=sectors.map(()=>new Set());
  for(const k of land){const x=k%W,y=Math.floor(k/W),a=grid[k];
   for(const n of [x>0?k-1:-1,x<W-1?k+1:-1,y>0?k-W:-1,y<H-1?k+W:-1]){
    if(n<0||terrain.water[n]===1)sectors[a].coastal=true;
    else if(!terrain.water[n]&&grid[n]!==a)neighbors[a].add(grid[n]);
   }
  }
  sectors.forEach((s,i)=>{s.elevation/=s.area;s.terrain=s.elevation>.50?"mountain":s.elevation>.32?"highland":s.coastal?"coastal":"lowland";s.neighborIds=[...neighbors[i]].sort((a,b)=>a-b).map(j=>sectors[j].id);});
  return {seed,theme,generationVersion:C.generationVersion,width:W,height:H,elevation:height,moisture:terrain.moisture,ravines:terrain.ravines,water:terrain.water,grid,sectors};
 }
 function sectorAt(world,x,y){const ix=Math.floor(x),iy=Math.floor(y);if(!Number.isFinite(ix)||!Number.isFinite(iy)||ix<0||iy<0||ix>=world.width||iy>=world.height)return null;return world.sectors[world.grid[iy*world.width+ix]]??null;}
 return {generate,sectorAt};
});
