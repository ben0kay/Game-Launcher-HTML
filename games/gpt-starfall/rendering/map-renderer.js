'use strict';
// Cached depth-tested mesh, territory overlay, selection and labels.
(function(root){
function create(canvas,mini,world,camera){
 const ctx=canvas.getContext('2d'),mc=mini.getContext('2d'),W=world.width,H=world.height,mesh=root.StarfallTerrainMesh.create(world),style=root.StarfallTerrainStyle.create(world);
 const layer=document.createElement('canvas'),selection=document.createElement('canvas'),overview=document.createElement('canvas');
 layer.width=selection.width=mesh.rw;layer.height=selection.height=mesh.rh;overview.width=W;overview.height=H;
 const lc=layer.getContext('2d'),sc=selection.getContext('2d'),oc=overview.getContext('2d'),cells=mesh.cells,rw=mesh.rw,rh=mesh.rh,g=world.grid,paletteCache=new Map();
 let mode='political',selected=null,labels=true,dpr=1,pending=false,destroyed=false;
 const labelPoints=world.sectors.map((s,index)=>({s,index,p:mesh.project(s.x+.5,s.y+.5)}));
 function sectorAtPixel(i){const k=cells[i];return k>=0?g[k]:-1;}
 function bake(){
  const political=mode==='political',lookup=new Uint8ClampedArray(W*H*3);
  for(let i=0;i<W*H;i++)lookup.set(style.pixel(i,political),i*3);
  if(paletteCache.has(mode))lc.putImageData(paletteCache.get(mode),0,0);
  else{
   const img=lc.createImageData(rw,rh),a=img.data;
   for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){
    const i=y*rw+x,k=cells[i];if(k<0)continue;const s=g[k],east=x<rw-1?sectorAtPixel(i+1):-1,south=y<rh-1?sectorAtPixel(i+rw):-1;
    const edge=s>=0&&((east>=0&&east!==s)||(south>=0&&south!==s)),major=edge&&((east>=0&&style.sectorOwners[east]!==style.sectorOwners[s])||(south>=0&&style.sectorOwners[south]!==style.sectorOwners[s]));
    const c=edge?style.pixel(k,political,true,major):null,j=k*3;
    a[i*4]=c?c[0]:lookup[j];a[i*4+1]=c?c[1]:lookup[j+1];a[i*4+2]=c?c[2]:lookup[j+2];a[i*4+3]=255;
   }paletteCache.set(mode,img);lc.putImageData(img,0,0);
  }
  const im=oc.createImageData(W,H),a=im.data;for(let i=0;i<W*H;i++){a[i*4]=lookup[i*3];a[i*4+1]=lookup[i*3+1];a[i*4+2]=lookup[i*3+2];a[i*4+3]=255;}oc.putImageData(im,0,0);
 }
 function mark(){sc.clearRect(0,0,rw,rh);if(!selected)return;const target=world.sectors.indexOf(selected),im=sc.createImageData(rw,rh),a=im.data;
  for(let y=1;y<rh-1;y++)for(let x=1;x<rw-1;x++){const i=y*rw+x;if(sectorAtPixel(i)!==target)continue;
   const edge=sectorAtPixel(i-1)!==target||sectorAtPixel(i+1)!==target||sectorAtPixel(i-rw)!==target||sectorAtPixel(i+rw)!==target;
   a[i*4]=255;a[i*4+1]=232;a[i*4+2]=151;a[i*4+3]=edge?245:27;}sc.putImageData(im,0,0);
 }
 function draw(){pending=false;if(destroyed)return;const {w,h}=camera.viewport,o=camera.screen(0,0),z=camera.scale;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0b1728';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(o.x,o.y);ctx.scale(z,z);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(layer,0,0,mesh.width,mesh.height);if(selected)ctx.drawImage(selection,0,0,mesh.width,mesh.height);ctx.restore();
  if(labels){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 10px system-ui';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#0b1320';ctx.fillStyle='#e9edf2';const occupied=[];
   for(const {s,index,p} of labelPoints){if(camera.ratio<1.2&&s!==selected&&s.area<Math.max(220,W*H/world.sectors.length*.55))continue;
    const k=mesh.pick(p.x,p.y);if(s!==selected&&(k<0||g[k]!==index))continue;const q=camera.screen(p.x,p.y);if(q.x<10||q.y<10||q.x>w-10||q.y>h-10)continue;
    const half=ctx.measureText(s.name).width/2+4;if(s!==selected&&occupied.some(o=>Math.abs(q.y-o.y)<14&&Math.abs(q.x-o.x)<half+o.half))continue;
    occupied.push({x:q.x,y:q.y,half});ctx.strokeText(s.name,q.x,q.y);ctx.fillText(s.name,q.x,q.y);
   }
  }
  mc.clearRect(0,0,mini.width,mini.height);mc.drawImage(overview,0,0,mini.width,mini.height);
  const a=camera.world(0,0),b=camera.world(w,h),tl=mesh.ground(a.x,a.y),br=mesh.ground(b.x,b.y);
  mc.strokeStyle='#f6d58b';mc.lineWidth=1.5;mc.strokeRect(tl.x/W*mini.width,tl.y/H*mini.height,(br.x-tl.x)/W*mini.width,(br.y-tl.y)/H*mini.height);
 }
 function invalidate(){if(!pending&&!destroyed){pending=true;requestAnimationFrame(draw);}}
 function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);camera.resize(r.width,r.height);invalidate();}
 const observer=new ResizeObserver(resize);observer.observe(canvas);bake();resize();
 return {invalidate,select(s){selected=s;mark();invalidate();},setMode(m){if(m!==mode){mode=m;bake();invalidate();}},setLabels(v){labels=v;invalidate();},
  pick(x,y){const q=camera.world(x,y),i=mesh.pick(q.x,q.y);return i<0?null:{x:i%W+.5,y:Math.floor(i/W)+.5};},
  centerWorld(x,y){const q=mesh.project(x,y);camera.center(q.x,q.y);invalidate();},destroy(){destroyed=true;observer.disconnect();paletteCache.clear();}};
}
root.StarfallMapRenderer={create};
})(globalThis);
