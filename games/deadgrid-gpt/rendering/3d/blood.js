"use strict";
// Seeded world-space ground decals and a short, restrained arcade death burst.
// Rebuilt only when a death is recorded, not every frame.
const DeadgridBlood3D = (() => {
  function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
  function patch(m,map,x,y,rx,ry,angle,random,color,z=.22){
    const c=Math.cos(angle),s=Math.sin(angle),n=12,pts=[];
    const clamp=(a,limit)=>Math.max(.15,Math.min(limit-.15,a));
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,r=.68+random()*.45,u=Math.cos(a)*rx*r,v=Math.sin(a)*ry*r;
      pts.push([clamp(x+u*c-v*s,map.width),clamp(y+u*s+v*c,map.height),z]);
    }
    const center=[clamp(x,map.width),clamp(y,map.height),z];
    for(let i=0;i<n;i++)m.tri(center,pts[i],pts[(i+1)%n],color);
  }
  function ground(mesh,world){
    mesh.clear();const state=world.combat;if(!state)return;
    for(const d of state.blood){
      const random=rng(d.seed),c=Math.cos(d.angle),s=Math.sin(d.angle);
      patch(mesh,world.map,d.x,d.y,10+random()*5,7+random()*4,d.angle,random,"#4b151c");
      patch(mesh,world.map,d.x+c*3,d.y+s*3,6,4,d.angle,random,"#761c27",.24);
      for(let i=0;i<8;i++){
        const forward=3+random()*23,side=(random()-.5)*25,r=1+random()*2.3;
        patch(mesh,world.map,d.x+c*forward-s*side,d.y+s*forward+c*side,r*1.4,r,d.angle,random,i%3===0?"#661924":"#48141b");
      }
    }
  }
  function burst(mesh,world,camera){
    const state=world.combat;if(!state)return;
    for(let i=state.blood.length-1;i>=0;i--){
      const d=state.blood[i],age=state.elapsed-d.time;if(age>=.3)break;
      const p=camera.toScreen(d.x,d.y);if(p.x<-80||p.x>camera.width+80||p.y<-80||p.y>camera.height+80)continue;
      const random=rng(d.seed^0x4321),f=Math.max(0,age/.3);
      for(let j=0;j<7;j++){
        const a=d.angle+(random()-.5)*2.4,v=12+random()*18,r=1.5*(1-f)+.35;
        const x=d.x+Math.cos(a)*v*f,y=d.y+Math.sin(a)*v*f;
        const z=Math.max(.5,20*(1-f)+Math.sin(f*Math.PI)*(5+random()*5));
        mesh.sphere(x,y,z,r,r,r,"#9a2937",(1-f)*.72);
      }
    }
  }
  return {ground,burst};
})();
