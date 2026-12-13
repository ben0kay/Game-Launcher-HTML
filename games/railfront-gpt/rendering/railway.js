'use strict';
(function(R){
 function append(m,b,lod){
  const t=R.route.definition;if(b.x0>0||b.x1<=0)return;
  const a=Math.max(b.z0,t.start),z=Math.min(b.z1,t.end);if(z<=a)return;
  const strip=(x0,y0,x1,y1,col,k)=>m.quad([x0,y0,a],[x0,y0,z],[x1,y1,z],[x1,y1,a],col,k);
  strip(-3.1,.025,-1.65,t.ballastTop,[.44,.41,.36],1);
  strip(-1.65,t.ballastTop,1.65,t.ballastTop,[.51,.48,.43],1);
  strip(1.65,t.ballastTop,3.1,.025,[.40,.39,.36],1);
  const spacing=.65;
  if(lod<2)for(let i=Math.ceil(a/spacing);i*spacing<z;i++){
   const p=i*spacing;
   if(lod===0)m.box(0,.495,p,2.55,.07,.23,[.34,.29,.23],9);
   else m.quad([-1.275,.53,p-.11],[-1.275,.53,p+.11],[1.275,.53,p+.11],[1.275,.53,p-.11],[.34,.29,.23],9);
  }
  for(const x of [-t.gauge/2,t.gauge/2]){
   m.box(x,(t.railTop+t.sleeperTop)/2,(a+z)/2,.105,t.railTop-t.sleeperTop,z-a,[.32,.29,.26],2,[.70,.73,.73]);
  }
 }
 R.railway={append};
})(globalThis.Rail);
