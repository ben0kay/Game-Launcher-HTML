'use strict';
(function(B){
// Parametric segment vs AABB, shared by gameplay ray and cover checks.
function box(x,y,z,dx,dy,dz,minX,minY,minZ,maxX,maxY,maxZ,limit){
 let lo=0,hi=limit;
 if(Math.abs(dx)<1e-9){if(x<minX||x>maxX)return Infinity;}else{const a=(minX-x)/dx,b=(maxX-x)/dx;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return Infinity;}
 if(Math.abs(dy)<1e-9){if(y<minY||y>maxY)return Infinity;}else{const a=(minY-y)/dy,b=(maxY-y)/dy;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return Infinity;}
 if(Math.abs(dz)<1e-9){if(z<minZ||z>maxZ)return Infinity;}else{const a=(minZ-z)/dz,b=(maxZ-z)/dz;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return Infinity;}
 return lo;
}
function cover(x,y,z,dx,dy,dz,limit){let nearest=Infinity;for(const o of B.room.colliders){const t=box(x,y,z,dx,dy,dz,o.x-o.w/2,o.y-o.h/2,o.z-o.d/2,o.x+o.w/2,o.y+o.h/2,o.z+o.d/2,limit);if(t<nearest)nearest=t;}return nearest;}
function visible(x,y,z,tx,ty,tz){return cover(x,y,z,tx-x,ty-y,tz-z,1)===Infinity;}
B.rays={box,cover,visible};
})(Blacksite);
