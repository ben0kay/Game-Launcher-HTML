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
  draw(network,tool,traffic){
   const cam=this.camera,key=[cam.x,cam.z,cam.zoom,cam.width,cam.height,this.dpr,network.revision,network.junctionRevision].join('|');
   if(key!==this.worldKey){this.drawWorld(network);this.worldKey=key;this.stats.worldDraws++;}
   this.drawPreview(tool,network);if(traffic?.enabled){MetroTrafficCars.draw(this.previewCtx,cam,this.dpr,traffic);if(cam.zoom>.4)for(const j of this.visibleJunctions||[])if(j.mode==='signals')MetroJunctionMarkings.drawSigns(this.previewCtx,j,network,cam,this.dpr,traffic.phase(j));}this.stats.overlayDraws++;
  }
  drawWorld(network){
   const c=this.ctx,cam=this.camera,b=cam.bounds();c.setTransform(1,0,0,1,0,0);c.fillStyle='#263c36';c.fillRect(0,0,this.canvas.width,this.canvas.height);cam.transform(c,this.dpr);
   c.fillStyle='#789363';c.fillRect(0,0,size,size);c.save();c.beginPath();c.rect(0,0,size,size);c.clip();
   const step=cam.zoom<.5?8:1;c.lineWidth=.7/cam.zoom;c.strokeStyle=step===1?'rgba(28,54,35,.16)':'rgba(29,54,35,.22)';c.beginPath();
   for(let x=Math.ceil(b.minX/step)*step;x<=b.maxX;x+=step){c.moveTo(x*s,b.minZ*s);c.lineTo(x*s,b.maxZ*s);}
   for(let z=Math.ceil(b.minZ/step)*step;z<=b.maxZ;z+=step){c.moveTo(b.minX*s,z*s);c.lineTo(b.maxX*s,z*s);}c.stroke();
   const groups=[];for(const chunk of network.visibleChunks(b.minX,b.minZ,b.maxX,b.maxZ))for(const g of this.cache.get(chunk))groups.push(g);
   const junctions=new Map();
   for(const e of network.visibleShapes(b.minX,b.minZ,b.maxX,b.maxZ)){
    const a=network.junctions.get(e.a.x+','+e.a.z),z=network.junctions.get(e.b.x+','+e.b.z);
    groups.push(this.cache.getShape(e,a?.radius||0,z?.radius||0));
    for(const j of [a,z])if(j&&j.x>=b.minX&&j.x<=b.maxX&&j.z>=b.minZ&&j.z<=b.maxZ)junctions.set(j.id,j);
   }
   c.lineCap='round';c.lineJoin='round';
   for(const g of groups){c.strokeStyle=g.type.edge;c.lineWidth=width(g.type)+2*g.type.sidewalkWidth;c.stroke(g.surface);}
   for(const g of groups){c.strokeStyle=g.type.asphalt;c.lineWidth=width(g.type);c.stroke(g.surface);}
   c.lineCap='butt';
   for(const g of groups)if(g.type.medianWidth){c.strokeStyle=g.type.medianColor;c.lineWidth=g.type.medianWidth;c.stroke(g.median);}
   if(cam.zoom>.4){
    c.lineWidth=.35;
    for(const g of groups)if(g.type.marking){c.strokeStyle=g.type.marking;c.stroke(g.divider);c.strokeStyle=g.type.laneMarking;c.stroke(g.edgeLines);}
    c.setLineDash([3,3]);for(const g of groups)if(g.type.marking){c.strokeStyle=g.type.laneMarking;c.stroke(g.laneLines);}c.setLineDash([]);
   }
   if(cam.zoom>.4)for(const j of junctions.values())MetroJunctionMarkings.draw(c,j,network);
   c.restore();c.strokeStyle='#a7bc83';c.lineWidth=1.5/cam.zoom;c.strokeRect(0,0,size,size);
   this.visibleJunctions=[...junctions.values()];
   if(cam.zoom>.4)for(const j of junctions.values())MetroJunctionMarkings.drawSigns(c,j,network,cam,this.dpr);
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
  drawPreview(tool,network){
   const c=this.previewCtx,cam=this.camera;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.overlay.width,this.overlay.height);
   if(!tool.active||(!tool.hover&&!tool.selected))return;
   cam.transform(c,this.dpr);c.save();c.beginPath();c.rect(0,0,size,size);c.clip();
   const p=tool.hover,plan=tool.preview;
   function point(q,color,r=2.7){if(!q)return;c.beginPath();c.arc(q.x*s,q.z*s,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
   function path(e){c.moveTo(e.a.x*s,e.a.z*s);if(e.control)c.quadraticCurveTo(e.control.x*s,e.control.z*s,e.b.x*s,e.b.z*s);else c.lineTo(e.b.x*s,e.b.z*s);}
   function stroke(parts,t,color){c.beginPath();for(const e of parts)path(e);c.strokeStyle=color;c.lineWidth=width(t)+2*t.sidewalkWidth;c.lineCap='round';c.lineJoin='round';c.stroke();}
   function direction(e,t){if(t.lanesForward===t.lanesBackward)return;const a=MetroRoadShape.at(e,.4),b=MetroRoadShape.at(e,.6),dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(!d)return;const x=b.x*s,z=b.z*s,ux=dx/d,uz=dz/d;c.beginPath();c.moveTo(x-ux*6-uz*3,z-uz*6+ux*3);c.lineTo(x,z);c.lineTo(x-ux*6+uz*3,z-uz*6-ux*3);c.lineWidth=1.5;c.strokeStyle='#fff3a1';c.stroke();}
   if(tool.mode==='junction'){const j=network.junctions.get(tool.selected)||tool.target;if(j){c.strokeStyle='#72e4ef';c.lineWidth=1.2;c.beginPath();c.arc(j.x*s,j.z*s,j.radius+2,0,Math.PI*2);c.stroke();}c.restore();return;}
   if(tool.target&&tool.mode!=='inspect'){
    const e=tool.target,t=type(e.typeId);stroke([e],t,e.protectedRoad?'rgba(238,178,90,.75)':tool.mode==='demolish'?'rgba(238,106,99,.72)':'rgba(82,223,242,.72)');
    point(e.a,'#b1edff');point(e.b,'#b1edff');
    if(tool.mode==='split')point(MetroRoadShape.at(e,.5),'#f8dc85',3.5);
    if(e.control)point(e.control,'#f8dc85',3.5);
   }
   if(tool.mode==='inspect'&&(tool.selected||tool.target)){const e=network.edges.get(tool.selected)||tool.target;if(e){const t=type(e.typeId);stroke([e],t,'rgba(82,223,242,.46)');direction(e,t);point(e.a,'#b1edff');point(e.b,'#b1edff');}}
   else if(tool.selected){const e=network.edges.get(tool.selected);if(e){stroke(plan?.parts||[e],type(e.typeId),plan?.ok?'rgba(82,223,242,.66)':'rgba(238,106,99,.66)');point(e.a,'#b1edff');point(e.b,'#b1edff');point(p,'#f8dc85',3.5);}}
   else if(tool.typeId&&tool.anchor&&plan){const t=type(tool.typeId),parts=plan.parts||[{a:tool.anchor,b:plan.end||p}];stroke(parts,t,plan.ok?'rgba(82,223,242,.66)':'rgba(238,106,99,.66)');for(const e of parts)direction(e,t);point(tool.anchor,'#d8fbff');point(tool.control,'#f8dc85',3.5);if(plan.ok)for(const node of plan.previewNodes||[])point(node,'#b1edff',2);point(plan.end||p,'#70e7f6');}
   else if(tool.typeId)point(p,'#70e7f6');
   c.restore();
  }
 }
 return {Renderer};
})(MetroConfig,MetroRoadGeometry,window);
