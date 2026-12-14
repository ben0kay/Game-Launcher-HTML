'use strict';
// Small static props. Ground types select reusable art by stable visual key.
const ParkGroundMessModels=(()=>{
 function create(geo){
  const {tri,quad,box,rod,appendPose}=geo,models=new Map();
  function register(id,build){if(typeof id!=='string'||!id||models.has(id)||typeof build!=='function')throw new Error('Invalid ground mess model: '+id);models.set(id,build)}
  register('litter',()=>{
   const a=[-.24,.01,-.12],b=[.04,.015,-.17],c=[.12,.01,.09],d=[-.18,.01,.12],peak=[-.07,.065,-.015];
   tri(a,peak,b,'#e6e1d4');tri(b,peak,c,'#c7c3b6');tri(c,peak,d,'#f0ebde');tri(d,peak,a,'#d4cfc1');
   rod([.16,.065,-.07],[.34,.085,.045],.065,'#b95a45',6);
   rod([.32,.082,.033],[.35,.087,.052],.075,'#ece4d2',6);
   quad([-.04,.012,.15],[-.06,.032,.29],[.18,.014,.32],[.20,.018,.17],'#c8a05c');
  });
  function ground(def,row,model){
   const build=models.get(def?.model);if(!build)return;
   const {x,z}=model.tilePosition(row.tile);
   const turn=def.rotation==='none'?0:((Math.imul(row.id,31)^Math.imul(row.tile,17))>>>0)%4;
   const a=turn*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
   appendPose(build,{x:x*2+1,y:.17,z:z*2+1,side:[c,0,-s],up:[0,1,0],forward:[s,0,c]});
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
