'use strict';
// Steel Viper's car model: +Z forward, +X side, origin on rail centerline.
// The art is independent from the reusable pillar-coaster motion adapter.
const ParkSteelViperLocalCar=(()=>{
 function build(geo,profile){
  const {box,rod,cylinder,surface}=geo;
  const paint=color=>surface(color,'paintedMetal'),dark=paint('#29353e'),steel=surface('#85929b','polishedMetal'),
   lime=paint(profile.visual?.rail??'#a5da37'),black=surface('#192229','plastic'),seat=surface('#42545a','plastic'),light=surface('#dcff99','emissive');
  // Low chassis, stepped aerodynamic shell and coloured side trim.
  box(0,.12,0,1.42,.22,2.02,dark);box(0,.34,0,1.53,.18,2.12,lime);
  box(0,.52,0,1.41,.10,1.98,dark);
  for(const x of [-.72,.72]){
   box(x,.48,0,.15,.25,1.82,dark);box(x,.73,0,.15,.075,1.82,lime);
   box(x,.55,0,.16,.10,1.22,steel);
  }
  for(const z of [-.99,.99]){
   box(0,.52,z,1.38,.25,.17,lime);
   box(0,.77,z,1.16,.075,.14,dark);
  }
  box(0,.60,1.087,.64,.075,.035,light);
  // Two bogies grip the declared gauge. Wheel axle runs laterally.
  for(const z of [-.71,.71]){
   box(0,-.07,z,1.15,.19,.30,dark);
   for(const x of [-profile.rail.gauge/2,profile.rail.gauge/2]){
    rod([x-.115,.25,z],[x+.115,.25,z],.14,black,8);
    rod([x-.125,.25,z],[x+.125,.25,z],.065,steel,8);
    rod([x-.095,-.11,z],[x+.095,-.11,z],.075,black,6);
   }
  }
  // Seat offsets come from the shared registered slot layout, not separate
  // per-passenger gameplay logic. All three identical cars use car 0 art.
  for(const slot of profile.slots.filter(slot=>slot.car===0)){
   const x=slot.lateral,z=slot.forward,y=slot.y;
   box(x,y-.12,z,.51,.12,.48,seat);
   box(x,y-.08,z-.24,.51,.61,.12,black);
   box(x,y+.43,z-.25,.40,.16,.13,seat);
   for(const side of [-1,1])rod([x+side*.20,y+.04,z+.22],[x+side*.20,y+.28,z-.08],.043,steel,6);
   rod([x-.20,y+.28,z-.08],[x+.20,y+.28,z-.08],.05,lime,6);
  }
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkSteelViperLocalCar;
