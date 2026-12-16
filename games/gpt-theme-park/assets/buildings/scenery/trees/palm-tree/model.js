'use strict';
const ParkPalmTreeModel=(()=>{
 function build(geo,x,z){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
  const ball=(X,Y,Z,rx,ry,rz,col)=>ellipsoid(X,Y,Z,rx,ry,rz,col,10,6);
  smoothRod([x,.04,z],[x+.18,2.8,z-.13],.12,'#b49064',8);for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),cx=x+.18,cz=z-.13;tri([cx,2.85,cz],[cx+dx*.82-dz*.22,2.58,cz+dz*.82+dx*.22],[cx+dx*1.00,2.18,cz+dz*1.00],'#418c65');tri([cx,2.85,cz],[cx+dx*1.00,2.18,cz+dz*1.00],[cx+dx*.82+dz*.22,2.58,cz+dz*.82-dx*.22],'#75b879')}ball(x+.18,2.84,z-.13,.22,.18,.22,'#558e53');
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkPalmTreeModel;
