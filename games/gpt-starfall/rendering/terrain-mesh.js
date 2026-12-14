'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"));else root.StarfallTerrainMesh=factory(root.StarfallConfig);})(globalThis,function meshFactory(C){
 // Fixed orthographic 3D triangulation. A depth-tested raster retains visible world cells.
 function bounds(world){const a=C.relief.pitch*Math.PI/180,sy=Math.sin(a),cy=Math.cos(a),top=(C.relief.maxElevation-C.seaLevel)*C.relief.heightScale*cy+3;return {width:world.width,height:world.height*sy+top+3,top,sy,cy};}
 function create(world,quality=C.relief.rasterScale){
  const W=world.width,H=world.height,e=world.elevation,sea=C.seaLevel,{width,height,top,sy,cy}=bounds(world),scale=C.relief.heightScale,rw=Math.ceil(width*quality),rh=Math.ceil(height*quality),stride=W+1,vy=new Float32Array(stride*(H+1)),vz=new Float32Array(vy.length);
  function vertexHeight(x,y){let sum=0,n=0;for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){const a=x+dx,b=y+dy;if(a>=0&&a<W&&b>=0&&b<H){sum+=Math.max(sea,e[b*W+a]);n++;}}return (sum/n-sea)*scale;}
  for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){const i=y*stride+x,z=vertexHeight(x,y);vy[i]=top+y*sy-z*cy;vz[i]=y*cy+z*sy;}
  function project(x,y){x=Math.min(W,Math.max(0,x));y=Math.min(H,Math.max(0,y));const ix=Math.min(W-1,Math.floor(x)),iy=Math.min(H-1,Math.floor(y)),u=x-ix,v=y-iy,i=iy*stride+ix;
   const interp=a=>u>=v?a[i]*(1-u)+a[i+1]*(u-v)+a[i+stride+1]*v:a[i]*(1-v)+a[i+stride]*(v-u)+a[i+stride+1]*u;
   return {x,y:interp(vy),depth:interp(vz)};}
  const cells=new Int32Array(rw*rh).fill(-1),depth=new Float32Array(cells.length).fill(-Infinity),surfaceY=new Float32Array(cells.length);
  function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,cell,ya,yb,yc){
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-7)return;
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(rw-1,Math.floor(Math.max(ax,bx,cx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(rh-1,Math.floor(Math.max(ay,by,cy)-.5));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const px=x+.5,py=y+.5,a=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/det,b=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/det,c=1-a-b;if(a<-.00001||b<-.00001||c<-.00001)continue;
    const z=a*az+b*bz+c*cz,k=y*rw+x;if(z>depth[k]){depth[k]=z;cells[k]=cell;surfaceY[k]=a*ya+b*yb+c*yc;}
   }
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=y*stride+x,b=a+1,c=a+stride,d=c+1,x0=x*quality,x1=(x+1)*quality,k=y*W+x;
   triangle(x0,vy[a]*quality,vz[a],x1,vy[b]*quality,vz[b],x1,vy[d]*quality,vz[d],k,y,y,y+1);triangle(x0,vy[a]*quality,vz[a],x1,vy[d]*quality,vz[d],x0,vy[c]*quality,vz[c],k,y,y+1,y+1);}
  function pick(x,y){const ix=Math.floor(x*quality),iy=Math.floor(y*quality);return !Number.isFinite(ix)||!Number.isFinite(iy)||ix<0||iy<0||ix>=rw||iy>=rh?-1:cells[iy*rw+ix];}
  return {width,height,rw,rh,quality,cells,surfaceY,depth,sy,cy,project,pick,ground:(x,y)=>({x,y:(y-top)/sy})};
 }
 return {create,bounds};
});
