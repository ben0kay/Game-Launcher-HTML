'use strict';
// Human-scale fixtures and walk collision use the same local coordinates.
const ParkBalloonShopInterior=(()=>{
 const floor=.21,entranceHalfWidth=.60;
 const bounds=Object.freeze({minX:-1.39,maxX:1.39,minZ:-.41,maxZ:1.80});
 const entry=Object.freeze({x:0,y:floor,z:1.48,heading:Math.PI});
 const counter=Object.freeze({x:0,z:-.69,width:2.64,depth:.48});
 const worker=Object.freeze({x:0,y:floor,z:-1.14});
 const racks=Object.freeze([-1,1].flatMap(side=>[-.12,.82].map(z=>Object.freeze({x:side*1.13,z,width:.48,depth:.66}))));
 const rect=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
 const obstacles=()=>[...[-1,1].map(s=>rect(s*1.14,1.49,1.05,.24)),...racks.map(R=>rect(R.x,R.z,R.width,R.depth)),rect(counter.x,counter.z,counter.width,counter.depth)];
 const points=Object.freeze([{anchor:{x:0,y:1.55,z:-.45},action:'price',instructions:'E to see balloon price'},{anchor:{x:0,y:1.55,z:1.75},exit:true,instructions:'E to leave balloon shop'}]);
 return {floor,entranceHalfWidth,bounds,entry,counter,worker,racks,obstacles,points};
})();
if(typeof module!=='undefined')module.exports=ParkBalloonShopInterior;
