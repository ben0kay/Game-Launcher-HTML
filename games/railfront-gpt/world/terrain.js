'use strict';
(function(R){
 const C=R.config, smooth=t=>{t=R.clamp(t,0,1);return t*t*(3-2*t);};
 function height(x,z){
  const rolling=.85+.46*Math.sin(x*.009+z*.003)+.35*Math.cos(z*.013-x*.004)+.22*Math.sin(x*.028+z*.014);
  return rolling*smooth((Math.abs(x)-5)/27);
 }
 function hash(x,z,n=0){let v=Math.imul(x,73856093)^Math.imul(z,19349663)^Math.imul(n+C.seed,83492791);v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;}
 function cell(v){return Math.floor(v/C.chunk+.5);}
 function bounds(x,z){const h=C.chunk/2;return {x0:Math.max(-C.worldSize/2,x*C.chunk-h),x1:Math.min(C.worldSize/2,x*C.chunk+h),z0:Math.max(-C.worldSize/2,z*C.chunk-h),z1:Math.min(C.worldSize/2,z*C.chunk+h)};}
 function trees(x,z){const b=bounds(x,z),out=[];for(let i=0;i<9;i++){const px=x*C.chunk-C.chunk/2+hash(x,z,i*4)*C.chunk,pz=z*C.chunk-C.chunk/2+hash(x,z,i*4+1)*C.chunk;if(px<b.x0||px>=b.x1||pz<b.z0||pz>=b.z1||Math.abs(px)<13)continue;out.push({id:x+':'+z+':'+i,x:px,z:pz,y:height(px,pz),h:5+hash(x,z,i*4+2)*5,tone:hash(x,z,i*4+3)});}return out;}
 R.terrain={height,hash,cell,bounds,trees};
})(globalThis.Rail);
