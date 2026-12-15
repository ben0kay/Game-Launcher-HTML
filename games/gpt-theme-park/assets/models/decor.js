'use strict';
const ParkDecorModels=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 function create(geo,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function lamp(x,z){cylinder(x,.03,z,.19,.14,.15,palette.dark,8);rod([x,.15,z],[x,1.7,z],.055,surface(palette.dark,'paintedMetal'));sphere(x,1.72,z,.16,.19,.16,surface(palette.cream,'emissive'),8,5)}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'bin':cylinder(x,.04,z,.28,.31,.68,'#3d817c',10);cylinder(x,.72,z,.34,.31,.08,dark,10);cylinder(x,.80,z,.21,.21,.015,'#152d38',10);for(let i=0;i<8;i++){const a=i*Math.PI/4;rod([x+.29*Math.cos(a),.15,z+.29*Math.sin(a)],[x+.31*Math.cos(a),.65,z+.31*Math.sin(a)],.018,'#a0c5ab',4)}break;
   case 'lantern':case 'tall_lamp':{const tall=id==='tall_lamp',H=tall?4.86:2.3525; // Extend poles; retain the original base and lamp-head dimensions.
    cylinder(x,.04,z,.24,.16,.20,dark,8);rod([x,.23,z],[x,H,z],.055,dark,8);if(tall){rod([x-.58,H,z],[x+.58,H,z],.055,dark);for(const dx of [-.52,.52]){box(x+dx,H-.08,z,.42,.20,.34,dark);box(x+dx,H-.12,z,.33,.05,.26,surface('#ffe4a6','emissive'))}}else{cylinder(x,H-.18,z,.22,.20,.33,surface('#f5d6a0','emissive'),8);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod([x+.20*Math.cos(a),H-.17,z+.20*Math.sin(a)],[x+.20*Math.cos(a),H+.16,z+.20*Math.sin(a)],.025,dark,4)}cylinder(x,H+.15,z,.29,.035,.26,dark,8)}break}
   case 'fountain':cylinder(x,.045,z,.88,.84,.25,stone,20);cylinder(x,.295,z,.74,.74,.025,'#63b6d3',20);cylinder(x,.31,z,.18,.12,.62,stone,10);cylinder(x,.91,z,.43,.25,.12,stone,14);cylinder(x,1.03,z,.32,.32,.025,'#8ed4e6',14);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a);rod([x,1.27,z],[x+dx*.24,1.12,z+dz*.24],.024,'#b7e9ef',4);rod([x+dx*.24,1.12,z+dz*.24],[x+dx*.42,.34,z+dz*.42],.021,'#9bdce9',4)}ball(x,1.26,z,.075,.1,.075,'#bbe9eb');break;
   case 'grand_fountain':{
    // Open stone basin, recessed blue water, stepped central column and two bowls.
    cylinder(x,.04,z,1.84,1.84,.14,'#ad9f88',24);cylinder(x,.18,z,1.73,1.70,.18,stone,24);
    disk(x,z,1.52,1.52,'#60b4d3',.365);disk(x,z,1.26,1.26,'#75c7df',.369);
    for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12,pt=(r,y,t)=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];quad(pt(1.70,.36,a),pt(1.70,.36,b),pt(1.70,.54,b),pt(1.70,.54,a),'#c2b69e');quad(pt(1.70,.54,a),pt(1.70,.54,b),pt(1.51,.54,b),pt(1.51,.54,a),'#f0dfbe');quad(pt(1.51,.54,a),pt(1.51,.54,b),pt(1.51,.36,b),pt(1.51,.36,a),'#b6aa92')}
    cylinder(x,.36,z,.45,.37,.24,'#c5b49b',16);cylinder(x,.60,z,.25,.19,.64,stone,12);
    cylinder(x,1.24,z,.36,.84,.24,'#bba98f',20);cylinder(x,1.48,z,.86,.86,.095,'#e9d7b8',20);disk(x,z,.72,.72,'#8dd4e8',1.58);
    cylinder(x,1.58,z,.20,.12,.49,stone,12);cylinder(x,2.07,z,.15,.42,.14,'#c1ad92',16);cylinder(x,2.21,z,.44,.44,.075,'#e9d7b8',16);disk(x,z,.34,.34,'#87d5e9',2.29);ball(x,2.47,z,.11,.17,.11,'#d9f3ef');
    for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);rod([x+dx*.28,2.31,z+dz*.28],[x+dx*.58,1.64,z+dz*.58],.018,'#b9e8ed',4);rod([x+dx*.76,1.58,z+dz*.76],[x+dx*1.11,1.42,z+dz*1.11],.025,'#c0f0f5',5);rod([x+dx*1.11,1.42,z+dz*1.11],[x+dx*1.28,.38,z+dz*1.28],.021,'#a7e2ed',5)}
    break}
   case 'lily_pond':{
    box(x,.04,z,5.78,.16,3.74,'#a9977e');box(x,.20,z,5.58,.06,3.54,'#63b4cb');
    for(const side of [-1,1]){box(x+side*2.78,.20,z,.23,.22,3.72,stone);box(x,.20,z+side*1.73,5.58,.22,.23,stone)}
    for(const [dx,dz,r] of [[-1.8,-.85,.34],[-.95,.8,.45],[.1,-.55,.37],[1.45,.72,.42],[2.0,-.65,.31]]){disk(x+dx,z+dz,r,r*.82,'#4d9c69',.273);if(r>.35){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(x+dx+Math.cos(a)*.09,.32,z+dz+Math.sin(a)*.09,.10,.06,.10,'#efafc5')}ball(x+dx,.35,z+dz,.055,.05,.055,'#f6d46f')}}
    for(const side of [-1,1])for(let i=0;i<4;i++){const X=x+side*(2.14+i*.12),Z=z-1.26+(i%2)*.22;vegetation.stemmedBloom(geo,X,Z,[.26,.62+i*.06,.023,leaf,4],[.64+i*.06,.04,.11,.04,'#9d8458',10,6])}
    break}
   case 'statue':{box(x,.04,z,1.18,.18,1.18,stone);box(x,.22,z,.82,.82,.82,'#b7c7c5');box(x,1.04,z,.98,.13,.98,stone);const pts=Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.25:.61;return [x+Math.cos(a)*r,1.72+Math.sin(a)*r]});for(let i=0;i<10;i++){const a=pts[i],b=pts[(i+1)%10];tri([x,1.72,z+.12],[a[0],a[1],z+.12],[b[0],b[1],z+.12],'#e5b752');tri([x,1.72,z-.12],[b[0],b[1],z-.12],[a[0],a[1],z-.12],'#c6933c');quad([a[0],a[1],z-.12],[b[0],b[1],z-.12],[b[0],b[1],z+.12],[a[0],a[1],z+.12],'#bd8b40')}break}
   }
  }
  return {lamp,variants:Object.fromEntries(["bin","lantern","tall_lamp","fountain","grand_fountain","lily_pond","statue"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkDecorModels;
