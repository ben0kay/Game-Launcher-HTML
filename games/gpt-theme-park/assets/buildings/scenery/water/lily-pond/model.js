'use strict';
const ParkLilyPondModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
  const {leaf,dark,stone,ball,planter}=tools;

    box(x,.04,z,5.78,.16,3.74,'#a9977e');box(x,.20,z,5.58,.06,3.54,'#63b4cb');
    for(const side of [-1,1]){box(x+side*2.78,.20,z,.23,.22,3.72,stone);box(x,.20,z+side*1.73,5.58,.22,.23,stone)}
    for(const [dx,dz,r] of [[-1.8,-.85,.34],[-.95,.8,.45],[.1,-.55,.37],[1.45,.72,.42],[2.0,-.65,.31]]){disk(x+dx,z+dz,r,r*.82,'#4d9c69',.273);if(r>.35){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(x+dx+Math.cos(a)*.09,.32,z+dz+Math.sin(a)*.09,.10,.06,.10,'#efafc5')}ball(x+dx,.35,z+dz,.055,.05,.055,'#f6d46f')}}
    for(const side of [-1,1])for(let i=0;i<4;i++){const X=x+side*(2.14+i*.12),Z=z-1.26+(i%2)*.22;vegetation.stemmedBloom(geo,X,Z,[.26,.62+i*.06,.023,leaf,4],[.64+i*.06,.04,.11,.04,'#9d8458',10,6])}
    
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkLilyPondModel;
