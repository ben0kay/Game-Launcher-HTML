'use strict';
(function(B){
const SIZE=128;
function hash(x,y,seed){let h=Math.imul(x+seed,374761393)+Math.imul(y+seed,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function noise(x,y,period,seed){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),wrap=n=>(n%period+period)%period;const q=(i,j)=>hash(wrap(i),wrap(j),seed);return (q(a,b)*(1-s)+q(a+1,b)*s)*(1-t)+(q(a,b+1)*(1-s)+q(a+1,b+1)*s)*t;}
function detail(){const data=new Uint8Array(SIZE*SIZE*4);for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const u=x/SIZE,v=y/SIZE,i=(y*SIZE+x)*4;
 const n=noise(u*8,v*8,8,3),b=noise(u*32,v*32,32,13),f=hash(x,y,31);
 data[i]=Math.round(255*(n*.43+b*.37+f*.20));data[i+1]=Math.round(255*noise(u*4,v*4,4,19));data[i+2]=Math.round(255*(noise(u*32,v*4,32,41)*.55+f*.45));data[i+3]=255;
 }return data;}
function contact(){const data=new Uint8Array(SIZE*SIZE*4),b=B.room.bounds;for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const px=b.minX+(x+.5)/SIZE*(b.maxX-b.minX),pz=b.minZ+(y+.5)/SIZE*(b.maxZ-b.minZ);let ao=.58+.42*Math.min(1,Math.min(px-b.minX,b.maxX-px,pz-b.minZ,b.maxZ-pz)*1.8);
 for(const o of B.room.colliders){const dx=Math.max(0,Math.abs(px-o.x)-o.w/2),dz=Math.max(0,Math.abs(pz-o.z)-o.d/2),d2=dx*dx+dz*dz;if(d2<.8)ao=Math.min(ao,.48+.52*Math.min(1,d2/.8));}
 const i=(y*SIZE+x)*4;data[i]=data[i+1]=data[i+2]=Math.round(255*ao);data[i+3]=255;
 }return data;}
B.materials={SIZE,detail,contact};
})(Blacksite);
