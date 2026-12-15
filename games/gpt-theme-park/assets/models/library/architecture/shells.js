'use strict';
// Static shell assemblies, explicit dimensions/materials, no new geometry engine.
const ParkModelShells=(()=>{
 // [bottomY,width,height,depth,material]; same horizontal center, ordered layers.
 function solidWall(geo,x,z,body,plinth){geo.box(x,body[0],z,...body.slice(1));geo.box(x,plinth[0],z,...plinth.slice(1))}
 function flatRoof(geo,x,z,eave,finish){geo.box(x,eave[0],z,...eave.slice(1));geo.box(x,finish[0],z,...finish.slice(1))}
 function eavedGable(geo,x,z,eave,gable){geo.box(x,eave[0],z,...eave.slice(1));geo.roof(x,gable[0],z,...gable.slice(1))}
 return {solidWall,flatRoof,eavedGable};
})();
if(typeof module!=='undefined')module.exports=ParkModelShells;
