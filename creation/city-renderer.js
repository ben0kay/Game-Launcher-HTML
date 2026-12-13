'use strict';
// CITY-02: independent 2D renderer and camera maths; never mutates the city model.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusCityRenderer=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const palettes=Object.freeze({
  atlas:{outside:'#14222a',ground:'#263a31',road:'#343e49',collector:'#586574',arterial:'#a4acb3',edge:'#8093a0',grid:'#91a7b8',ink:'#eaf1f5',uses:{residential:'#779b83',commercial:'#648db7',industrial:'#a78966',civic:'#b59ac5',green:'#416f55'}},
  blueprint:{outside:'#101d32',ground:'#172b3b',road:'#243955',collector:'#42668e',arterial:'#8fb9e1',edge:'#6d9ac4',grid:'#a6d6f8',ink:'#e0f2ff',uses:{residential:'#42778e',commercial:'#537db3',industrial:'#847eaa',civic:'#6495ad',green:'#386b75'}},
  light:{outside:'#dbe2e2',ground:'#c4d3bc',road:'#aab2b8',collector:'#8795a0',arterial:'#596c7b',edge:'#687581',grid:'#566b77',ink:'#263944',uses:{residential:'#a4c0a5',commercial:'#88afd1',industrial:'#d5ba8d',civic:'#c0a9d2',green:'#76a987'}}
 });
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function camera(m,w,h,state={}){const width=m.bounds.maxX,depth=m.bounds.maxZ,scale=Math.max(.0001,Math.min(Math.max(1,w-32)/width,Math.max(1,h-32)/depth))*clamp(state.zoom||1,.4,20);return {scale,ox:w/2-width*scale/2+(state.x||0),oz:h/2-depth*scale/2+(state.z||0)}}
 function worldAt(c,x,y){return {x:(x-c.ox)/c.scale,z:(y-c.oz)/c.scale}}
 function zoomAt(m,w,h,state,factor,x,y){const before=camera(m,w,h,state),p=worldAt(before,x,y),next={...state,zoom:clamp((state.zoom||1)*factor,.4,20)},after=camera(m,w,h,next);next.x=(next.x||0)+x-(after.ox+p.x*after.scale);next.z=(next.z||0)+y-(after.oz+p.z*after.scale);return next}
 function draw(ctx,m,w,h,state={},view={}){
  const p=palettes[view.palette]||palettes.atlas;ctx.fillStyle=p.outside;ctx.fillRect(0,0,w,h);if(!m)return;
  const c=camera(m,w,h,state),s=c.scale,W=m.bounds.maxX,D=m.bounds.maxZ;ctx.save();ctx.translate(c.ox,c.oz);ctx.scale(s,s);
  ctx.fillStyle=p.ground;ctx.fillRect(0,0,W,D);ctx.beginPath();ctx.rect(0,0,W,D);ctx.clip();
  const visible={l:-c.ox/s,t:-c.oz/s,r:(w-c.ox)/s,b:(h-c.oz)/s};
  const trace=points=>{ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1])};
  for(const b of m.blocks){
   if(b.x+b.width<visible.l||b.x>visible.r||b.z+b.depth<visible.t||b.z>visible.b)continue;
   ctx.beginPath();trace(b.polygon);ctx.closePath();ctx.fillStyle=view.districts===false?p.ground:p.uses[b.use];ctx.fill();
   if(view.outlines!==false&&s>.18){ctx.strokeStyle=p.edge;ctx.lineWidth=.8/s;ctx.stroke()}
  }
  // Render the network separately from centerline faces. Shared endpoints join with round caps.
  ctx.lineJoin='round';ctx.lineCap='round';
  const batches=new Map();
  for(const r of m.roads){const key=r.kind+':'+r.width;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(r)}
  for(const kind of ['local','collector','arterial'])for(const [key,roads] of batches){if(!key.startsWith(kind+':'))continue;ctx.beginPath();for(const r of roads)trace(r.points);ctx.lineWidth=roads[0].width;ctx.strokeStyle=view.hierarchy===false?p.road:(kind==='local'?p.road:p[kind]);ctx.stroke()}
  if(view.grid){ctx.strokeStyle=p.grid;ctx.globalAlpha=.22;ctx.lineWidth=.7/s;ctx.beginPath();const step=s<.12?500:s<.35?200:100;for(let x=0;x<=W;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,D)}for(let z=0;z<=D;z+=step){ctx.moveTo(0,z);ctx.lineTo(W,z)}ctx.stroke();ctx.globalAlpha=1}
  if(view.junctions&&s>.12){ctx.fillStyle=p.ink;for(const n of m.nodes){if(n.x<visible.l||n.x>visible.r||n.z<visible.t||n.z>visible.b)continue;ctx.fillRect(n.x-1.5/s,n.z-1.5/s,3/s,3/s)}}
  ctx.restore();ctx.strokeStyle=p.edge;ctx.lineWidth=1;ctx.strokeRect(c.ox,c.oz,W*s,D*s);
  const meters=[10,20,50,100,200,500,1000,2000].reduce((best,n)=>Math.abs(n*s-88)<Math.abs(best*s-88)?n:best,100),bar=meters*s;
  ctx.fillStyle=p.outside;ctx.fillRect(8,h-34,Math.max(86,bar+20),26);ctx.fillStyle=p.ink;ctx.font='11px system-ui';ctx.fillText(meters>=1000?(meters/1000)+' km':meters+' m',14,h-19);ctx.fillRect(14,h-14,bar,2);ctx.fillRect(14,h-17,1,8);ctx.fillRect(14+bar,h-17,1,8);
 }
 return Object.freeze({palettes,camera,worldAt,zoomAt,draw});
});
