'use strict';
// Local geometry and walk collision coordinates share one layout.
const ParkUmbrellaShopInterior=(()=>{
 const floor=.165,entranceHalfWidth=.70;
 const bounds=Object.freeze({minX:-1.44,maxX:1.44,minZ:-.44,maxZ:1.80});
 const entry=Object.freeze({x:0,y:floor,z:1.48,heading:Math.PI});
 const counter=Object.freeze({x:0,z:-.69,width:2.65,depth:.48});
 const worker=Object.freeze({x:0,y:floor,z:-1.14});
 const racks=Object.freeze([-1,1].map(side=>Object.freeze({x:side*1.17,z:-.03,width:.43,depth:.78})));
 const displays=Object.freeze([-1,1].map(side=>Object.freeze({x:side*1.15,z:.87,width:.58,depth:.72})));
 const rect=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
 const obstacles=()=>[...[-1,1].map(s=>rect(s*1.12,1.52,.84,.22)),...[-1,1].map(s=>rect(s*.76,1.16,.07,.72)),
  ...racks.map(a=>rect(a.x,a.z,a.width,a.depth)),...displays.map(a=>rect(a.x,a.z,a.width,a.depth)),rect(counter.x,counter.z,counter.width,counter.depth)];
 const points=Object.freeze([{anchor:{x:0,y:1.52,z:-.45},action:'price',instructions:'E to see umbrella price'},{anchor:{x:0,y:1.55,z:1.75},exit:true,instructions:'E to leave umbrella shop'}]);
 return {floor,entranceHalfWidth,bounds,entry,counter,worker,racks,displays,obstacles,points};
})();
if(typeof module!=='undefined')module.exports=ParkUmbrellaShopInterior;
