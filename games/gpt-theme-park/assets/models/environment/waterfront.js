'use strict';
const ParkWaterfrontModels=(()=>{
 function create(geo,ParkModel){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 // The arrival district is static, batched terrain; no water physics or extra
 // rendering pass. Shared shore coordinates also reserve a straight dock frontage.
 function arrivalGround(){
  const L=ParkModel.LAND,A=ParkModel.ARRIVAL,shore=ParkModel.arrivalShoreX;
  const cuts=[...new Set([...A.shore.map(p=>p.z),...Array.from({length:Math.ceil((L.maxZ-A.startZ)/8)+1},(_,i)=>Math.min(L.maxZ,A.startZ+i*8))])].sort((a,b)=>a-b);
  const edge=(x,d)=>Math.max(L.minX,x-d);
  const strip=(a,b,l0,r0,l1,r1,y0,y1,col)=>{
   if(r0<=l0&&r1<=l1)return;
   const p=[l0,y0,a],q=[l1,y0,b],r=[r1,y1,b],t=[r0,y1,a];
   if(r1>l1)tri(p,q,r,col);
   if(r0>l0)tri(p,r,t,col);
  };
  const waterY=-.10;
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],x0=shore(a),x1=shore(b);
   const x=(v,d)=>edge(v,d);
   const grass=surface(Math.floor((a-L.minZ)/8)%2?'#50594b':'#555e50','unownedMeadow');
   strip(a,b,x0,L.maxX,x1,L.maxX,.036,.036,grass);
   strip(a,b,x(x0,4),x0,x(x1,4),x1,waterY,.036,'#d2c29a');
   strip(a,b,x(x0,10),x(x0,4),x(x1,10),x(x1,4),waterY,waterY,'#80bdbd');
   strip(a,b,x(x0,22),x(x0,10),x(x1,22),x(x1,10),waterY,waterY,'#5ba7b7');
   strip(a,b,L.minX,x(x0,22),L.minX,x(x1,22),waterY,waterY,'#438fa8');
   // Outer visible land edge remains a thin earth bank, not a floating grass sheet.
   quad([L.maxX,-.85,a],[L.maxX,-.85,b],[L.maxX,.036,b],[L.maxX,.036,a],palette.ground);
  }
  const end=shore(L.maxZ);
  quad([end,-.85,L.maxZ],[L.maxX,-.85,L.maxZ],[L.maxX,.036,L.maxZ],[end,.036,L.maxZ],palette.ground);
  // Subtle short water glints, baked once with the terrain. Keep the future
  // docking edge clear and avoid adding animation work to the frame loop.
  for(let z=A.startZ+18;z<L.maxZ-4;z+=12){
   for(let x=L.minX+9+(Math.floor(z/12)%2)*6;x<shore(z+1)-26;x+=20){
    const len=3+((Math.abs(Math.floor(x*3+z))%5)*.6),y=waterY+.008;
    quad([x,y,z],[x+.45,y,z+.22],[x+len,y,z+.36],[x+len-.55,y,z+.13],'#66a8b9');
   }
  }
 }
 return {arrivalGround};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkWaterfrontModels;
