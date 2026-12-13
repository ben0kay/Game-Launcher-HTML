"use strict";
// 3D-only representations of read-only combat state.
const DeadgridCombatModels3D = (() => {
  function husk(m,e,type){
    const c=Math.cos(e.angle),s=Math.sin(e.angle),k=Math.max(.2,1-e.emerge/.25);
    // Asymmetric limp: alternating side lean, shoulder drop and forward lurch.
    const ph=e.walk+e.id*.71,sway=Math.sin(ph*.52)*3.1,drop=Math.sin(ph)*1.4,attack=e.attackPose||0;
    const local=(f,l,z)=>{const w=Math.max(0,(z-5)/30);f+=(Math.sin(ph*.65)*1.8+attack*4)*w;l+=sway*w;return [e.x+c*f-s*l,e.y+s*f+c*l,Math.max(.2,(z+drop*w+Math.sin(ph*.52)*l*.12)*k)];};
    const limb=(a,b,r,col)=>m.tube(a,b,r,col,5);
    const skin=e.hit>0?"#d4e3b0":type.skin,armor=type.armor;
    for(const side of [-1,1]){
      const step=Math.sin(ph)*side*(side===1?6.4:3.6),lift=Math.max(0,Math.cos(ph)*side)*(side===1?4:1.5);
      const hip=local(0,side*4,14),knee=local(step*.5+2,side*5,8),foot=local(step,side*5,2+lift);
      limb(hip,knee,2.8,armor);limb(knee,foot,2.3,skin);
      const a=local(2,side*7,24),b=local(8+step*.35+attack*6,side*(10-attack*2),16+step*.4+Math.max(0,-attack)*8),tip=local(13+step*.5+attack*11,side*(9-attack*4),13+(side===1?3:0)+Math.max(0,-attack)*14+Math.max(0,attack)*5);
      limb(a,b,2.7,skin);limb(b,tip,2,armor);
      limb(local(-2,side*6,22),local(-5,side*12,15),1.5,armor);
    }
    const torso=local(0,0,20);m.sphere(...torso,6,8,10*k,skin);
    const back=local(-4,0,25);m.box(...back,6,9,6*k,armor,e.angle);
    const head=local(4,0,32);m.sphere(...head,5,5,5*k,skin);
    for(const side of [-1,1]){const eye=local(8,side*2.3,33);m.sphere(...eye,1.2,1.2,1.2,type.eyes,1,true);}
  }
  function stalker(m,e,type){
    const c=Math.cos(e.angle),s=Math.sin(e.angle),k=Math.max(.2,1-e.emerge/.25),ph=e.walk*1.4,attack=e.attackPose||0;
    const p=(f,l,z)=>{f+=attack*5*Math.max(0,z/16);return [e.x+c*f-s*l,e.y+s*f+c*l,Math.max(.2,(z+Math.max(0,-attack)*3-Math.max(0,attack)*2)*k)];},skin=e.hit>0?"#e7f0ab":type.skin;
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const f=8-i*9,step=Math.sin(ph+side*1.4+i*2.1)*5;
      const hip=p(f,side*4,13),joint=p(f+step*.5+(i===0?attack*6:0),side*10,11),foot=p(f+step+(i===0?attack*12:0),side*(15-(i===0?attack*4:0)),2+Math.max(0,step)*.4+(i===0?Math.max(0,-attack)*9:0));
      m.tube(hip,joint,2,skin,5);m.tube(joint,foot,1.5,type.armor,5);
    }
    m.sphere(...p(-3,0,14),9,5.8,6*k,type.armor);
    m.sphere(...p(8,0,13),5.5,5,5*k,skin);
    for(const side of [-1,1])m.sphere(...p(12,side*2.2,14),1.5,1.5,1.5,type.eyes,1,true);
    for(let i=0;i<3;i++)m.tri(p(-10+i*6,-1,17),p(-6+i*6,1,17),p(-11+i*6,0,25),skin);
  }
  function bulwark(m,e,type){
    const c=Math.cos(e.angle),s=Math.sin(e.angle),k=Math.max(.2,1-e.emerge/.25),ph=e.walk*.65,attack=e.attackPose||0;
    const p=(f,l,z)=>{f+=attack*5*Math.max(0,z/40);return [e.x+c*f-s*l,e.y+s*f+c*l,z*k];},skin=e.hit>0?"#c8badf":type.skin;
    for(const side of [-1,1]){
      const step=Math.sin(ph)*side*5;
      m.tube(p(0,side*8,22),p(step,side*10,4),5.3,type.armor,6);
      m.box(...p(step+2,side*10,0),10,9,5*k,type.armor,e.angle);
      const shoulder=p(0,side*14,36),hand=p(8+step*.6+attack*17,side*(18-attack*7),13+Math.max(0,-attack)*30+Math.max(0,attack)*10);
      m.tube(shoulder,p(5+attack*7,side*19,25+Math.max(0,-attack)*12),side===1?8:5.8,skin,6);
      m.tube(p(5+attack*7,side*19,25+Math.max(0,-attack)*12),hand,side===1?7:5,type.armor,6);
      m.sphere(...shoulder,8,8,7*k,type.armor);
      m.tube(p(-1,side*12,41),p(-6,side*15,51),2.2,type.armor,5);
    }
    m.sphere(...p(0,0,30),11,15,17*k,skin);
    m.box(...p(-5,0,25),12,25,19*k,type.armor,e.angle);
    m.sphere(...p(6,0,43),7,7,7*k,skin);
    for(const side of [-1,1])m.sphere(...p(12,side*3,44),1.8,1.8,1.8,type.eyes,1,true);
  }
  const enemyModels={shambler:husk,stalker,bulwark};
  function ring(m,x,y,z,r,w,color,alpha){
    const n=24;if(r<=0)return;w=Math.min(r,w);
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const p=(t,d)=>[x+Math.cos(t)*d,y+Math.sin(t)*d,z];
      m.quad(p(a,r-w),p(a,r),p(b,r),p(b,r-w),color,alpha,true);
    }
  }
  function rift(solid,glow,p,t,exit=false){
    const charge=exit?1:Math.min(1,p.age/p.warmup),after=exit?0:Math.max(0,(p.age-p.warmup)/p.collapse);
    const k=exit?1:Math.max(.03,p.emerged?(1-after):Math.pow(Math.max(.08,charge),.62));
    const seed=(p.id||19)*1.618,clock=t*5+seed;
    const r=(exit?p.radius:24)*k,z=(exit?34:30)*k;
    const col=exit?"#43ffad":"#bb67ff",hot=exit?"#dcfff1":"#f3cfff",dark=exit?"#0d3b30":"#28133f";
    const flash=exit?.15:Math.max(0,1-Math.abs(p.age-p.warmup)/.14);
    // Layered ground spill and expanding ripples, not actual light sources.
    for(let i=4;i>=1;i--)ring(glow,p.x,p.y,.4+i*.02,r+i*6,6,col,(.10+flash*.045)*k*(5-i)/4);
    ring(solid,p.x,p.y,.6,r,1.8,col,1);
    for(let i=0;i<2;i++){const v=(t*.9+i*.5+seed)%1;ring(glow,p.x,p.y,.8,r*(.8+v*1.5),1.8,col,(1-v)*.46*k);}
    const at=(a,scale=1,jitter=0)=>{
      const wob=1+jitter*(Math.sin(a*7+clock*2)+.5*Math.cos(a*13-clock));
      const u=Math.cos(a)*r*.70*scale*wob;
      return [p.x+u,p.y-u,Math.max(.4,z+Math.sin(a)*z*.88*scale*wob)];
    };
    const center=[p.x,p.y,z],n=32;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const flicker=.55+.45*Math.sin(a*5+clock*2.3);
      glow.tri(center,at(a,.94,.035),at(b,.94,.035),dark,.66*k,true);
      glow.quad(at(a,.7),at(a,1.18,.065),at(b,1.18,.065),at(b,.7),col,.16*k,true);
      glow.quad(at(a,.96,.055),at(a,1.065,.055),at(b,1.065,.055),at(b,.96,.055),hot,(.55+.4*flicker)*k,true);
      if(i%2===0){
        const rot=a+clock*.23,flow=(t*1.3+i*.173+seed)%1,scale=p.emerged?1+flow*.95:1.72-flow*.78;
        const q=at(rot,scale,.08),tail=at(rot-.13,scale+(p.emerged?-.1:.1),.08);
        glow.tube(tail,q,.45+flicker*.75,col,4,(1-flow*.6)*k,true);
      }
      if(i%4===0){
        const a0=a+clock*.16,outer=at(a0,1.3,.12),inner=at(a0+.14,.82,.09),mid=at(a0+.045,1.12,.15);
        glow.tube(outer,mid,.65,hot,4,.65*k,true);glow.tube(mid,inner,.42,col,4,.65*k,true);
      }
    }
    if(flash>.01){ring(glow,p.x,p.y,1,r*(1.2+after),3,hot,flash*.85);glow.sphere(...center,r*.36,r*.36,z*.50,hot,flash*.25,true);}
    if(p.emerged&&!exit)ring(glow,p.x,p.y,.9,24*(1+after*1.9),2.5,col,Math.max(0,1-after)*.6);
  }
  function draw(solid,glow,world,camera){
    const state=world.combat;if(!state)return;
    const visible=(x,y)=>{const p=camera.toScreen(x,y);return p.x>-90&&p.x<camera.width+90&&p.y>-90&&p.y<camera.height+90;};
    for(const e of state.enemies)if(visible(e.x,e.y)){const type=DeadgridEncounterData.enemies[e.type]||DeadgridEncounterData.enemies.husk;(enemyModels[type.shape]||husk)(solid,e,type);}
    for(const p of state.portals)if(visible(p.x,p.y))rift(solid,glow,p,state.elapsed);
    const e=state.exit;if(visible(e.x,e.y)){if(e.active)rift(solid,glow,e,state.elapsed,true);else ring(solid,e.x,e.y,.4,e.radius,2,"#68564e",1);}
  }
  return {draw};
})();
