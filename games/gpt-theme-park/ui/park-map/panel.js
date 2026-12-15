'use strict';
// One on-demand canvas. Static Path2D batches compile on layout changes, not on pan/zoom.
const ParkMapPanel=(()=>{
 const L=typeof ParkMapLayers!=='undefined'?ParkMapLayers:require('./layers.js');
 function create({$,M,getPark,presets,onLocate}){
  const panel=$('parkmap-window'),canvas=$('parkmap-canvas'),ctx=canvas.getContext('2d'),legend=$('parkmap-legend'),status=$('parkmap-status'),doc=panel.ownerDocument;
  const registry=L.createRegistry(),enabled=new Set(),cache=new Map(),pointers=new Map();
  let snapshot=null,owner=null,dirty=true,overlayDirty=true,view=null,w=0,h=0,base=1,staticPaths=[],compiled=[],gesture=false,raf=0,observer=null;
  const available=()=>!panel.hidden&&!!ctx&&!!getPark();
  function pathFor(g){const p=new Path2D();
   if(g.radial){const {x,z,r}=g.radial;p.arc(x,z,r,0,Math.PI*2)}for(const r of g.rects??[])if(L.finiteRect(r))p.rect(r.x,r.z,r.w,r.h);
   for(const line of g.lines??[]){if(!line.length)continue;p.moveTo(line[0].x,line[0].z);for(let i=1;i<line.length;i++)p.lineTo(line[i].x,line[i].z)}
   for(const polygon of g.polygons??[]){if(!polygon.length)continue;p.moveTo(polygon[0].x,polygon[0].z);for(let i=1;i<polygon.length;i++)p.lineTo(polygon[i].x,polygon[i].z);p.closePath()}return {g,p}}
  function setLegend(){legend.replaceChildren();for(const {g} of compiled){const node=doc.createElement('span'),swatch=doc.createElement('i');swatch.style.background=g.fill??g.stroke??'#fff';node.append(swatch,doc.createTextNode(g.label??g.id));legend.append(node)}}
  function sync(){const park=getPark();if(!park)return false;if(owner!==park){owner=park;dirty=true;overlayDirty=true;view=null;cache.clear()}
   if(dirty){snapshot=L.layout({M,park,presets});staticPaths=snapshot.groups.map(pathFor);dirty=false;overlayDirty=true}
   if(!overlayDirty)return true;
   compiled=staticPaths.slice();
   for(const provider of registry.entries())if(enabled.has(provider.id)){const revision=provider.revision?.({M,park});let row=cache.get(provider.id);if(!row||revision===undefined||row.revision!==revision){row={revision,paths:(provider.read({M,park})??[]).map(pathFor)};cache.set(provider.id,row)}compiled.push(...row.paths)}
   overlayDirty=false;setLegend();return true;
  }
  function draw(){raf=0;if(!available()||!sync())return;const box=canvas.getBoundingClientRect(),nw=Math.floor(box.width),nh=Math.floor(box.height);if(nw<1||nh<1)return;
   const nextBase=L.fit(snapshot.bounds,nw,nh).scale;
   if(nw!==w||nh!==h||nextBase!==base){const old=base;w=nw;h=nh;base=nextBase;if(view)view.scale*=base/old;}
   if(!view){view=L.fit(snapshot.bounds,w,h);base=view.scale}
   const dpr=Math.min(2,Math.max(1,globalThis.devicePixelRatio||1),2048/Math.max(w,h));const cw=Math.round(w*dpr),ch=Math.round(h*dpr);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
   ctx.setTransform(cw/w,0,0,ch/h,0,0);ctx.fillStyle='#14232d';ctx.fillRect(0,0,w,h);
   ctx.translate(w/2,h/2);ctx.scale(view.scale,view.scale);ctx.translate(-view.x,-view.z);
   for(const {g,p} of compiled){ctx.globalAlpha=g.alpha??1;if(g.radial){
    const {x,z,r,edge,opacity}=g.radial,gradient=ctx.createRadialGradient(x,z,0,x,z,r);
    gradient.addColorStop(0,g.fill+Math.round(255*opacity).toString(16).padStart(2,'0'));
    gradient.addColorStop(1,g.fill+Math.round(255*opacity*edge).toString(16).padStart(2,'0'));
    ctx.fillStyle=gradient;ctx.fill(p);
   }else if(g.fill){ctx.fillStyle=g.fill;ctx.fill(p)}if(g.stroke){ctx.strokeStyle=g.stroke;ctx.lineWidth=Math.max(g.width??.5,.75/view.scale);ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}}
   ctx.globalAlpha=1;
   status.textContent=Math.round(view.scale/base*100)+'% · Tap a building to locate';
  }
  function schedule(){if(available()&&!raf)raf=requestAnimationFrame(draw)}
  function refresh(){dirty=true;schedule()}
  function refreshLayers(){overlayDirty=true;schedule()}
  function open(){if(!available()){if(!ctx)status.textContent='2D canvas is unavailable';return}dirty=true;overlayDirty=true;if(typeof ResizeObserver!=='undefined'){observer??=new ResizeObserver(schedule);observer.observe(canvas)}schedule()}
  function close(){if(raf)cancelAnimationFrame(raf);raf=0;observer?.disconnect();pointers.clear();gesture=false;snapshot=null;owner=null;staticPaths=[];compiled=[];cache.clear();view=null;dirty=true;overlayDirty=true;legend.replaceChildren();canvas.width=1;canvas.height=1}
  function clampView(){const r=snapshot?.world;if(!r||!view)return;view.x=Math.max(r.x,Math.min(r.x+r.w,view.x));view.z=Math.max(r.z,Math.min(r.z+r.h,view.z))}
  function zoomAt(x,y,f){if(!view)return;view=L.zoom(view,w,h,x,y,f,base*.35,base*12);clampView();schedule()}
  function reset(){if(!snapshot)return;view=L.fit(snapshot.bounds,w,h);base=view.scale;schedule()}
  function local(e){const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
  function pair(){const [a,b]=pointers.values();return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:null}
  canvas.addEventListener('pointerdown',e=>{if(!view||e.button>0||pointers.size>=2)return;e.preventDefault();const p=local(e);pointers.set(e.pointerId,{...p,sx:p.x,sy:p.y});gesture=pointers.size>1;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{const old=pointers.get(e.pointerId);if(!old||!view)return;const before=pair(),p=local(e);pointers.set(e.pointerId,{...old,...p});const after=pair();
   if(before&&after){gesture=true;view.x-=(after.x-before.x)/view.scale;view.z-=(after.y-before.y)/view.scale;zoomAt(after.x,after.y,after.d/before.d)}
   else if(pointers.size===1){if(Math.hypot(p.x-old.sx,p.y-old.sy)>5)gesture=true;if(gesture){view.x-=(p.x-old.x)/view.scale;view.z-=(p.y-old.y)/view.scale;clampView();schedule()}}});
  function end(e,cancel=false){const old=pointers.get(e.pointerId);if(!old)return;const p=local(e),tap=!cancel&&!gesture&&pointers.size===1&&view&&Math.hypot(p.x-old.sx,p.y-old.sy)<=5;pointers.delete(e.pointerId);if(tap){if(dirty)sync();const q=L.worldPoint(view,w,h,p.x,p.y),b=L.hit(snapshot,q.x,q.z);if(b)onLocate(b)}if(!pointers.size)gesture=false}
  canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('lostpointercapture',e=>end(e,true));
  canvas.addEventListener('wheel',e=>{if(!view)return;e.preventDefault();const p=local(e);zoomAt(p.x,p.y,Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.005))},{passive:false});
  canvas.addEventListener('keydown',e=>{if(!view)return;const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(dirs[e.key]){e.preventDefault();e.stopPropagation();view.x+=dirs[e.key][0]*30/view.scale;view.z+=dirs[e.key][1]*30/view.scale;clampView();schedule()}else if(['+','=','-','0'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='0')reset();else zoomAt(w/2,h/2,e.key==='-'?1/1.25:1.25)}});
  $('parkmap-in').onclick=()=>zoomAt(w/2,h/2,1.25);$('parkmap-out').onclick=()=>zoomAt(w/2,h/2,1/1.25);$('parkmap-fit').onclick=reset;
  function register(provider){const id=registry.register(provider);const button=doc.createElement('button');button.type='button';button.textContent=provider.label??id;button.setAttribute('aria-pressed','false');button.onclick=()=>{if(enabled.has(id))enabled.delete(id);else enabled.add(id);button.setAttribute('aria-pressed',String(enabled.has(id)));refreshLayers()};$('parkmap-layers').append(button);return id}
  function refreshLayer(id){
   if(!available()||!enabled.has(id))return;
   const provider=registry.entries().find(row=>row.id===id);
   if(provider?.revision?.({M,park:getPark()})!==cache.get(id)?.revision)refreshLayers();
  }
  return {open,close,refresh,refreshLayers,refreshLayer,register};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMapPanel;
