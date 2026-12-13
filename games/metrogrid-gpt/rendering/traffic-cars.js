'use strict';
const MetroTrafficCars=(function carRendererFactory(){
 function draw(c,cam,dpr,traffic){
  if(!traffic?.enabled)return;
  c.save();c.setTransform(dpr,0,0,dpr,0,0);
  const pose={};for(const car of traffic.cars){
   traffic.pose(car,pose);const p=cam.project(pose.x,pose.z);if(p.x<-15||p.y<-15||p.x>cam.width+15||p.y>cam.height+15)continue;
   if(cam.zoom<.55){c.fillStyle=car.color;c.fillRect(p.x-1.5,p.y-1.5,3,3);continue;}
   const {x,z,ux,uz}=pose;
   const corner=(forward,side,height=0)=>{const q=cam.project(x+ux*forward-uz*side,z+uz*forward+ux*side);return {x:q.x,y:q.y-height*cam.zoom};};
   const face=(points,color)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(points[i].x,points[i].y):c.moveTo(points[i].x,points[i].y);c.closePath();c.fill();};
   const a=corner(-2.2,-.9),b=corner(2.2,-.9),d=corner(2.2,.9),e=corner(-2.2,.9);
   const A=corner(-2.2,-.9,.65),B=corner(2.2,-.9,.65),D=corner(2.2,.9,.65),E=corner(-2.2,.9,.65);
   face([a,b,d,e],"#24282b");face([a,b,B,A],"#434a4c");face([b,d,D,B],"#30383b");face([d,e,E,D],"#30383b");face([e,a,A,E],"#434a4c");face([A,B,D,E],car.color);
   const roof=[corner(-1.05,-.72,1.4),corner(.75,-.72,1.4),corner(.75,.72,1.4),corner(-1.05,.72,1.4)];
   face([corner(.75,-.72,1.4),corner(1.65,-.72,.65),corner(1.65,.72,.65),corner(.75,.72,1.4)],"#263d48");face([corner(-1.65,-.72,.65),... [roof[0],roof[3]],corner(-1.65,.72,.65)],"#30444e");face(roof,car.color);
  }c.restore();
 }
 return {draw};
})();
