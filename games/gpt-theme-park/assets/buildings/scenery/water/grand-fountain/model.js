'use strict';
const ParkGrandFountainModel=(()=>{
 function build(geo,x,z,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
  const {leaf,dark,stone,ball,planter}=tools;

    // Open stone basin, recessed blue water, stepped central column and two bowls.
    cylinder(x,.04,z,1.84,1.84,.14,'#ad9f88',24);cylinder(x,.18,z,1.73,1.70,.18,stone,24);
    disk(x,z,1.52,1.52,'#60b4d3',.365);disk(x,z,1.26,1.26,'#75c7df',.369);
    for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12,pt=(r,y,t)=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];quad(pt(1.70,.36,a),pt(1.70,.36,b),pt(1.70,.54,b),pt(1.70,.54,a),'#c2b69e');quad(pt(1.70,.54,a),pt(1.70,.54,b),pt(1.51,.54,b),pt(1.51,.54,a),'#f0dfbe');quad(pt(1.51,.54,a),pt(1.51,.54,b),pt(1.51,.36,b),pt(1.51,.36,a),'#b6aa92')}
    cylinder(x,.36,z,.45,.37,.24,'#c5b49b',16);cylinder(x,.60,z,.25,.19,.64,stone,12);
    cylinder(x,1.24,z,.36,.84,.24,'#bba98f',20);cylinder(x,1.48,z,.86,.86,.095,'#e9d7b8',20);disk(x,z,.72,.72,'#8dd4e8',1.58);
    cylinder(x,1.58,z,.20,.12,.49,stone,12);cylinder(x,2.07,z,.15,.42,.14,'#c1ad92',16);cylinder(x,2.21,z,.44,.44,.075,'#e9d7b8',16);disk(x,z,.34,.34,'#87d5e9',2.29);ball(x,2.47,z,.11,.17,.11,'#d9f3ef');
    for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);rod([x+dx*.28,2.31,z+dz*.28],[x+dx*.58,1.64,z+dz*.58],.018,'#b9e8ed',4);rod([x+dx*.76,1.58,z+dz*.76],[x+dx*1.11,1.42,z+dz*1.11],.025,'#c0f0f5',5);rod([x+dx*1.11,1.42,z+dz*1.11],[x+dx*1.28,.38,z+dz*1.28],.021,'#a7e2ed',5)}
    
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkGrandFountainModel;
