'use strict';
const MetroJunctionMarkings=(function markingsFactory(config,shape){
 const s=config.map.cellMetres;
 // Cached, world-space descriptor; only rebuilt when the junction record changes.
 const cache=new WeakMap();
 function build(j,network){
  const out=[];
  for(const a of j.approaches){
   if(!a.incoming.length)continue;
   const edge=network.edges.get(a.edgeId),t=config.type(a.typeId),samples=edge.samples||shape.points(edge);
   const pts=a.atB?[...samples].reverse():samples;
   function frame(distance){
    let left=distance/s;
    for(let i=1;i<pts.length;i++){
     const p=pts[i-1],q=pts[i],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(!l)continue;
     if(left<=l||i===pts.length-1){const f=Math.min(1,left/l);return {x:(p.x+dx*f)*s,z:(p.z+dz*f)*s,ux:-dx/l,uz:-dz/l};}
     left-=l;
    }
    return {x:j.x*s,z:j.z*s,ux:a.inward.x,uz:a.inward.z};
   }
   const f=frame(a.stopDistance),arrow=frame(Math.min(a.stopDistance+6,a.lengthMetres*.84));
   out.push({approach:a,t,f,arrow,lo:Math.min(...a.incoming.map(l=>l.offset))-t.laneWidth/2,hi:Math.max(...a.incoming.map(l=>l.offset))+t.laneWidth/2});
  }
  return out;
 }
 function line(c,x,y,x2,y2){c.moveTo(x,y);c.lineTo(x2,y2);}
 function drawArrow(c,l){
  if(!l.turns.length)return;
  c.beginPath();line(c,-2.5,0,-.5,0);
  for(const k of l.turns){
   if(k==="straight"){line(c,-.5,0,2.3,0);c.moveTo(1.15,-.8);c.lineTo(2.3,0);c.lineTo(1.15,.8);}
   else {const side=k==="left"?-1:1;c.moveTo(-.5,0);c.lineTo(.45,0);c.lineTo(.45,side*1.25);c.moveTo(-.25,side*.55);c.lineTo(.45,side*1.25);c.lineTo(1.15,side*.55);}
  }
  c.stroke();
 }
 function draw(c,j,network){
  let items=cache.get(j);if(!items){items=build(j,network);cache.set(j,items);}
  for(const item of items){
   const {approach:a,t,f,arrow,lo,hi}=item;
   c.save();c.strokeStyle="#f2f1dc";c.fillStyle="#f2f1dc";c.lineCap="round";c.lineJoin="round";c.lineWidth=.5;
   if(t.marking&&a.lengthMetres>=8)for(const lane of a.incoming){c.save();c.translate(arrow.x-arrow.uz*lane.offset,arrow.z+arrow.ux*lane.offset);c.rotate(Math.atan2(arrow.uz,arrow.ux));drawArrow(c,lane);c.restore();}
   if(["stop","yield","signal"].includes(a.control)){
    c.translate(f.x,f.z);c.rotate(Math.atan2(f.uz,f.ux));c.lineWidth=.65;
    if(a.control==="yield")c.setLineDash([.65,.65]);
    c.beginPath();line(c,0,lo,0,hi);c.stroke();c.setLineDash([]);

   }
   c.restore();
  }
 }
 function drawSigns(c,j,network,camera,dpr,phase=null){
  let items=cache.get(j);if(!items){items=build(j,network);cache.set(j,items);}
  c.save();c.setTransform(dpr,0,0,dpr,0,0);
  for(const {approach:a,t,f,hi} of items){
   if(!["stop","yield","signal"].includes(a.control))continue;
   const side=hi+t.shoulderWidth+t.sidewalkWidth*.5+1.4;
   const p=camera.project(f.x-f.uz*side-f.ux*.6,f.z+f.ux*side-f.uz*.6);
   c.save();c.translate(p.x,p.y);c.lineWidth=1;c.strokeStyle="#fff4e7";
   if(a.control==="signal"){
    c.fillStyle="#172127";c.fillRect(-4,-8,8,16);c.strokeStyle="#83908c";c.strokeRect(-4,-8,8,16);
    const active=phase?(phase.approachId===a.id?phase.state:"red"):null;
    for(const [i,color] of [active==="red"?"#ff5555":"#653c3c",active==="amber"?"#ffcd52":"#645935",active==="green"?"#60ed86":"#365e43"].entries()){c.fillStyle=color;c.beginPath();c.arc(0,-5+i*5,1.7,0,Math.PI*2);c.fill();}
   }else if(a.control==="stop"){
    c.fillStyle="#bd3e3b";c.beginPath();for(let i=0;i<8;i++){const angle=(i+.5)*Math.PI/4,x=Math.cos(angle)*6.5,y=Math.sin(angle)*6.5;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();c.stroke();
    c.fillStyle="#fff";c.font="bold 5px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("STOP",0,0);
   }else{
    c.fillStyle="#c94747";c.beginPath();c.moveTo(-6,-4);c.lineTo(6,-4);c.lineTo(0,6);c.closePath();c.fill();c.stroke();
    c.fillStyle="#fff";c.beginPath();c.moveTo(-3,-2);c.lineTo(3,-2);c.lineTo(0,3);c.closePath();c.fill();
   }
   c.restore();
  }
  c.restore();
 }
 return {draw,drawSigns,build};
})(MetroConfig,MetroRoadShape);
