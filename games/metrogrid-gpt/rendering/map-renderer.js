'use strict';
const MetroRenderer=(()=>{
 const {map,width,type}=MetroConfig,s=map.cellMetres,size=map.cells*s;
 class Renderer{
  constructor(canvas,camera){this.canvas=canvas;this.camera=camera;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas 2D unavailable');this.dpr=1;}
  resize(){const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height)return;this.camera.width=r.width;this.camera.height=r.height;this.dpr=Math.min(window.devicePixelRatio||1,1.75,Math.sqrt(2400000/(r.width*r.height)));this.canvas.width=Math.max(1,Math.round(r.width*this.dpr));this.canvas.height=Math.max(1,Math.round(r.height*this.dpr));}
  draw(network,tool){const c=this.ctx,cam=this.camera,b=cam.bounds();c.setTransform(1,0,0,1,0,0);c.fillStyle='#263c36';c.fillRect(0,0,this.canvas.width,this.canvas.height);cam.transform(c,this.dpr);
   c.fillStyle='#789363';c.fillRect(0,0,size,size);c.save();c.beginPath();c.rect(0,0,size,size);c.clip();
   const step=cam.zoom<.5?8:1;c.lineWidth=.7/cam.zoom;c.strokeStyle=step===1?'rgba(28,54,35,.16)':'rgba(29,54,35,.22)';c.beginPath();
   for(let x=Math.ceil(b.minX/step)*step;x<=b.maxX;x+=step){c.moveTo(x*s,b.minZ*s);c.lineTo(x*s,b.maxZ*s);}
   for(let z=Math.ceil(b.minZ/step)*step;z<=b.maxZ;z+=step){c.moveTo(b.minX*s,z*s);c.lineTo(b.maxX*s,z*s);}c.stroke();
   const groups=new Map();for(const e of network.visible(b.minX,b.minZ,b.maxX,b.maxZ)){if(!groups.has(e.typeId))groups.set(e.typeId,[]);groups.get(e.typeId).push(e);}
   const stroke=(edges,color,w)=>{c.beginPath();for(const e of edges){c.moveTo(e.a.x*s,e.a.z*s);c.lineTo(e.b.x*s,e.b.z*s);}c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();};
   for(const [id,edges] of groups){const t=type(id);stroke(edges,t.edge,width(t)+2*t.sidewalkWidth);}
   for(const [id,edges] of groups){const t=type(id);stroke(edges,t.asphalt,width(t));}
   if(cam.zoom>.4)for(const [id,edges] of groups){const t=type(id);c.beginPath();for(const e of edges){const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z;c.moveTo(e.a.x*s+dx*6,e.a.z*s+dz*6);c.lineTo(e.b.x*s-dx*6,e.b.z*s-dz*6);}c.strokeStyle=t.marking;c.lineWidth=.45;c.lineCap='butt';c.stroke();}
   if(tool.typeId&&tool.hover){const t=type(tool.typeId),p=tool.hover;c.fillStyle='rgba(112,231,246,.5)';c.beginPath();c.arc(p.x*s,p.z*s,2.7,0,Math.PI*2);c.fill();
    if(tool.anchor){const plan=network.plan(tool.anchor,p,tool.typeId),end=plan.end||p;stroke([{a:tool.anchor,b:end}],plan.ok?'rgba(82,223,242,.66)':'rgba(238,106,99,.66)',width(t)+2*t.sidewalkWidth);c.fillStyle='#d8fbff';c.beginPath();c.arc(tool.anchor.x*s,tool.anchor.z*s,2,0,Math.PI*2);c.fill();}
   }c.restore();c.strokeStyle='#a7bc83';c.lineWidth=1.5/cam.zoom;c.strokeRect(0,0,size,size);
  }
 }
 return {Renderer};
})();
