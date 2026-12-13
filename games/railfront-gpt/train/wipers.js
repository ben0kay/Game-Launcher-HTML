'use strict';
(function(R){
 const pivots=Object.freeze([[-.72,2.055,-1.59],[.72,2.055,-1.59]]);
 const rubber=[.052,.063,.064],metal=[.18,.20,.20];
 function mounts(m){
  for(const [x,y,z] of pivots){m.tube([x,y,z+.04],[x,y,z-.025],.046,.039,16,metal,12);m.tube([x,y,z-.025],[x,y,z-.043],.026,.026,12,rubber,8);}
 }
 function build(){
  const m=R.mesh.builder();
  // Arm and spring, articulated blade frame, rubber wiping edge.
  m.tube([0,0,0],[0,.63,-.022],.014,.010,10,metal,12);
  m.tube([0,.09,-.008],[0,.24,-.015],.019,.012,10,rubber,8);
  m.bevelBox(0,.65,-.025,.035,.31,.025,.005,metal,12);
  m.bevelBox(0,.65,-.041,.014,.33,.017,.003,rubber,8);
  for(const y of [.53,.77])m.tube([-.014,y,-.024],[.014,y,-.024],.006,.006,8,metal,12);
  return m.finish();
 }
 function frames(cab,t){
  const a=R.accessories.angle(t),c=Math.cos(a),s=Math.sin(a),v=R.route.vector;
  return pivots.map(p=>{
   const x=v(cab,[c,s,0]),y=v(cab,[-s,c,0]),z=v(cab,[0,0,1]);
   return {basis:[...x,...y,...z],origin:R.route.point(cab,p)};
  });
 }
 R.wipers={pivots,mounts,build,frames};
})(globalThis.Rail);
