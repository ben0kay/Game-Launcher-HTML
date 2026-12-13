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
 function samples(a,b,track=false){
  const out=[a];for(let v=a+C.terrainStep;v<b;v+=C.terrainStep)out.push(v);
  if(track)for(const v of [-5,-3.1,3.1,5])if(v>a&&v<b)out.push(v);
  out.push(b);return [...new Set(out)].sort((x,y)=>x-y);
 }
 // Interpolate the exact triangles rendered by the terrain builder.
 function surface(x,z){
  const b=bounds(cell(x),cell(z)),xs=samples(b.x0,b.x1,true),zs=samples(b.z0,b.z1);
  const pair=(a,v)=>{let i=1;while(i<a.length-1&&a[i]<v)i++;return [a[i-1],a[i]];};
  const [x0,x1]=pair(xs,x),[z0,z1]=pair(zs,z);
  if(x1===x0||z1===z0)return height(x,z);
  const u=(x-x0)/(x1-x0),v=(z-z0)/(z1-z0),a=height(x0,z0),c=height(x1,z1);
  return v>=u?a*(1-v)+height(x0,z1)*(v-u)+c*u:a*(1-u)+c*v+height(x1,z0)*(u-v);
 }
 function trees(x,z){const b=bounds(x,z),out=[];for(let i=0;i<9;i++){const px=x*C.chunk-C.chunk/2+hash(x,z,i*4)*C.chunk,pz=z*C.chunk-C.chunk/2+hash(x,z,i*4+1)*C.chunk;if(px<b.x0||px>=b.x1||pz<b.z0||pz>=b.z1||Math.abs(px)<13)continue;out.push({id:x+':'+z+':'+i,x:px,z:pz,y:surface(px,pz),h:5+hash(x,z,i*4+2)*5,tone:hash(x,z,i*4+3)});}return out;}
 R.terrain={height,hash,cell,bounds,samples,surface,trees};
})(globalThis.Rail);
