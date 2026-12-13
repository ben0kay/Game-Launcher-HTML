'use strict';
// CITY-01: independent 2D renderer and camera maths; never mutates the city model.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusCityRenderer=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const palettes=Object.freeze({
  atlas:{outside:'#14222a',road:'#343e49',edge:'#8093a0',grid:'#91a7b8',ink:'#eaf1f5',uses:{residential:'#779b83',commercial:'#648db7',industrial:'#a78966',civic:'#b59ac5',green:'#416f55'}},
  blueprint:{outside:'#101d32',road:'#243955',edge:'#6d9ac4',grid:'#a6d6f8',ink:'#e0f2ff',uses:{residential:'#42778e',commercial:'#537db3',industrial:'#847eaa',civic:'#6495ad',green:'#386b75'}},
  light:{outside:'#dbe2e2',road:'#aab2b8',edge:'#687581',grid:'#566b77',ink:'#263944',uses:{residential:'#a4c0a5',commercial:'#88afd1',industrial:'#d5ba8d',civic:'#c0a9d2',green:'#76a987'}}
 });
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function camera(m,w,h,state={}){const width=m.bounds.maxX,depth=m.bounds.maxZ,scale=Math.max(.0001,Math.min(Math.max(1,w-32)/width,Math.max(1,h-32)/depth))*clamp(state.zoom||1,.4,20);return {scale,ox:w/2-width*scale/2+(state.x||0),oz:h/2-depth*scale/2+(state.z||0)}}
 function worldAt(c,x,y){return {x:(x-c.ox)/c.scale,z:(y-c.oz)/c.scale}}
 function zoomAt(m,w,h,state,factor,x,y){const before=camera(m,w,h,state),p=worldAt(before,x,y),next={...state,zoom:clamp((state.zoom||1)*factor,.4,20)},after=camera(m,w,h,next);next.x=(next.x||0)+x-(after.ox+p.x*after.scale);next.z=(next.z||0)+y-(after.oz+p.z*after.scale);return next}
 function draw(ctx,m,w,h,state={},view={}){
  const p=palettes[view.palette]||palettes.atlas;ctx.fillStyle=p.outside;ctx.fillRect(0,0,w,h);if(!m)return;
  const c=camera(m,w,h,state),s=c.scale,W=m.bounds.maxX,D=m.bounds.maxZ;ctx.save();ctx.translate(c.ox,c.oz);ctx.scale(s,s);
  ctx.fillStyle=p.road;ctx.fillRect(0,0,W,D);ctx.beginPath();ctx.rect(0,0,W,D);ctx.clip();
  const visible={l:-c.ox/s,t:-c.oz/s,r:(w-c.ox)/s,b:(h-c.oz)/s};
  for(const b of m.blocks){if(b.x+b.width<visible.l||b.x>visible.r||b.z+b.depth<visible.t||b.z>visible.b)continue;ctx.fillStyle=view.districts===false?p.edge:p.uses[b.use];ctx.fillRect(b.x,b.z,b.width,b.depth);if(view.outlines!==false&&s>.18){ctx.strokeStyle=p.road;ctx.lineWidth=.8/s;ctx.strokeRect(b.x,b.z,b.width,b.depth)}}
  if(view.grid){ctx.strokeStyle=p.grid;ctx.globalAlpha=.22;ctx.lineWidth=.7/s;ctx.beginPath();const step=s<.12?500:s<.35?200:100;for(let x=0;x<=W;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,D)}for(let z=0;z<=D;z+=step){ctx.moveTo(0,z);ctx.lineTo(W,z)}ctx.stroke();ctx.globalAlpha=1}
  if(view.junctions&&s>.12){ctx.fillStyle=p.ink;for(const n of m.nodes){if(n.x<visible.l||n.x>visible.r||n.z<visible.t||n.z>visible.b)continue;ctx.fillRect(n.x-1.5/s,n.z-1.5/s,3/s,3/s)}}
  ctx.restore();ctx.strokeStyle=p.edge;ctx.lineWidth=1;ctx.strokeRect(c.ox,c.oz,W*s,D*s);
  const meters=[10,20,50,100,200,500,1000,2000].reduce((best,n)=>Math.abs(n*s-88)<Math.abs(best*s-88)?n:best,100),bar=meters*s;
  ctx.fillStyle=p.outside;ctx.fillRect(8,h-34,Math.max(86,bar+20),26);ctx.fillStyle=p.ink;ctx.font='11px system-ui';ctx.fillText(meters>=1000?(meters/1000)+' km':meters+' m',14,h-19);ctx.fillRect(14,h-14,bar,2);ctx.fillRect(14,h-17,1,8);ctx.fillRect(14+bar,h-17,1,8);
 }
 return Object.freeze({palettes,camera,worldAt,zoomAt,draw});
});
