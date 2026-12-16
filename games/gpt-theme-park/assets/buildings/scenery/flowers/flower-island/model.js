'use strict';
const ParkFlowerIslandModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z,tools){
  const {cylinder,disk}=geo;
  const {leaf,stone,ball}=tools;

    cylinder(x,.04,z,1.82,1.72,.24,stone,20);disk(x,z,1.60,1.60,'#709759',.285);
    for(let i=0;i<18;i++){const a=i*Math.PI*2/18,dx=Math.cos(a),dz=Math.sin(a),X=x+dx*1.12,Z=z+dz*1.12;vegetation.stemmedBloom(geo,X,Z,[.29,.61,.025,leaf,4],[.65,.17,.11,.17,['#e7859e','#f1c65a','#b58cce'][i%3],10,6])}
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(x+Math.cos(a)*.46,.57,z+Math.sin(a)*.46,.36,.31,.36,'#6bb06c')}ball(x,.83,z,.37,.35,.37,'#87c881');
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkFlowerIslandModel;
