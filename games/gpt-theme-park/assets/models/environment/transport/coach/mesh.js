'use strict';
const ParkExteriorCoachMesh=(()=>{
 function create({geo,basis,box,cylinder,lamp,isShadowsOnly}){
  const road='#596778',concrete='#cbc9bc',paint='#f2e6c7',dark='#344e68';
  function coach(s,part){
   const show=n=>part===undefined||part===n;
   const g=basis(s),w=s.width,d=s.depth;
   // Pull-off lane and tapered mouths; continuous pedestrian strip behind bay.
   if(show(0))g.box(0,.056,2.7,w-8,.05,5.4,road);
   for(const sign of [-1,1]){
    const a=[sign*(w/2),.108,0],b=[sign*(w/2-4),.108,5.4],c=[sign*(w/2-4),.108,0];
    if(show(0)){if(sign===1)g.tri(a,c,b,road);else g.tri(a,b,c,road);}
    if(show(1))g.box(sign*10,.121,2.7,.12,.012,4.7,paint);
   }
   if(show(1)){g.box(0,.121,5.1,20,.012,.11,paint);
   for(let u=-9;u<=9;u+=3)g.box(u,.121,.28,1.6,.012,.12,paint);}
   if(show(0)){g.box(0,.06,(5.4+d)/2,w,.12,d-5.4,concrete);
   g.box(0,.18,5.55,w-4,.12,.22,'#a9aca6');}
   if(!show(2))return;
   // Low-profile shelter, bench, glazed rear and stop sign; outside driving envelope.
   for(const u of [-3,3])g.box(u,.18,8.2,.16,2.8,.16,dark);
   g.box(0,.18,9.2,6,.18,.15,dark);
   g.box(0,.36,9.2,5.7,2.35,.10,'#7199ac');
   g.box(0,2.98,8.2,6.6,.18,2.8,'#283e54');
   g.box(0,.62,8.8,5,.16,.52,'#b88e63');
   for(const u of [-2,2])g.box(u,.18,8.8,.14,.44,.4,dark);
   g.box(9,.18,8,.13,2.7,.13,dark);g.box(9,2.4,8,.75,.42,.14,'#367d9d');
   g.box(9,2.51,7.91,.42,.16,.025,paint);g.lamp(-12,8);
  }
  return coach;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorCoachMesh;
