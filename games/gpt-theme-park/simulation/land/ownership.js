'use strict';
const ParkLandOwnership=(function(){
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 function create(map,{w:PLOT,cost:PLOT_PRICE},placementLock){
  const {tile:TILE,starter:STARTER,starterTiles,bounds:BOUNDS,inside,entranceEdge}=map;
  const starterOwns=(x,z)=>x>=starterTiles.minX&&x<starterTiles.maxX&&z>=starterTiles.minZ&&z<starterTiles.maxZ;
  function plotAt(x,z) {
   if(!inside(x,z)||starterOwns(x,z))return null;
   const sx=starterTiles.minX,sz=starterTiles.minZ;
   const origin=z>=sz&&x>=starterTiles.maxX?starterTiles.maxX:sx;
   const p={x:origin+Math.floor((x-origin)/PLOT)*PLOT,z:sz+Math.floor((z-sz)/PLOT)*PLOT};
   return inside(p.x,p.z)&&inside(p.x+PLOT-1,p.z+PLOT-1)?p:null;
  }
  const plotKey=p=>p.x+':'+p.z,parcelCache=new WeakMap(),emptyPlots=new Set();
  function parcelSet(parcels) {
   if(!parcels?.length)return emptyPlots;
   let set=parcelCache.get(parcels);
   if(!set){set=new Set(parcels.map(plotKey));parcelCache.set(parcels,set)}
   return set;
  }
  function owns(x,z,plots) {
   if(starterOwns(x,z))return true;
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
   const locked=placementLock(s,'land');if(locked)return {...fail(locked.reason),...locked};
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
   if(plan.ok){s.parcels=[...(s.parcels||[]),...plan.plots];Finance.change(s,'land',-plan.cost)}
   return plan;
  }
  function buyLand(s,a,b=a){return purchaseLand(s,landPlan(s,a,b))}
  function buyLandBrush(s,plots){return purchaseLand(s,landSelection(s,plots))}
  function boundary(s) {
   const plots=parcelSet(s.parcels),runs=new Map();
   function add(x,z,dx,dz){
    if(owns(x+dx,z+dz,plots))return;
    const alongX=dz!==0,line=alongX?z+(dz>0?1:0):x+(dx>0?1:0),side=dx||dz,start=alongX?x:z;
    if(entranceEdge(x,z,alongX,side))return;
    const key=[alongX,line,side].join(':');
    if(!runs.has(key))runs.set(key,{alongX,line,side,starts:[]});
    runs.get(key).starts.push(start);
   }
   function trace(x,z,w,h){
    for(let X=x;X<x+w;X++){add(X,z,0,-1);add(X,z+h-1,0,1)}
    for(let Z=z;Z<z+h;Z++){add(x,Z,-1,0);add(x+w-1,Z,1,0)}
   }
   trace(starterTiles.minX,starterTiles.minZ,STARTER.w/TILE,STARTER.h/TILE);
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
  return {owned,plotAt,plotKey,touchesOwned,landPlan,buyLand,landSelection,landStroke,buyLandBrush,boundary,availableLand};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkLandOwnership;
