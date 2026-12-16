'use strict';
const ParkStoneFountainModel=(()=>{
 function build(geo,x,z,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
  const {leaf,dark,stone,ball,planter}=tools;
cylinder(x,.045,z,.88,.84,.25,stone,20);cylinder(x,.295,z,.74,.74,.025,'#63b6d3',20);cylinder(x,.31,z,.18,.12,.62,stone,10);cylinder(x,.91,z,.43,.25,.12,stone,14);cylinder(x,1.03,z,.32,.32,.025,'#8ed4e6',14);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a);rod([x,1.27,z],[x+dx*.24,1.12,z+dz*.24],.024,'#b7e9ef',4);rod([x+dx*.24,1.12,z+dz*.24],[x+dx*.42,.34,z+dz*.42],.021,'#9bdce9',4)}ball(x,1.26,z,.075,.1,.075,'#bbe9eb');
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkStoneFountainModel;
