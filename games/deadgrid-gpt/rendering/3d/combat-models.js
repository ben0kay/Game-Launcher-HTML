"use strict";
// 3D-only representations of read-only combat state.
const DeadgridCombatModels3D = (() => {
  function husk(m,e,type){
    const c=Math.cos(e.angle),s=Math.sin(e.angle),k=Math.max(.2,1-e.emerge/.25);
    const local=(f,l,z)=>[e.x+c*f-s*l,e.y+s*f+c*l,z*k];
    const limb=(a,b,r,col)=>m.tube(a,b,r,col,5);
    const skin=e.hit>0?"#d4e3b0":type.skin,armor=type.armor;
    for(const side of [-1,1]){
      const step=Math.sin(e.walk)*side*5;
      limb(local(0,side*4,14),local(step,side*5,3),2.8,armor);
      const a=local(2,side*7,24),b=local(8,side*10,16+step*.25),tip=local(13,side*9,13);
      limb(a,b,2.7,skin);limb(b,tip,2,armor);
      limb(local(-2,side*6,22),local(-5,side*12,15),1.5,armor);
    }
    const torso=local(0,0,20);m.sphere(...torso,6,8,10*k,skin);
    const back=local(-4,0,25);m.box(...back,6,9,6*k,armor,e.angle);
    const head=local(4,0,32);m.sphere(...head,5,5,5*k,skin);
    for(const side of [-1,1]){const eye=local(8,side*2.3,33);m.sphere(...eye,1.2,1.2,1.2,type.eyes,1,true);}
  }
  function ring(m,x,y,z,r,w,color,alpha){
    const n=24;if(r<=0)return;w=Math.min(r,w);
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const p=(t,d)=>[x+Math.cos(t)*d,y+Math.sin(t)*d,z];
      m.quad(p(a,r-w),p(a,r),p(b,r),p(b,r-w),color,alpha,true);
    }
  }
  function rift(solid,glow,p,t,exit=false){
    const k=exit?1:p.emerged?Math.max(0,1-(p.age-p.warmup)/p.collapse):Math.max(.18,Math.min(1,p.age/p.warmup));
    const r=(exit?p.radius:21)*k,z=exit?32:24*k,col=exit?"#4dffab":"#bd65ff",dark=exit?"#164a3e":"#432260";
    ring(solid,p.x,p.y,.4,r,3,col,1);ring(glow,p.x,p.y,.6,r+7,4,col,.3);
    const at=(a,scale=1)=>[p.x+Math.cos(a)*r*.69*scale,p.y-Math.cos(a)*r*.69*scale,Math.max(.8,z+Math.sin(a)*z*.91*scale)];
    const center=[p.x,p.y,z],n=24;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      glow.tri(center,at(a,.9),at(b,.9),dark,.45,true);
      const v=(Math.sin(a*3+t*6)+1)/2;
      glow.quad(at(a,.85),at(a,1.12),at(b,1.12),at(b,.85),col,.45+v*.4,true);
      if(i%3===0){const q=at(a+t*.65,1.18);glow.sphere(...q,1.5,1.5,1.5,col,.65,true);}
    }
  }
  function draw(solid,glow,world,camera){
    const state=world.combat;if(!state)return;
    const visible=(x,y)=>{const p=camera.toScreen(x,y);return p.x>-90&&p.x<camera.width+90&&p.y>-90&&p.y<camera.height+90;};
    for(const e of state.enemies)if(visible(e.x,e.y))husk(solid,e,DeadgridEncounterData.enemies[e.type]);
    for(const p of state.portals)if(visible(p.x,p.y))rift(solid,glow,p,state.elapsed);
    const e=state.exit;if(visible(e.x,e.y)){if(e.active)rift(solid,glow,e,state.elapsed,true);else ring(solid,e.x,e.y,.4,e.radius,2,"#68564e",1);}
  }
  return {draw};
})();
