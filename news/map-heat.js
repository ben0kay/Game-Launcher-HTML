'use strict';
// Bounded, cached raster fields. No external rendering library.
const MapHeat=(()=>{
 const W=360,H=156,NS='http://www.w3.org/2000/svg',cache=new Map();
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function gradient(v,scale){
  if(v<=scale[0][0])return rgb(scale[0][1]);
  for(let i=1;i<scale.length;i++){if(v<=scale[i][0]){const a=scale[i-1],b=scale[i],t=(v-a[0])/(b[0]-a[0]),l=rgb(a[1]),r=rgb(b[1]);return l.map((x,k)=>Math.round(x+(r[k]-x)*t))}}
  return rgb(scale.at(-1)[1])
 }
 // Haversine distance: dateline safe and latitude-aware.
 function distance(a,b,c,d){const rad=Math.PI/180,dl=(c-a)*rad,dp=(d-b)*rad;return 12742*Math.asin(Math.sqrt(clamp(Math.sin(dp/2)**2+Math.cos(b*rad)*Math.cos(d*rad)*Math.sin(dl/2)**2,0,1)))}
 function estimate(lon,lat,samples,radius){
  let sum=0,weight=0,near=Infinity;
  for(const s of samples){const d=distance(lon,lat,s.lon,s.lat);if(d>=radius)continue;near=Math.min(near,d);if(d<1)return {value:s.value,opacity:1};const w=(1-d/radius)**2/Math.max(20,d)**1.6;sum+=s.value*w;weight+=w}
  return weight?{value:sum/weight,opacity:clamp((1-near/radius)*1.5,0,1)}:null
 }
 function field(samples,scale,radius,w=W,h=H){
  const out=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++){const lat=85-(y+.5)/h*155;for(let x=0;x<w;x++){const lon=(x+.5)/w*360-180,e=estimate(lon,lat,samples,radius);if(!e)continue;const i=(y*w+x)*4,c=gradient(e.value,scale);out.set(c,i);out[i+3]=Math.round(205*e.opacity)}}
  return out
 }
 function density(points,scale,radius=3,w=W,h=H){
  const grid=new Float32Array(w*h),r=Math.ceil(radius*3);
  for(const p of points){if(!Number.isFinite(p.lon)||!Number.isFinite(p.lat)||p.lat>85||p.lat< -70)continue;const x=(p.lon+180)/360*w,y=(85-p.lat)/155*h,weight=Number.isFinite(p.weight)?Math.max(0,p.weight):1;
   for(let dy=-r;dy<=r;dy++){const iy=Math.floor(y)+dy;if(iy<0||iy>=h)continue;for(let dx=-r;dx<=r;dx++){const raw=Math.floor(x)+dx,ix=((raw%w)+w)%w,d2=(raw+.5-x)**2+(iy+.5-y)**2;if(d2>r*r)continue;grid[iy*w+ix]+=weight*Math.exp(-d2/(2*radius*radius))}}
  }
  const nonzero=Array.from(grid).filter(v=>v>0.015).sort((a,b)=>a-b),peak=Math.max(1,nonzero[Math.floor(nonzero.length*.97)]||1),out=new Uint8ClampedArray(w*h*4);
  for(let i=0;i<grid.length;i++){if(grid[i]<.015)continue;const v=clamp(Math.log1p(grid[i])/Math.log1p(peak),0,1),c=gradient(v,scale);out.set(c,i*4);out[i*4+3]=Math.round(220*Math.pow(v,.8))}
  return out
 }
 function raster(parent,key,make,clip=false){if(!cache.has(key)){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');if(!ctx)return;const image=ctx.createImageData(W,H);image.data.set(make());ctx.putImageData(image,0,0);cache.set(key,canvas.toDataURL('image/png'));while(cache.size>10)cache.delete(cache.keys().next().value)}
  const n=document.createElementNS(NS,'image');for(const [k,v] of Object.entries({x:0,y:0,width:1000,height:460,preserveAspectRatio:'none',href:cache.get(key)}))n.setAttribute(k,String(v));if(clip)n.setAttribute('clip-path','url(#heat-land-clip)');parent.append(n)
 }
 function initLand(countries){const clip=document.getElementById('heat-land-clip'),borders=document.getElementById('world-heat-borders');clip.replaceChildren();borders.replaceChildren();for(const c of countries){if(!c.path)continue;const p=document.createElementNS(NS,'path');p.setAttribute('d',c.path);p.setAttribute('clip-rule','evenodd');clip.append(p);const b=document.createElementNS(NS,'path');b.setAttribute('d',c.path);b.setAttribute('fill','none');b.setAttribute('stroke','#d5e0e8');b.setAttribute('stroke-opacity','.42');b.setAttribute('stroke-width','.55');b.setAttribute('vector-effect','non-scaling-stroke');borders.append(b)}}
 const FIRE=[[0,'#814568'],[.25,'#bf5051'],[.55,'#f76c39'],[.8,'#ffc358'],[1,'#fff1b1']];
 const COOL=[[0,'#344b83'],[.3,'#648ce1'],[.65,'#73d7ec'],[1,'#e0fbff']];
 const WARM=[[0,'#68514d'],[.3,'#c27b51'],[.65,'#f4be65'],[1,'#fff1b4']];
 const PURPLE=[[0,'#50416a'],[.3,'#806dc1'],[.65,'#b9a1f0'],[1,'#f2d8ff']];
 const eventScale=id=>id==='fire-hotspots'||id==='wildfires'?FIRE:id==='floods'?COOL:id==='storms'||id==='volcanoes'?PURPLE:WARM;
 function eventPoints(list,id){return list.filter(e=>e.geometry?.type!=='MultiPolygon').map(e=>({lon:e.lon,lat:e.lat,weight:id==='fire-hotspots'?(Number.isFinite(e.count)?e.count:1):1}))}
 function eventLayer(parent,id,list,key){const points=eventPoints(list,id);if(!points.length)return;raster(parent,'event|'+id+'|'+key,()=>density(points,eventScale(id),id==='fire-hotspots'?2.1:3.2))}
 return {gradient,distance,estimate,field,density,raster,initLand,eventLayer,eventPoints,eventScale}
})();
if(typeof module!=='undefined')module.exports=MapHeat;
