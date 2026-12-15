'use strict';
const ParkModelFixtures=(()=>{
 function pergolaSlats(geo,x,z,{start,step,count,y,width,height,depth,color}){for(let i=0;i<count;i++)geo.box(x+(start+i*step),y,z,width,height,depth,color)}
 function ventUnit(geo,x,z,front,{body,slat,count}){geo.box(x,body[0],z,...body.slice(1));const [y,pitch,w,h,d,c]=slat;for(let i=0;i<count;i++)geo.box(x,y+i*pitch,front,w,h,d,c)}
 function serviceCounter(geo,x,y,z,width,trim,top){geo.box(x,y,z,width,.13,.42,trim);geo.box(x,y+.13,z+.02,width-.12,.045,.35,top)}
 function kioskLamp(geo,x,y,z,frame,light){geo.box(x,y,z,1.02,.15,.19,frame);geo.box(x,y+.02,z+.105,.90,.10,.035,light)}
 return {pergolaSlats,ventUnit,serviceCounter,kioskLamp};
})();
if(typeof module!=='undefined')module.exports=ParkModelFixtures;
