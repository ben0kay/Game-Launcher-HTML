'use strict';
(function(F){
const C=F.config,n=C.size/C.chunk;
function key(x,z){return x+':'+z;}
function valid(x,z){return Number.isInteger(x)&&Number.isInteger(z)&&x>=-n/2&&x<n/2&&z>=-n/2&&z<n/2;}
function at(x,z){return {x:Math.floor(x/C.chunk),z:Math.floor(z/C.chunk)};}
function distance(x,z,p){return Math.hypot((x+.5)*C.chunk-p.x,(z+.5)*C.chunk-p.z);}
function windowAt(p,r=C.streamRadius){
 const a=at(p.x,p.z),out=[];
 for(let z=a.z-r;z<=a.z+r;z++)for(let x=a.x-r;x<=a.x+r;x++)if(valid(x,z))out.push({x,z,key:key(x,z),d:distance(x,z,p)});
 return out.sort((a,b)=>a.d-b.d||a.z-b.z||a.x-b.x);
}
F.grid={key,valid,at,distance,windowAt,total:n*n};
})(globalThis.Frost);
