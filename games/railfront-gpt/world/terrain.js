'use strict';
(function(R){
 const C=R.config,Q=R.route,smooth=t=>{t=R.clamp(t,0,1);return t*t*(3-2*t);};
 // A broad valley-side landscape: the route follows its low-frequency elevation.
 // Hills blend into the open countryside rather than forming a narrow raised ramp.
 function baseHeight(x,z){
  const q=-z,w=x-Q.xAt(q),hill=10*Math.sin(w/120)+6*(1-Math.cos(w/160))+4*Math.sin(w/48)*Math.cos(q/180)+3*(1-Math.cos(w/70))*Math.sin(q/125);
  const outer=5*Math.sin(x/145+z/210)+3*Math.cos(z/97-x/160);
  return Q.bedAt(q)+hill*(1-smooth((Math.abs(w)-100)/230))+outer*smooth((Math.abs(w)-100)/230);
 }
 function offset(x,z){const q=-z;return (x-Q.xAt(q))/Math.hypot(1,Q.dxAt(q));}
 function height(x,z){
  const q=-z,d=Math.abs(offset(x,z)),bed=Q.bedAt(q);
  return bed+(baseHeight(x,z)-bed)*smooth((d-3.7)/29);
 }
 function verge(x,z){return 1-smooth((Math.abs(offset(x,z))-3.2)/2.5);}
 function hash(x,z,n=0){let v=Math.imul(x,73856093)^Math.imul(z,19349663)^Math.imul(n+C.seed,83492791);v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;}
 function cell(v){return Math.floor(v/C.chunk+.5);}
 function bounds(x,z){const h=C.chunk/2;return {x0:Math.max(-C.worldSize/2,x*C.chunk-h),x1:Math.min(C.worldSize/2,x*C.chunk+h),z0:Math.max(-C.worldSize/2,z*C.chunk-h),z1:Math.min(C.worldSize/2,z*C.chunk+h)};}
 function samples(a,b){const out=[a];for(let v=a+C.terrainStep;v<b;v+=C.terrainStep)out.push(v);out.push(b);return out;}
 // Sorted, clamped route-aligned breakpoints preserve shared chunk edges.
 // Retain duplicate boundary positions so every row has the same topology.
 function row(b,z,adaptive=true){
  const xs=samples(b.x0,b.x1);
  if(adaptive){const q=-z,center=Q.xAt(q),scale=Math.hypot(1,Q.dxAt(q));for(const d of [-20,-8,-5.7,-3.7,3.7,5.7,8,20])xs.push(R.clamp(center+d*scale,b.x0,b.x1));xs.sort((a,b)=>a-b);}
  return xs;
 }
 function nearRoute(b,pad=24){
  const mid=(b.z0+b.z1)*.5,center=Q.xAt(-mid),range=pad+Math.abs(b.z1-b.z0)*.5*Q.profile.curveAmplitude/Q.profile.curveScale;
  return center+range>=b.x0&&center-range<=b.x1;
 }
 function grid(b){const zs=samples(b.z0,b.z1),adaptive=nearRoute(b);return {zs,rows:zs.map(z=>row(b,z,adaptive))};}
 // Interpolate the actual row-warped triangles, including the graded shoulders.
 function surface(x,z){
  const b=bounds(cell(x),cell(z)),zs=samples(b.z0,b.z1),adaptive=nearRoute(b);
  let j=1;while(j<zs.length-1&&zs[j]<z)j++;
  const z0=zs[j-1],z1=zs[j];if(z1===z0)return height(x,z);
  const t=R.clamp((z-z0)/(z1-z0),0,1),a=row(b,z0,adaptive),c=row(b,z1,adaptive),lerp=(u,v)=>u+(v-u)*t;
  let i=1;while(i<a.length-1&&lerp(a[i],c[i])<x)i++;
  const left=lerp(a[i-1],c[i-1]),right=lerp(a[i],c[i]),diag=lerp(a[i-1],c[i]);
  const ya=height(a[i-1],z0),yb=height(a[i],z0),yc=height(c[i-1],z1),yd=height(c[i],z1);
  const yDiag=lerp(ya,yd);
  if(x<=diag){const w=diag-left;return w>1e-8?lerp(ya,yc)+(yDiag-lerp(ya,yc))*R.clamp((x-left)/w,0,1):yDiag;}
  const w=right-diag;return w>1e-8?yDiag+(lerp(yb,yd)-yDiag)*R.clamp((x-diag)/w,0,1):yDiag;
 }
 function trees(x,z){const b=bounds(x,z),out=[];for(let i=0;i<9;i++){const px=x*C.chunk-C.chunk/2+hash(x,z,i*4)*C.chunk,pz=z*C.chunk-C.chunk/2+hash(x,z,i*4+1)*C.chunk;if(px<b.x0||px>=b.x1||pz<b.z0||pz>=b.z1||Math.abs(offset(px,pz))<13)continue;out.push({id:x+':'+z+':'+i,x:px,z:pz,y:surface(px,pz),h:5+hash(x,z,i*4+2)*5,tone:hash(x,z,i*4+3)});}return out;}
 R.terrain={baseHeight,height,offset,verge,hash,cell,bounds,samples,row,nearRoute,grid,surface,trees};
})(globalThis.Rail);
