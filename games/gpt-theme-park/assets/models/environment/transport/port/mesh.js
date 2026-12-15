'use strict';
const ParkExteriorPortMesh=(()=>{
 function create({geo,basis,box,cylinder,lamp,isShadowsOnly}){
  const road='#596778',concrete='#cbc9bc',paint='#f2e6c7',dark='#344e68';
  function port(s,part){
   const show=n=>part===undefined||part===n;
   const f=s.footprint,t=s.terminal,q=s.quayX,z=(f.minZ+f.maxZ)/2,d=f.maxZ-f.minZ;
   const a=s.approach,ax=(a.minX+a.maxX)/2;
   if(show(0)){box(ax,.061,(a.minZ+a.maxZ)/2,a.maxX-a.minX,.065,a.maxZ-a.minZ,road);
   box(a.maxX-1,.13,(a.minZ+a.maxZ)/2,1.6,.055,a.maxZ-a.minZ,concrete);
   box((q+f.maxX)/2,.058,z,f.maxX-q,.10,d-1,concrete);
   // Quay, deck and pile-supported finger pier project over the water.
   box(q,-.55,z,5,.93,d-2,'#9ca5a5');}
   if(show(1)){box((f.minX+q)/2,.27,s.pierZ,q-f.minX,.17,8,'#9ca8b0');
   for(const X of [f.minX+2,q-3])for(const Z of [s.pierZ-3,s.pierZ+3])cylinder(X,-.8,Z,.34,.34,1.1,dark,8);
   box(q-1.8,.38,s.berth.z,1.2,.15,s.berthLength,'#e3dcc5');
   for(let Z=s.berth.z-s.berthLength/2+2;Z<s.berth.z+s.berthLength/2;Z+=7){
    cylinder(q-2,.53,Z,.35,.35,.55,dark,8);
    box(q-2.65,.15,Z,.8,.4,1.5,'#3a4652');
   }
   }
   if(!show(2))return;
   // Terminal: concrete plinth, blue glazed facade, roof overhang, clerestory,
   // passenger canopy, doors, ticket hall facade and two access ramps.
   box(t.x,.16,t.z,t.width+1,.28,t.depth+1,'#b7b8ad');
   box(t.x,.44,t.z,t.width,5,t.depth,'#e3e3d9');
   box(t.x,5.44,t.z,t.width+1.4,.42,t.depth+1.4,'#293f58');
   box(t.x,5.86,t.z,t.width*.65,.85,t.depth*.55,'#51758e');
   box(t.x,6.71,t.z,t.width*.69,.24,t.depth*.59,'#283f57');
   for(const sign of [-1,1]){
    const X=t.x+sign*(t.width/2+.025);
    for(let Z=t.z-t.depth/2+2;Z<t.z+t.depth/2-1;Z+=3){
     box(X,1.4,Z,.08,3.1,2.4,'#6797af');
     box(X,1.4,Z,.12,3.1,.10,dark);
    }
   }
   for(const sign of [-1,1]){
    const Z=t.z+sign*(t.depth/2+.025);
    for(let X=t.x-t.width/2+2;X<t.x+t.width/2-1;X+=3.5)box(X,1.4,Z,2.6,3.1,.08,'#6797af');
   }
   const entranceX=t.x+t.width/2,canopyX=entranceX+2.5;
   box(entranceX+.1,.44,t.z,.16,3.3,5.8,dark);
   for(const Z of [t.z-1.4,t.z+1.4])box(entranceX+.22,.54,Z,.1,2.8,2.55,'#89b8c4');
   box(canopyX,3.8,t.z,5.5,.22,12,'#344e68');
   for(const Z of [t.z-5,t.z+5])box(canopyX+1.9,.16,Z,.18,3.65,.18,dark);
   box(canopyX,3.48,t.z,5.1,.28,7,'#367d9d');
   box(t.x-t.width/2-2,.17,t.z,4.2,.22,8,'#aab5bc');
   box(entranceX+3,.17,t.z,6,.2,8,'#aab5bc');
   for(const Z of [f.minZ+5,f.maxZ-5]){lamp(q+5,Z);lamp(f.maxX-5,Z)}
   for(const Z of [z-15,z+15])box(f.maxX-5,.17,Z,4,.24,3,'#88a66a');
  }
  return port;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorPortMesh;
