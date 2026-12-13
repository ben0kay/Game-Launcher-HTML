'use strict';
(function(R){
 function append(m,b,lod){
  const t=R.route.definition;if(b.x0>0||b.x1<=0)return;
  const a=Math.max(b.z0,t.start),z=Math.min(b.z1,t.end);if(z<=a)return;
  const strip=(x0,y0,x1,y1,col,k)=>m.quad([x0,y0,a],[x0,y0,z],[x1,y1,z],[x1,y1,a],col,k);
  strip(-3.1,.025,-1.65,t.ballastTop,[.40,.39,.36],1);
  strip(-1.65,t.ballastTop,1.65,t.ballastTop,[.47,.46,.42],1);
  strip(1.65,t.ballastTop,3.1,.025,[.40,.39,.36],1);
  const spacing=.65;
  if(lod<2)for(let i=Math.ceil(a/spacing);i*spacing<z;i++){
   const p=i*spacing;
   if(lod===0)m.box(0,.495,p,2.55,.07,.23,[.29,.25,.19]);
   else m.quad([-1.275,.53,p-.11],[-1.275,.53,p+.11],[1.275,.53,p+.11],[1.275,.53,p-.11],[.32,.28,.22]);
  }
  for(const x of [-t.gauge/2,t.gauge/2]){
   m.box(x,.58,(a+z)/2,.105,.14,z-a,[.30,.32,.33]);
   strip(x-.039,t.railTop+.001,x+.039,t.railTop+.001,[.66,.70,.72],2);
  }
 }
 R.railway={append};
})(globalThis.Rail);
