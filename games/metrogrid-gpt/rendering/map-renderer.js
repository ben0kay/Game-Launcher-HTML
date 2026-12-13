'use strict';
const MetroRenderer=(function rendererFactory(config,geometry,host){
 const {map,width,type}=config,s=map.cellMetres,size=map.cells*s;
 class Renderer{
  constructor(canvas,overlay,camera){
   this.canvas=canvas;this.overlay=overlay;this.camera=camera;this.ctx=canvas.getContext('2d',{alpha:false});this.previewCtx=overlay.getContext('2d');
   if(!this.ctx||!this.previewCtx)throw Error('Canvas 2D unavailable');
   this.dpr=1;this.worldKey=null;this.cache=new geometry.GeometryCache();this.stats={worldDraws:0,overlayDraws:0};
  }
  resize(){
   const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height)return false;
   const dpr=Math.min(host.devicePixelRatio||1,1.75,Math.sqrt(2400000/(r.width*r.height))),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
   if(this.camera.width===r.width&&this.camera.height===r.height&&this.dpr===dpr&&this.canvas.width===w&&this.canvas.height===h&&this.overlay.width===w&&this.overlay.height===h)return false;
   this.camera.width=r.width;this.camera.height=r.height;this.dpr=dpr;
   for(const layer of [this.canvas,this.overlay]){if(layer.width!==w)layer.width=w;if(layer.height!==h)layer.height=h;}
   this.worldKey=null;return true;
  }
  draw(network,tool){
   const cam=this.camera,key=[cam.x,cam.z,cam.zoom,cam.width,cam.height,this.dpr,network.revision].join('|');
   if(key!==this.worldKey){this.drawWorld(network);this.worldKey=key;this.stats.worldDraws++;}
   this.drawPreview(tool);this.stats.overlayDraws++;
  }
  drawWorld(network){
   const c=this.ctx,cam=this.camera,b=cam.bounds();c.setTransform(1,0,0,1,0,0);c.fillStyle='#263c36';c.fillRect(0,0,this.canvas.width,this.canvas.height);cam.transform(c,this.dpr);
   c.fillStyle='#789363';c.fillRect(0,0,size,size);c.save();c.beginPath();c.rect(0,0,size,size);c.clip();
   const step=cam.zoom<.5?8:1;c.lineWidth=.7/cam.zoom;c.strokeStyle=step===1?'rgba(28,54,35,.16)':'rgba(29,54,35,.22)';c.beginPath();
   for(let x=Math.ceil(b.minX/step)*step;x<=b.maxX;x+=step){c.moveTo(x*s,b.minZ*s);c.lineTo(x*s,b.maxZ*s);}
   for(let z=Math.ceil(b.minZ/step)*step;z<=b.maxZ;z+=step){c.moveTo(b.minX*s,z*s);c.lineTo(b.maxX*s,z*s);}c.stroke();
   const groups=[];for(const chunk of network.visibleChunks(b.minX,b.minZ,b.maxX,b.maxZ))for(const g of this.cache.get(chunk))groups.push(g);
   c.lineCap='round';c.lineJoin='round';
   for(const g of groups){c.strokeStyle=g.type.edge;c.lineWidth=width(g.type)+2*g.type.sidewalkWidth;c.stroke(g.surface);}
   for(const g of groups){c.strokeStyle=g.type.asphalt;c.lineWidth=width(g.type);c.stroke(g.surface);}
   if(cam.zoom>.4){c.lineCap='butt';c.lineWidth=.45;for(const g of groups){c.strokeStyle=g.type.marking;c.stroke(g.markings);}}
   c.restore();c.strokeStyle='#a7bc83';c.lineWidth=1.5/cam.zoom;c.strokeRect(0,0,size,size);
   this.drawEntrances(network);
  }
  drawEntrances(network){
   const c=this.ctx,cam=this.camera,d=this.dpr;
   c.setTransform(d,0,0,d,0,0);
   for(const entry of network.entrances.values()){
    const p=cam.project(entry.attachment.x*s,entry.attachment.z*s);
    if(p.x < -80||p.x > cam.width+80||p.y < -40||p.y > cam.height+40)continue;
    c.beginPath();c.arc(p.x,p.y,6,0,Math.PI*2);c.fillStyle='#73e5da';c.fill();c.strokeStyle='#183d3a';c.lineWidth=2;c.stroke();
    c.font='600 12px system-ui, sans-serif';c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#183d3a';c.strokeText(entry.label,p.x,p.y-11);c.fillStyle='#e1fff9';c.fillText(entry.label,p.x,p.y-11);
   }
  }
  drawPreview(tool){
   const c=this.previewCtx,cam=this.camera;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.overlay.width,this.overlay.height);
   if(!tool.typeId||!tool.hover)return;
   cam.transform(c,this.dpr);c.save();c.beginPath();c.rect(0,0,size,size);c.clip();
   const t=type(tool.typeId),p=tool.hover,plan=tool.preview;
   if(tool.anchor&&plan){const end=plan.end||p;c.beginPath();c.moveTo(tool.anchor.x*s,tool.anchor.z*s);c.lineTo(end.x*s,end.z*s);c.strokeStyle=plan.ok?'rgba(82,223,242,.66)':'rgba(238,106,99,.66)';c.lineWidth=width(t)+2*t.sidewalkWidth;c.lineCap='round';c.stroke();c.fillStyle='#d8fbff';c.beginPath();c.arc(tool.anchor.x*s,tool.anchor.z*s,2,0,Math.PI*2);c.fill();}
   const marker=plan?.end||p;c.fillStyle='rgba(112,231,246,.7)';c.beginPath();c.arc(marker.x*s,marker.z*s,2.7,0,Math.PI*2);c.fill();c.restore();
  }
 }
 return {Renderer};
})(MetroConfig,MetroRoadGeometry,window);
