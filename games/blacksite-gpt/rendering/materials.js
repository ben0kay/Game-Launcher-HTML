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
// Bake independent periodic albedo/roughness and tangent-normal/metalness/cavity tiles.
// Gutters repeat the opposite edge, so bilinear and early mip levels do not bleed.
const M=B.materialContent,ATLAS_SIZE=M.tile*M.columns;
const clamp=x=>Math.max(0,Math.min(1,x)),byte=x=>Math.round(clamp(x)*255),fract=x=>x-Math.floor(x);
function surface(m,u,v){
 const seed=71+m.id*97;
 const macro=noise(u*4,v*4,4,seed),mid=noise(u*16,v*16,16,seed+3),fine=noise(u*64,v*64,64,seed+8);
 // Axis-specific wrap keeps elongated grain and streak patterns seamless.
 const directional=(nx,ny,offset)=>{const x=u*nx,y=v*ny,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,s=fx*fx*(3-2*fx),t=fy*fy*(3-2*fy),q=(a,b)=>hash((a%nx+nx)%nx,(b%ny+ny)%ny,seed+offset);return (q(ix,iy)*(1-s)+q(ix+1,iy)*s)*(1-t)+(q(ix,iy+1)*(1-s)+q(ix+1,iy+1)*s)*t;};
 let a=.76+.22*macro+.16*mid+.13*fine,h=.48+.2*mid+.18*fine,r=m.roughness,metal=m.metalness,cavity=.88+.12*mid;
 let red=1,green=1,blue=1;
 if(m.name==='concrete'||m.name==='floor'){
  const pores=Math.max(0,(.38-fine)*3),patch=Math.max(0,(macro-.54)*2.1);
  const leak=directional(32,4,9)*(.45+.55*macro);
  const seam=m.name==='floor'?Math.max(0,1-Math.min(fract(u*2),1-fract(u*2))/.018):0;
  a=.77+.27*macro+.16*mid-.27*pores-.24*patch-.12*leak-.25*seam;h=.5+.16*mid-.24*pores-.16*seam+.08*fine;
  r+=.14*patch-.21*(1-mid)*(m.name==='floor'?1:0);cavity=1-.31*pores-.18*seam;red+=.07*patch;blue-=.09*patch;
 }else if(m.name==='wood'){
  const grain=directional(64,4,4),plank=fract(u*4),seam=Math.max(0,1-Math.min(plank,1-plank)/.035);
  a=.62+.35*grain+.18*macro-.32*seam;h=.45+.24*grain-.26*seam+.06*fine;cavity=1-.4*seam;r+=.12*(1-grain);red+=.08*macro;blue-=.1*macro;
 }else if(m.name==='steel'||m.name==='paint'||m.name==='rust'||m.name==='gunmetal'||m.name==='stripe'){
  const brush=directional(64,4,13),chip=Math.max(0,(mid* .65+fine*.35-.65)*3.2);
  const oxidation=m.name==='rust'?Math.max(.2,macro):m.name==='gunmetal'?chip*.16:chip*.6;
  const wear=m.name==='gunmetal'?Math.max(0,(brush-.65)*2.5):chip*.45;
  a=.73+.24*macro+.15*brush+.32*wear-.28*oxidation;h=.5+.08*brush-.13*oxidation+.08*fine;
  r+=.28*oxidation-.24*wear;metal=clamp(metal*(1-oxidation)+wear*.18);cavity=1-.24*oxidation;
  red+=.20*oxidation;green-=.14*oxidation;blue-=.25*oxidation;
 }else if(m.name==='polymer'||m.name==='grip'||m.name==='cloth'){
  const weave=(Math.cos(u*2*Math.PI*32)*Math.cos(v*2*Math.PI*32))*.5+.5;
  a=.76+.15*macro+.18*weave+.10*fine;h=.48+.19*weave+.09*fine;r+=.10*(1-weave);cavity=.84+.16*weave;
 }else if(m.name==='light'||m.name==='label'){a=.94+.06*mid;h=.5;cavity=1;}
 return [clamp(a*red),clamp(a*green),clamp(a*blue),Math.max(.18,clamp(r)),h,clamp(metal),clamp(cavity)];
}
let cached;
function atlases(){
 if(cached)return cached;
 const albedo=new Uint8Array(ATLAS_SIZE*ATLAS_SIZE*4),normal=new Uint8Array(albedo.length),tile=M.tile,g=M.gutter,n=tile-2*g;
 for(const m of M.list){const values=new Float32Array(n*n*7);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)values.set(surface(m,x/n,y/n),(y*n+x)*7);
  const ox=(m.id%M.columns)*tile,oy=Math.floor(m.id/M.columns)*tile,wrap=x=>(x+n)%n;
  for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){const u=wrap(x-g),v=wrap(y-g),j=(v*n+u)*7,i=((oy+y)*ATLAS_SIZE+ox+x)*4;
   const dx=(values[(v*n+wrap(u+1))*7+4]-values[(v*n+wrap(u-1))*7+4])*m.normal*2.5,dy=(values[(wrap(v+1)*n+u)*7+4]-values[(wrap(v-1)*n+u)*7+4])*m.normal*2.5;
   const len=Math.hypot(dx,dy,1);albedo[i]=byte(values[j]);albedo[i+1]=byte(values[j+1]);albedo[i+2]=byte(values[j+2]);albedo[i+3]=byte(values[j+3]);
   normal[i]=byte(.5-dx/len*.5);normal[i+1]=byte(.5-dy/len*.5);normal[i+2]=byte(values[j+5]);normal[i+3]=byte(values[j+6]);
  }
 }
 return cached={albedo,normal,size:ATLAS_SIZE};
}
B.materials={SIZE,detail,contact,atlases,surface};
})(Blacksite);
