'use strict';
const ParkBirchTreeModel=(()=>{
 function build(geo,x,z){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
  const ball=(X,Y,Z,rx,ry,rz,col)=>ellipsoid(X,Y,Z,rx,ry,rz,col,10,6);
  taperedCylinder(x,.04,z,.12,.085,2.65,'#e6dec2',8);for(let i=0;i<6;i++)box(x+(i%2?.08:-.08),.35+i*.36,z+.075,.11,.07,.025,'#605e55');for(const [dx,dz,y] of [[-.35,0,2.5],[.38,.12,2.65],[0,-.22,2.95]]){smoothRod([x,1.4,z],[x+dx,y-.45,z+dz],.055,'#e5dcc2',6);ball(x+dx,y,z+dz,.48,.69,.48,'#a8cc69')}
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkBirchTreeModel;
