'use strict';
// Canvas renderer: caches terrain/political raster; camera and selection never regenerate terrain.
(function(root){
const C=root.StarfallConfig;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function create(canvas,mini,world,camera){
 const ctx=canvas.getContext('2d'),mc=mini.getContext('2d'),W=world.width,H=world.height;
 const layer=document.createElement('canvas');layer.width=W;layer.height=H;
 const lc=layer.getContext('2d'),colors=new Map(C.factions.map(f=>[f.id,rgb(f.color)]));
 let mode='political',selected=null,labels=true,dpr=1,pending=false,destroyed=false;
 const outlineCache=new Map();
 function bake(){
  const img=lc.createImageData(W,H),a=img.data,t=C.themes[world.theme],g=world.grid,e=world.elevation;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const k=y*W+x,s=g[k],h=e[k];let color;
   if(s<0){color=mix(t.deep,t.water,clamp((h+.2)/.32,0,1));}
   else{
    const peak=clamp((h-.4)/.32,0,1);
    color=h<.4?mix(t.low,t.high,clamp((h-.12)/.28,0,1)):mix(t.high,t.peak,peak);
    const dx=e[y*W+Math.min(W-1,x+1)]-e[y*W+Math.max(0,x-1)],dy=e[Math.min(H-1,y+1)*W+x]-e[Math.max(0,y-1)*W+x];
    const light=clamp(1+(dx+dy)*8,.65,1.3);color=color.map(v=>v*light);
    if(mode==='political')color=mix(color,colors.get(world.sectors[s].factionId),.36);
    const east=x<W-1?g[k+1]:-1,south=y<H-1?g[k+W]:-1;
    if(east!==s||south!==s){const coast=east<0||south<0;const major=[east,south].some(j=>j>=0&&world.sectors[j].factionId!==world.sectors[s].factionId);color=coast?mix(color,[189,191,164],.27):major?mix(color,[15,18,30],.72):mix(color,[17,24,30],.46);}
   }
   a[k*4]=color[0];a[k*4+1]=color[1];a[k*4+2]=color[2];a[k*4+3]=255;
  }
  lc.putImageData(img,0,0);
 }
 function outline(s){
  if(outlineCache.has(s.id))return outlineCache.get(s.id);
  const i=world.sectors.indexOf(s),g=world.grid,p=new Path2D();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(g[k]!==i)continue;
   if(x===0||g[k-1]!==i){p.moveTo(x,y);p.lineTo(x,y+1);}
   if(x===W-1||g[k+1]!==i){p.moveTo(x+1,y);p.lineTo(x+1,y+1);}
   if(y===0||g[k-W]!==i){p.moveTo(x,y);p.lineTo(x+1,y);}
   if(y===H-1||g[k+W]!==i){p.moveTo(x,y+1);p.lineTo(x+1,y+1);}
  }outlineCache.set(s.id,p);return p;
 }
 function draw(){
  pending=false;if(destroyed)return;const {w,h}=camera.viewport,o=camera.screen(0,0),z=camera.scale;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#080e19';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(z,z);ctx.imageSmoothingEnabled=true;ctx.drawImage(layer,0,0);
  if(selected){ctx.strokeStyle='#fff2ad';ctx.lineWidth=2/z;ctx.stroke(outline(selected));}ctx.restore();
  if(labels){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 10px system-ui';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#0b1320';ctx.fillStyle='#e9edf2';
   for(const s of world.sectors){if(camera.ratio<1.15&&s!==selected&&s.area<Math.max(220,W*H/world.sectors.length*.55))continue;const p=camera.screen(s.x,s.y);if(p.x<8||p.y<8||p.x>w-8||p.y>h-8)continue;ctx.strokeText(s.name,p.x,p.y);ctx.fillText(s.name,p.x,p.y);}
  }
  mc.clearRect(0,0,mini.width,mini.height);mc.drawImage(layer,0,0,mini.width,mini.height);
  const tl=camera.world(0,0),br=camera.world(w,h);mc.strokeStyle='#f6d58b';mc.lineWidth=1.5;mc.strokeRect(tl.x/W*mini.width,tl.y/H*mini.height,(br.x-tl.x)/W*mini.width,(br.y-tl.y)/H*mini.height);
 }
 function invalidate(){if(!pending&&!destroyed){pending=true;requestAnimationFrame(draw);}}
 function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);camera.resize(r.width,r.height);invalidate();}
 const observer=new ResizeObserver(resize);observer.observe(canvas);bake();resize();
 return {invalidate,select(s){selected=s;invalidate();},setMode(m){if(m!==mode){mode=m;bake();invalidate();}},setLabels(v){labels=v;invalidate();},destroy(){destroyed=true;observer.disconnect();}};
}
root.StarfallMapRenderer={create};
})(globalThis);
