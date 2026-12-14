'use strict';
// Seeded decorative groves and depth-tested miniature conifers. Never modify world data.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"),require("../core/random.js"));else root.StarfallVegetation=factory(root.StarfallConfig,root.StarfallRandom);})(globalThis,function vegetationFactory(C,R){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function generate(world){
  const {width:W,height:H,elevation:e,water,moisture:m}=world,v=C.vegetation,step=v.spacing,rng=R.random(world.seed+"/visual-pines-v1"),key=world.seed+"/groves-v1",trees=[];
  for(let y=step/2;y<H-1;y+=step)for(let x=step/2;x<W-1;x+=step){
   const px=clamp(x+(rng()-.5)*step*.78,1,W-1.01),py=clamp(y+(rng()-.5)*step*.78,1,H-1.01),i=Math.floor(py)*W+Math.floor(px),h=e[i],chance=rng(),size=rng(),angle=rng()*Math.PI*2,tint=.83+rng()*.34;
   if(water[i]||h<v.minElevation||h>v.maxElevation||water[i-1]||water[i+1]||water[i-W]||water[i+W])continue;
   const slope=Math.hypot(e[i+1]-e[i-1],e[i+W]-e[i-W])*C.relief.heightScale/2;
   if(slope>v.maxSlope)continue;
   const grove=R.noise(key,px/14,py/14),density=clamp((m[i]-.30)*1.55+(grove-.48)*1.6,0,.92);
   if(chance>=density)continue;
   trees.push({x:px,y:py,cell:i,height:v.heightMin+size*(v.heightMax-v.heightMin),angle,tint});
  }
  if(trees.length>v.maxTrees){const n=trees.length;return Array.from({length:v.maxTrees},(_,i)=>trees[Math.floor(i*n/v.maxTrees)]);}
  return trees;
 }
 function rasterize(world,mesh,trees=generate(world)){
  const {rw,rh,quality:q,sy,cy}=mesh,depth=mesh.depth.slice(),rgba=new Uint8ClampedArray(rw*rh*4),palette=C.vegetation.palettes[world.theme]||C.vegetation.palettes.verdant;
  function triangle(a,b,c,r,g,bl){
   const ax=a.x*q,ay=a.y*q,bx=b.x*q,by=b.y*q,cx=c.x*q,yy=c.y*q,det=(by-yy)*(ax-cx)+(cx-bx)*(ay-yy);
   if(Math.abs(det)<1e-7)return;
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(rw-1,Math.floor(Math.max(ax,bx,cx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,yy)-.5)),y1=Math.min(rh-1,Math.floor(Math.max(ay,by,yy)-.5));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((by-yy)*(x+.5-cx)+(cx-bx)*(y+.5-yy))/det,v=((yy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-yy))/det,w=1-u-v;
    if(u<-.00001||v<-.00001||w<-.00001)continue;
    const z=u*a.depth+v*b.depth+w*c.depth,i=y*rw+x;if(mesh.cells[i]<0||z<=depth[i])continue;
    depth[i]=z;const j=i*4;rgba[j]=r;rgba[j+1]=g;rgba[j+2]=bl;rgba[j+3]=255;
   }
  }
  for(const t of trees){
   const base=mesh.project(t.x,t.y),h=t.height;
   const point=(dx,dy,z)=>({x:base.x+dx,y:base.y+dy*sy-z*cy,depth:base.depth+dy*cy+z*sy});
   function cone(bottom,top,radius,sides,color){
    const tip=point(0,0,top);
    for(let i=0;i<sides;i++){
     const a=t.angle+i*Math.PI*2/sides,b=t.angle+(i+1)*Math.PI*2/sides,light=.76+.30*Math.cos((a+b)/2+2.1);
     triangle(point(Math.cos(a)*radius,Math.sin(a)*radius,bottom),point(Math.cos(b)*radius,Math.sin(b)*radius,bottom),tip,color[0]*light*t.tint,color[1]*light*t.tint,color[2]*light*t.tint);
    }
   }
   cone(.015,h*.66,h*.075,4,[91,65,44]);
   cone(h*.23,h*.88,h*.29,6,palette);
   cone(h*.53,h,h*.22,6,palette.map(v=>v*1.19));
  }
  return rgba;
 }
 return {generate,rasterize};
});
