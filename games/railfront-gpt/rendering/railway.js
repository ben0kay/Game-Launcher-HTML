'use strict';
(function(R){
 const Q=R.route,t=Q.definition,T=R.terrain;
 const spacing=.65,step=8;
 function owner(b,p){return p.x>=b.x0&&p.x<b.x1&&p.z>=b.z0&&p.z<b.z1;}
 function append(m,b,lod){
  if(!T.nearRoute(b,8))return;
  const q0=Math.max(t.qStart,-b.z1),q1=Math.min(t.qEnd,-b.z0);
  if(q1<=q0)return;
  // Centreline-owned segments; all LODs use the same boundaries and gauge.
  const strip=(a,z,x0,y0,x1,y1,col,k)=>m.quad(Q.crossSection(z,x0,y0),Q.crossSection(a,x0,y0),Q.crossSection(a,x1,y1),Q.crossSection(z,x1,y1),col,k);
  for(let q=Math.floor(q0/step)*step;q<q1;q+=step){
   const a=Math.max(q,t.qStart),z=Math.min(q+step,t.qEnd);
   if(z<=a||!owner(b,Q.at((a+z)*.5)))continue;
   strip(a,z,-t.shoulder,.025,-1.65,t.ballastTop,[.44,.41,.36],1);
   strip(a,z,-1.65,t.ballastTop,1.65,t.ballastTop,[.51,.48,.43],1);
   strip(a,z,1.65,t.ballastTop,t.shoulder,.025,[.40,.39,.36],1);
   for(const x of [-t.gauge/2,t.gauge/2]){
    strip(a,z,x-.0525,t.railTop,x+.0525,t.railTop,[.70,.73,.73],2);
    strip(a,z,x-.0525,t.sleeperTop,x-.0525,t.railTop,[.32,.29,.26],2);
    strip(a,z,x+.0525,t.railTop,x+.0525,t.sleeperTop,[.32,.29,.26],2);
   }
  }
  if(lod===2)return;
  for(let i=Math.ceil(Q.distanceAt(q0)/spacing);i*spacing<Q.distanceAt(q1);i++){
   const d=i*spacing,p=Q.sample(d);if(!owner(b,p))continue;
   const a=Q.coordinate(d-.115),z=Q.coordinate(d+.115),c=[.34,.29,.23];
   const A=Q.crossSection(a,-1.275,t.sleeperTop),B=Q.crossSection(z,-1.275,t.sleeperTop),C=Q.crossSection(z,1.275,t.sleeperTop),D=Q.crossSection(a,1.275,t.sleeperTop);
   m.quad(B,A,D,C,c,9);
   if(lod===0){const bottom=v=>[v[0],v[1]-.07,v[2]];for(const [u,v] of [[A,B],[B,C],[C,D],[D,A]])m.quad(u,v,bottom(v),bottom(u),c,9);}
  }
 }
 R.railway={append};
})(globalThis.Rail);
