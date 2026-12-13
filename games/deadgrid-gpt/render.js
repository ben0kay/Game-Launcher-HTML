"use strict";

function drawDeadgrid(ctx, world, camera, sticks, cursor) {
  const { width, height } = camera;
  const { map, player } = world;
  const screen = camera.toScreen;
  const zoom = camera.zoom;

  function polygon(points, color, edge) {
    ctx.beginPath();
    points.forEach((point, index) => {
      const p = screen(...point);
      if (index === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function slab(x, y, w, h, z, fill, edge) {
    polygon([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], fill, edge);
  }

  function line(a, b, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function oval(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawBlock({ x, y, w, h, z, kind }) {
    const crate = kind === "crate";
    slab(x + 9, y + 11, w + 5, h + 5, 0, "#121c21");
    slab(x + 4, y + 5, w + 3, h + 3, 0, "#1b272b");
    polygon([[x, y + h], [x + w, y + h], [x + w, y + h, z], [x, y + h, z]],
      crate ? "#5a4c3a" : "#344d4d", "#202c2e");
    polygon([[x + w, y], [x + w, y + h], [x + w, y + h, z], [x + w, y, z]],
      crate ? "#3d352b" : "#263a3d", "#202c2e");
    slab(x, y, w, h, z, crate ? "#8c7956" : "#597372", "#141f21");
    for (let rib = 12; rib < w - 5; rib += crate ? 18 : 14) {
      line(screen(x + rib, y + h, 5), screen(x + rib, y + h, z - 4), "#1e2b2d", 2 * zoom);
    }
    slab(x + 4, y + 4, w - 8, h - 8, z, crate ? "#7b684a" : "#506764");
    line(screen(x+2,y+2,z),screen(x+w-2,y+2,z), "#819994", 1.2*zoom);
    line(screen(x+2,y+2,z),screen(x+2,y+h-2,z), "#a2b1a4", 1.2*zoom);
    for (const end of [x+4,x+w-4]) {
      line(screen(end,y+h,z),screen(end,y+h,0),crate?"#aa9877":"#718784",3*zoom);
    }
    if (!crate) {
      for (let rib=12;rib<h-5;rib+=14)
        line(screen(x+w,y+rib,4),screen(x+w,y+rib,z-4),"#19292e",2*zoom);
      slab(x+10,y+8,18,4,z+.1,"#b7a36e");
      slab(x+w-26,y+h-10,16,4,z+.1,"#b7a36e");
    }
  }

  // Articulated procedural character: local forward/side/height coordinates.
  function drawPlayer() {
    const { x, y, angle, gait, walk, moveAngle } = player;
    const p = screen(x,y), c=Math.cos(angle), s=Math.sin(angle);
    const local=(f,l,z)=>screen(x+c*f-s*l,y+s*f+c*l,z);
    const joint=(a,b,base,highlight,w)=>{
      line(a,b,"#101a20",(w+2)*zoom);
      line(a,b,base,w*zoom);
      line({x:a.x-.8*zoom,y:a.y-.7*zoom},{x:b.x-.8*zoom,y:b.y-.7*zoom},highlight,w*.38*zoom);
    };
    const bob=Math.cos(walk*2)*gait*.9;
    ctx.save(); ctx.lineCap="round";ctx.lineJoin="round";
    oval(p.x+5*zoom,p.y+3*zoom,16*zoom,7*zoom,"#101a2099");
    oval(p.x,p.y,10*zoom,4.5*zoom,"#0a1319aa");
    const legs=[-1,1].map(side=>{
      const stride=Math.sin(walk)*side*gait*9;
      const dx=Math.cos(moveAngle)*stride,dy=Math.sin(moveAngle)*stride;
      const hip=local(0,side*4,16+bob);
      const foot=screen(x-s*side*4+dx,y+c*side*4+dy,2+Math.max(0,Math.cos(walk)*side)*gait*4);
      const knee={x:(hip.x+foot.x)/2+c*2*zoom,y:(hip.y+foot.y)/2-zoom};
      return {hip,knee,foot};
    }).sort((a,b)=>a.foot.y-b.foot.y);
    for(const {hip,knee,foot} of legs){
      joint(hip,knee,"#536367","#84918d",5.5);
      joint(knee,foot,"#34474e","#60747a",4.8);
      line(foot,{x:foot.x+(c-s)*4*zoom,y:foot.y+(c+s)*2*zoom},"#10191e",6*zoom);
    }
    // Tapered torso with separate tactical vest, backpack, belt and helmet.
    const corners=[local(-3,-5,15+bob),local(3,-5,15+bob),local(3,5,15+bob),local(-3,5,15+bob)];
    const torso=[local(-4,-7,29+bob),local(4,-7,29+bob),local(4,7,29+bob),local(-4,7,29+bob)];
    function face(points,fill,edge="#18272d"){
      ctx.beginPath();points.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=zoom;ctx.stroke();ctx.lineWidth=1;
    }
    const back=local(-5,0,23+bob);
    oval(back.x,back.y,5*zoom,8*zoom,"#26373c");
    const sides=[0,1,2,3].map(i=>({points:[corners[i],corners[(i+1)%4],torso[(i+1)%4],torso[i]],i}));
    sides.sort((a,b)=>(a.points[0].y+a.points[1].y)-(b.points[0].y+b.points[1].y));
    for(const side of sides)face(side.points,["#455e61","#607c75","#3c5357","#2f444a"][side.i]);
    face(torso,"#8a9d91");
    joint(local(0,-5,16+bob),local(0,5,16+bob),"#202e34","#5c6665",3);
    const head=local(1,0,35+bob);
    oval(head.x,head.y,5.4*zoom,6.3*zoom,"#18272d");
    oval(head.x-.5*zoom,head.y-1.1*zoom,4.7*zoom,4.9*zoom,"#849791");
    const visor=local(4,0,34+bob);
    line({x:visor.x-2.5*zoom,y:visor.y},{x:visor.x+2.5*zoom,y:visor.y-.7*zoom},"#b0e0d5",2.1*zoom);
    const gunZ=Deadgrid.weapon.height;
    const arms=[-1,1].map(side=>({shoulder:local(0,side*7,27+bob),elbow:local(6,side*8,gunZ-3),hand:local(side<0?10:18,side*2.7,gunZ)}));
    arms.sort((a,b)=>a.shoulder.y-b.shoulder.y);
    for(const a of arms){
      joint(a.shoulder,a.elbow,"#5e7670","#9aaba0",5.5);
      joint(a.elbow,a.hand,"#374c51","#768b87",4.4);
    }
    // Heavy rotary weapon: motor housing, barrel cluster, braces and muzzle.
    joint(local(4,0,gunZ),local(18,0,gunZ),"#35464e","#778e95",10);
    joint(local(9,0,gunZ-4),local(15,0,gunZ-4),"#27343c","#627178",6);
    const spin=world.spin;
    for(const l of [-2.5,0,2.5]){
      joint(local(17,l,gunZ),local(36,l,gunZ),"#52656e",spin>.2?"#b1c3c7":"#83959c",2.8);
    }
    joint(local(19,-3,gunZ),local(19,3,gunZ),"#253239","#a3b2b3",4.5);
    joint(local(33,-3,gunZ),local(33,3,gunZ),"#253239","#9dafb3",4);
    const tip=local(Deadgrid.weapon.muzzle,0,gunZ);
    oval(tip.x,tip.y,3.6*zoom,3.1*zoom,"#16242c");
    oval(tip.x,tip.y,1.6*zoom,1.5*zoom,"#080f14");
    if(world.flash>0){
      const alpha=Math.min(1,world.flash/.025);
      ctx.globalAlpha=alpha;
      const glow=ctx.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,20*zoom);
      glow.addColorStop(0,"#fff7c9b0");glow.addColorStop(.3,"#ffad4e70");glow.addColorStop(1,"#ff7b1800");
      oval(tip.x,tip.y,20*zoom,20*zoom,glow);
      face([local(37,-4,gunZ),local(48,0,gunZ+2),local(40,4,gunZ),local(42,0,gunZ-3)],"#ffb457","#ffb457");
      line(tip,local(48,0,gunZ),"#fff8d6",3*zoom);
    }
    ctx.restore();
  }

  function visible(x,y,margin=120){
    const p=screen(x,y);
    return p.x>=-margin*zoom && p.y>=-margin*zoom && p.x<=width+margin*zoom && p.y<=height+margin*zoom;
  }

  ctx.fillStyle = "#10171b";
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1;
  slab(0, 0, map.width, map.height, 0, "#2a363b", "#71827c");
  for (let x = 0; x < map.width; x += map.tile) {
    for (let y = 0; y < map.height; y += map.tile) {
      if(!visible(x+map.tile/2,y+map.tile/2,map.tile*2)) continue;
      const n=((x*17+y*31)>>>6)%5;
      const shades=["#323e43","#354248","#303c41","#344147","#313d42"];
      slab(x, y, Math.min(map.tile, map.width - x), Math.min(map.tile, map.height - y), 0,shades[n],"#273338");
      line(screen(x+3,y+3),screen(x+map.tile-3,y+3),"#53616855",.8*zoom);
      line(screen(x+3,y+3),screen(x+3,y+map.tile-3),"#52626844",.8*zoom);
      if(n===0||n===2){
        const q=screen(x+9,y+9);
        oval(q.x,q.y,1.2*zoom,.7*zoom,"#89928c77");
        line(screen(x+18,y+43),screen(x+34,y+43),"#161f233f",zoom);
      }
    }
  }
  for (const lane of [324, 680, 960]) {
    if(lane>=map.height) continue;
    for(let x=24;x<map.width-25;x+=36) if(visible(x,lane)) slab(x,lane,18,3,0,"#b5a16c");
  }
  for(const d of world.dust){
    if(!visible(d.x,d.y)) continue;
    const t=1-d.life/.48, q=screen(d.x,d.y,2+t*5), radius=(4+t*9)*zoom;
    const g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,radius);
    g.addColorStop(0,"rgba(169,176,168,"+(.22*(1-t))+")");
    g.addColorStop(1,"rgba(169,176,168,0)");
    oval(q.x,q.y,radius,radius*.72,g);
  }
  slab(8, 8, map.width - 16, 3, 0, "#8d9a85");
  slab(8, map.height - 11, map.width - 16, 3, 0, "#8d9a85");
  slab(8, 8, 3, map.height - 16, 0, "#8d9a85");
  slab(map.width - 11, 8, 3, map.height - 16, 0, "#8d9a85");

  const drawables = map.blocks.filter(b=>visible(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)+b.z)).map(b => ({ depth: b.x + b.w + b.y + b.h, draw: () => drawBlock(b) }));
  drawables.push({ depth: player.x + player.y, draw: drawPlayer });
  for (const b of world.bullets) {
    if(!visible(b.x,b.y)) continue;
    drawables.push({depth:b.x+b.y,draw:()=>{
      const speed=Math.hypot(b.vx,b.vy), trail=Math.min(30,b.travelled)/speed;
      const a=screen(b.x-b.vx*trail,b.y-b.vy*trail,Deadgrid.weapon.height);
      const tip=screen(b.x,b.y,Deadgrid.weapon.height);
      ctx.save();ctx.lineCap="round";
      line(a,tip,"#ff9b3930",10*zoom);
      line(a,tip,"#ffc05c80",5*zoom);
      line(a,tip,"#fff1b5",2*zoom);
      oval(tip.x,tip.y,2.2*zoom,2.2*zoom,"#fff9dd");
      ctx.restore();
    }});
  }
  drawables.sort((a, b) => a.depth - b.depth).forEach(item => item.draw());
  for (const impact of world.impacts) {
    const p = screen(impact.x, impact.y, Deadgrid.weapon.height);
    ctx.globalAlpha = impact.life / .14;
    const t=1-impact.life/.14;
    for(let i=0;i<5;i++){
      const a=i*2.4, d=(3+t*12)*zoom;
      line({x:p.x+Math.cos(a)*d*.4,y:p.y+Math.sin(a)*d*.4},{x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d},"#ffca75",1.5*zoom);
    }
    ctx.globalAlpha = 1;
  }

  drawDeadgridControls(ctx, sticks, cursor);
}

// Shared screen-space controls: identical for both renderers.
function drawDeadgridControls(ctx, sticks, cursor) {
  ctx.lineWidth = 1;
  function oval(x,y,rx,ry,color) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  function line(a,b,color) {
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.stroke();
  }
  for (const stick of sticks) {
    if (!stick) continue;
    oval(stick.x, stick.y, 44, 44, "#9be3cc26");
    oval(stick.x + stick.dx * 44, stick.y + stick.dy * 44, 15, 15, "#9be3cc80");
  }
  if (cursor) {
    const { x, y } = cursor;
    line({ x: x - 8, y }, { x: x + 8, y }, "#d8f5e8");
    line({ x, y: y - 8 }, { x, y: y + 8 }, "#d8f5e8");
  }
}
