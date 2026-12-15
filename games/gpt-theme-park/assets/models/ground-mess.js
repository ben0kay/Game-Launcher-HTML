'use strict';
// Static ground decals and bin indicators, batched by the existing waste renderer.
const ParkGroundMessModels=(()=>{
 // Stable visual randomness: no simulation RNG, save fields or frame-by-frame movement.
 function mix(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;}
 function sample(seed,salt){return mix(seed^salt)/4294967296;}
 function scatter(row){
  const seed=mix(Math.imul(row.id|0,0x9e3779b1)^Math.imul(Math.floor(row.id/4294967296),0x85ebca6b)^Math.imul(row.tile,0xc2b2ae35));
  const kind=sample(seed,0x13579bdf),u=sample(seed,0x2468ace0),v=sample(seed,0x739ad201),side=sample(seed,0x4c6ef372);
  let dx,dz;
  if(kind<.20){dx=(u-.5)*.22;dz=(v-.5)*.22;}
  else if(kind<.75){dx=(u-.5)*1.04;dz=(v-.5)*1.04;}
  else{const edge=(side<.5?-1:1)*(.56+u*.07),along=(v-.5)*1.10;if(side<.25||side>=.75){dx=edge;dz=along;}else{dx=along;dz=edge;}}
  return {dx,dz,angle:sample(seed,0xa511e9b3)*Math.PI*2};
 }
 function create(geo){
  const {quad,box,appendPose,tri}=geo,models=new Map();
  function register(id,build,{scatterOnTile=false}={}){if(typeof id!=='string'||!id||models.has(id)||typeof build!=='function')throw new Error('Invalid ground mess model: '+id);models.set(id,{build,scatterOnTile})}
  // Three upward-facing flat silhouettes, six triangles in total.
  register('litter',()=>{
   const y=0;
   quad([-.24,y,-.13],[-.21,y,.11],[.07,y,.09],[.03,y,-.17],'#e6e1d4');
   quad([.13,y,-.12],[.10,y,.015],[.29,y,.10],[.32,y,-.015],'#b95a45');
   quad([-.12,y,.15],[-.07,y,.29],[.13,y,.25],[.09,y,.13],'#c8a05c');
  },{scatterOnTile:true});
  // Low-poly irregular puddle and small satellite spots, flat and tile-contained.
  register('vomit',()=>{
   function puddle(x,z,rx,rz,y,color,radii){
    const n=radii.length,point=i=>{const a=i*2*Math.PI/n,r=radii[i%n];return [x+Math.cos(a)*rx*r,y,z+Math.sin(a)*rz*r];};
    for(let i=0;i<n;i++)tri([x,y,z],point(i+1),point(i),color);
   }
   puddle(0,0,.36,.25,0,'#777b39',[1,.78,1.1,.91,.75,1.03,.83,1.14,.77,1.06]);
   puddle(-.025,.015,.27,.18,.002,'#a5a45b',[1,.87,1.05,.75,1.1,.84,.92,.97]);
   puddle(.09,-.04,.095,.055,.004,'#c1b77c',[1,.8,1,.85,1,.9]);
   puddle(.34,.19,.065,.045,0,'#8f9250',[1,.8,1,.9,1]);
   puddle(-.32,-.22,.045,.04,0,'#9da15c',[1,.8,1,.9,1]);
  });
  function ground(def,row,model){
   const entry=models.get(def?.model);if(!entry)return;
   const {x,z}=model.tilePosition(row.tile),size=model.TILE??2;
   const jitter=entry.scatterOnTile?scatter(row):null;
   const a=def.rotation==='none'?0:jitter?jitter.angle:(((Math.imul(row.id,31)^Math.imul(row.tile,17))>>>0)%4)*Math.PI/2;
   const c=Math.cos(a),s=Math.sin(a);
   appendPose(entry.build,{x:(x+.5)*size+(jitter?.dx??0)*size/2,y:.17,z:(z+.5)*size+(jitter?.dz??0)*size/2,side:[c,0,-s],up:[0,1,0],forward:[s,0,c]});
  }
  function full(row){
   // Static red indicator above the bin, not a ground mess or collision object.
   box(row.x,row.y,row.z,.27,.18,.27,'#d14c42');
   box(row.x,row.y+.18,row.z,.27,.055,.27,'#f2d6ad');
  }
  return {register,ground,full};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGroundMessModels;
