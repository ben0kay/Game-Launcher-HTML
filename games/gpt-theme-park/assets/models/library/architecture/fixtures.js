'use strict';
const ParkModelFixtures=(()=>{
 function pergolaSlats(geo,x,z,{start,step,count,y,width,height,depth,color}){for(let i=0;i<count;i++)geo.box(x+(start+i*step),y,z,width,height,depth,color)}
 function ventUnit(geo,x,z,front,{body,cap,slat,count}){geo.box(x,body[0],z,...body.slice(1));if(cap)geo.box(x,cap[0],z,...cap.slice(1));const [y,pitch,w,h,d,c]=slat;for(let i=0;i<count;i++)geo.box(x,y+i*pitch,front,w,h,d,c)}
 // Explicit top-grille anchors preserve existing arithmetic and vertex order.
 function roofVentUnit(geo,x,z,{body,slat,slatXs}){geo.box(x,body[0],z,...body.slice(1));for(const sx of slatXs)geo.box(sx,slat[0],z,...slat.slice(1))}
 // Fixed 1.10 x 1.80 world-unit module; +Z is the lower edge.
 // Pure geometry: the caller owns placement, rotation and electricity rules.
 function solarPanel(geo,x,y,z,{frame=geo.surface('#879ba9','paintedMetal'),cells=geo.surface('#183b63','glass'),mount=geo.surface('#43535c','paintedMetal')}={}){
  const w=1.10,d=1.80,low=.14,rise=.30,t=.06;
  const pt=(u,v,lift=0)=>[x+u,y+low+rise*(.5-v/d)+lift,z+v];
  const a=pt(-w/2,-d/2),b=pt(w/2,-d/2),e=pt(-w/2,d/2),f=pt(w/2,d/2);
  const A=pt(-w/2,-d/2,t),B=pt(w/2,-d/2,t),E=pt(-w/2,d/2,t),F=pt(w/2,d/2,t);
  for(const v of [-.65,.65])geo.box(x,y,z+v,.82,low+rise*(.5-v/d),.09,mount);
  geo.quad(A,E,F,B,frame);geo.quad(e,a,A,E,frame);geo.quad(b,f,F,B,frame);
  geo.quad(a,b,B,A,frame);geo.quad(f,e,E,F,frame);geo.quad(a,e,f,b,frame);
  const border=.045,gap=.022,cw=(w-2*border-gap)/2,cd=(d-2*border-2*gap)/3;
  for(let row=0;row<3;row++)for(let col=0;col<2;col++){
   const u=-w/2+border+col*(cw+gap),v=-d/2+border+row*(cd+gap),h=t+.003;
   geo.quad(pt(u,v,h),pt(u,v+cd,h),pt(u+cw,v+cd,h),pt(u+cw,v,h),cells);
  }
 }
 function serviceCounter(geo,x,y,z,width,trim,top){geo.box(x,y,z,width,.13,.42,trim);geo.box(x,y+.13,z+.02,width-.12,.045,.35,top)}
 function kioskLamp(geo,x,y,z,frame,light){geo.box(x,y,z,1.02,.15,.19,frame);geo.box(x,y+.02,z+.105,.90,.10,.035,light)}
 return {pergolaSlats,ventUnit,roofVentUnit,solarPanel,serviceCounter,kioskLamp};
})();
if(typeof module!=='undefined')module.exports=ParkModelFixtures;
