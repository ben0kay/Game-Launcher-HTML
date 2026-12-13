'use strict';
(function(F){
 const {hash,ground}=F.terrain;
 function ring(cx,y,cz,r,count,phase=0,jitter=0){
  return Array.from({length:count},(_,i)=>{
   const a=i/count*Math.PI*2+phase;
   const rr=r*(1+jitter*(hash(i+Math.floor(cx*8),Math.floor(cz*8))-.5));
   return [cx+Math.cos(a)*rr,y,cz+Math.sin(a)*rr];
  });
 }
 function trunk(tri,x,y,z,h,r){
  const a=ring(x,y,z,r,7),b=ring(x,y+h,z,r*.39,7),color=[.23,.18,.13];
  for(let i=0;i<7;i++){
   const j=(i+1)%7;
   tri(a[i],b[i],a[j],color,[0,.13,0],2);
   tri(a[j],b[i],b[j],color,[0,.13,.13],2);
  }
 }
 function pine(tri,{x,z,h,seed}){
  const y=ground(x,z)-.10,r=h*.026;
  trunk(tri,x,y,z,h*.94,r);
  const layers=5,n=9;
  for(let l=0;l<layers;l++){
   const q=l/layers,cy=y+h*(.16+q*.64),rad=h*(.26*(1-q)+.055);
   const tip=[x,cy+h*(.33-.13*q),z],phase=seed*6+l*.43;
   const base=ring(x,cy,z,rad,n,phase,.55),mid=ring(x,cy+h*.08,z,rad*.64,n,phase+.09,.38);
   for(let i=0;i<n;i++){
    const j=(i+1)%n,shade=.83+hash(i+l*19,Math.floor(seed*10000))*.25;
    const green=[.12*shade,.25*shade,.19*shade],snow=hash(i+l*13,Math.floor(seed*19000))>.52,w=.15+q*.6;
    tri(base[i],mid[i],base[j],green,[w,w+.13,w],3);
    tri(base[j],mid[i],mid[j],green,[w,w+.13,w+.13],3);
    tri(mid[i],tip,mid[j],snow?[.59,.69,.70]:green,[w+.13,w+.36,w+.13],3);
    tri(base[j],[x,cy+.12,z],base[i],[.08,.15,.11],[w,w,w],3);
   }
  }
 }
 function rock(tri,{x,z,seed,radius:r}){
  const y=ground(x,z),a=ring(x,y-.15,z,r,6,seed*3,.65);
  const b=ring(x+.12,y+r*.65,z,r*.58,6,seed*3+.2,.5),top=[x-.1,y+r*.95,z+.13];
  for(let i=0;i<6;i++){
   const j=(i+1)%6;
   tri(a[i],b[i],a[j],[.29,.33,.34],undefined,4);
   tri(a[j],b[i],b[j],[.35,.39,.39],undefined,4);
   tri(b[i],top,b[j],[.62,.69,.7],undefined,4);
  }
 }
 function append(builder,trees,rocks){
  for(const t of trees)pine(builder.tri,t);
  for(const o of rocks)rock(builder.tri,o);
 }
 F.sceneryMesh={append};
})(globalThis.Frost);
