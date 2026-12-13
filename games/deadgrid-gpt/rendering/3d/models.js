"use strict";
// Only visual geometry: all placements and actor state come from Deadgrid.engine.
const DeadgridModels3D = (() => {
  const deck=["#323e43","#354248","#303c41","#344147","#313d42"];
  const palettes={
    crate:{body:"#66533b",top:"#97815a",rib:"#41372c",trim:"#b09b77"},
    container:{body:"#405b5b",top:"#617d79",rib:"#2b3f40",trim:"#819894"}
  };
  function block(m,b){
    const {x,y,w,h,z}=b, c=palettes[b.kind]||palettes.container, cx=x+w/2,cy=y+h/2;
    m.floor(x+5,y+7,w+4,h+4,.12,"#172329");
    m.box(cx,cy,0,w,h,z,c.body,0,c.top);
    m.box(cx,cy,z,w-7,h-7,1.5,c.body,0,c.top);
    for(const xx of [x+3,x+w-3])for(const yy of [y+3,y+h-3])m.box(xx,yy,0,5,5,z+1,c.trim);
    for(let xx=x+11;xx<x+w-5;xx+=b.kind==="crate"?18:14)for(const yy of [y+1,y+h-1])m.box(xx,yy,4,3,2,z-8,c.rib);
    for(let yy=y+11;yy<y+h-5;yy+=14)for(const xx of [x+1,x+w-1])m.box(xx,yy,4,2,3,z-8,c.rib);
    if(b.kind==="crate"){
      m.box(cx,cy,z+1.6,w*.75,4,1.4,c.trim,.55);
      m.box(cx,cy,z+1.6,w*.75,4,1.4,c.trim,-.55);
    }else{
      for(const yy of [y+8,y+h-8])m.box(cx,yy,z+1.6,w-15,2,1.1,c.trim);
      m.box(x+18,y+9,z+1.6,18,4,1,"#b7a36e");
      m.box(x+w-19,y+h-9,z+1.6,16,4,1,"#b7a36e");
    }
  }
  function arena(m,map){
    m.clear();
    m.floor(0,0,map.width,map.height,-.3,"#253238");
    for(let x=0;x<map.width;x+=map.tile)for(let y=0;y<map.height;y+=map.tile){
      const w=Math.min(map.tile,map.width-x),d=Math.min(map.tile,map.height-y),n=((x*17+y*31)>>>6)%5;
      m.floor(x+.65,y+.65,w-1.3,d-1.3,0,deck[n]);
      m.floor(x+2,y+2,w-4,.65,.03,"#526169");
      if(n===0||n===2){m.floor(x+8,y+8,2,2,.04,"#84908b");m.floor(x+18,y+43,16,1,.04,"#253137");}
    }
    for(const lane of [324,680,960])if(lane<map.height)for(let x=24;x<map.width-25;x+=36)m.floor(x,lane,18,3,.08,"#b5a16c");
    m.floor(8,8,map.width-16,3,.09,"#8d9a85");m.floor(8,map.height-11,map.width-16,3,.09,"#8d9a85");
    m.floor(8,8,3,map.height-16,.09,"#8d9a85");m.floor(map.width-11,8,3,map.height-16,.09,"#8d9a85");
    for(const b of map.blocks)block(m,b);
  }
  function player(m,world,weapon){
    const p=world.player,c=Math.cos(p.angle),s=Math.sin(p.angle),bob=Math.cos(p.walk*2)*p.gait*.9;
    const bodyLocal=(f,l,z)=>[p.x+c*f-s*l,p.y+s*f+c*l,z];
    let local=bodyLocal;
    const mag=world.combat?.magazines?.[weapon.id];
    const progress=mag?.reload>0?Math.max(0,Math.min(1,1-mag.reload/mag.duration)):0;
    const dip=Math.sin(Math.PI*progress),pitch=-.46*dip,cp=Math.cos(pitch),sp=Math.sin(pitch);
    const gunLocal=(f,l,z)=>{const u=f-5,v=z-weapon.height;return bodyLocal(5+u*cp-v*sp-3*dip,l,u*sp+v*cp+weapon.height-2*dip);};
    const support=Math.sin(Math.PI*Math.max(0,Math.min(1,(progress-.12)/.74)));
    const box=(f,l,z,w,d,h,color,top=color)=>{const a=local(f,l,z);m.box(...a,w,d,h,color,p.angle,top);};
    const limb=(a,b,r,color,n=6)=>m.tube(a,b,r,color,n);
    m.floor(p.x-9,p.y-9,18,18,.16,"#17252b",1);
    for(const side of [-1,1]){
      const stride=Math.sin(p.walk)*side*p.gait*9;
      const foot=local(0,side*4,2+Math.max(0,Math.cos(p.walk)*side)*p.gait*4);
      foot[0]+=Math.cos(p.moveAngle)*stride;foot[1]+=Math.sin(p.moveAngle)*stride;
      const hip=local(0,side*4,16+bob),knee=[(hip[0]+foot[0])/2+c*2,(hip[1]+foot[1])/2+s*2,(hip[2]+foot[2])/2+1];
      limb(hip,knee,2.8,"#607475");limb(knee,foot,2.5,"#3b5057");
      m.box(foot[0]+c*2,foot[1]+s*2,Math.max(0,foot[2]-2),8,5.4,3.6,"#202c33",p.angle);
    }
    box(0,0,15+bob,7,11,4,"#25373d");
    box(0,0,19+bob,8,14,10,"#526d6b","#8a9d91");
    box(3.8,0,21+bob,2,11,6,"#708d83");
    box(-5,0,18+bob,5,9,10,"#31474c");
    const neck=local(1,0,29+bob);m.tube(neck,local(1,0,33+bob),3,"#37494c",8);
    const head=local(1,0,35+bob);m.sphere(...head,5.4,5.4,6,"#82988f");
    box(5,0,33+bob,2.4,7,2.5,"#aee9db");
    for(const side of [-1,1]){
      const shoulder=local(0,side*7,27+bob),elbow=local(6-3*dip,side*8,weapon.height-3-2*dip);
      const hand=side<0?gunLocal(10-5*support,side*2.7-4*support,weapon.height-6*support):gunLocal(18,side*2.7,weapon.height);
      limb(shoulder,elbow,2.9,"#728981");limb(elbow,hand,2.3,"#40575c");
      m.sphere(...hand,2.5,2.5,2.5,"#23383d");
    }
    local=gunLocal;
    const z=weapon.height;
    if(weapon.model==="scatter"){
      box(9,0,z-3,16,6,6,"#3f5058");box(0,0,z-3,9,5,5,"#806446");
      m.tube(local(13,0,z+1),local(weapon.muzzle,0,z+1),2.4,"#9ba7ab",8);
      m.tube(local(15,0,z-2),local(31,0,z-2),2.3,"#293941",6);box(22,0,z-4,9,7,5,"#796346");return;
    }
    if(weapon.model==="rail"){
      box(10,0,z-4,18,9,8,"#2c414d");box(0,0,z-4,9,6,7,"#425b65");
      for(const side of [-1,1]){box(29,side*3,z-2,27,3,4,"#758c9a");m.tube(local(17,side*3,z+2),local(weapon.muzzle,side*3,z+2),.95,"#69efff",5,1,true);}
      for(let i=0;i<3;i++)box(17+i*7,0,z-4,3,10,8,"#425662");return;
    }
    m.tube(local(4,0,z),local(18,0,z),5,"#435861",8);
    box(11,0,z-5,8,7,4,"#293b44");
    const roll=p.walk*.07+world.spin*(1-dip)*Math.PI/2+(world.flash/.045)*2;
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5+roll,l=Math.cos(a)*2.7,dz=Math.sin(a)*2.7;
      m.tube(local(17,l,z+dz),local(weapon.muzzle,l,z+dz),1.25,"#82949a",6);
    }
    m.tube(local(18,0,z),local(20,0,z),4.1,"#263940",8);
    m.tube(local(32,0,z),local(34,0,z),4.1,"#263940",8);
  }
  // Short glowing droplets: a pointed tail, wide bright front and rounded nose.
  function bolt(solid,glow,b,z,style){
    const speed=Math.hypot(b.vx,b.vy);if(!speed)return;
    const dx=b.vx/speed,dy=b.vy/speed,len=Math.max(2,Math.min(style?.boltLength||15,b.travelled+1));
    const sections=[[0,0],[-.14,.78],[-.36,1],[-.65,.60],[-1,0]];
    function shell(m,radius,colors,alpha){
      const rings=sections.map(([f,r])=>Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4,side=Math.cos(a)*r*radius;
        return [b.x+dx*f*len-dy*side,b.y+dy*f*len+dx*side,z+Math.sin(a)*r*radius];
      }));
      for(let j=0;j<rings.length-1;j++)for(let i=0;i<8;i++){
        const k=(i+1)%8;m.quad(rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],colors[j],alpha[j],true);
      }
    }
    const r=style?.boltRadius||1.55,colors=style?.colors||["#ffffff","#fffbe0","#ffd679","#f7a54d"],halo=style?.halo||"#ff9b39";
    shell(solid,r,colors,[1,1,1,1]);shell(glow,r*1.7,[colors[1],halo,halo,halo],[.37,.35,.22,.08]);shell(glow,r*2.7,[halo,halo,halo,halo],[.10,.10,.06,.025]);
  }
  function effects(solid,glow,world,weapon){
    const z=weapon.height;
    for(const b of world.bullets){const style=typeof DeadgridWeapons!=="undefined"&&b.style?DeadgridWeapons.get(b.style):null;bolt(solid,glow,b,style?.height||z,style);}
    if(world.flash>0){
      const p=world.player,c=Math.cos(p.angle),s=Math.sin(p.angle),x=p.x+c*weapon.muzzle,y=p.y+s*weapon.muzzle,k=Math.min(1,world.flash/.025);
      solid.tube([x,y,z],[x+c*10,y+s*10,z],2.7,"#fff4c2",6,1,true);
      glow.sphere(x,y,z,9,9,8,weapon.flash||"#ffab43",.22*k,true);
    }
    for(const p of world.impacts){
      const k=Math.max(0,p.life/.14);
      for(let i=0;i<5;i++){const a=i*2.4,d=3+(1-k)*12;glow.tube([p.x,p.y,z],[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,z+d*.35],.8,"#ffca75",5,k,true);}
    }
    for(const d of world.dust){const k=Math.max(0,d.life/.48),r=4+(1-k)*7;glow.sphere(d.x,d.y,2+(1-k)*5,r,r,r*.5,"#adb6ad",.12*k,true);}
  }
  return {arena,player,effects};
})();
