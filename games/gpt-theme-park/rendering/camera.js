'use strict';
// Orthographic camera and CSS-pixel world projection. Input gestures stay in app.js.
const ParkCamera=(()=>{
 const assetHeight=(item,id)=>item.height??(item.cat==='paths'?.2:item.cat==='shops'?3.5:id==='tree'?4:1.1);
 function create(canvas,ParkModel){
  const {STARTER:S,FRONTAGE:F,TILE}=ParkModel;
  const defaultYaw=.58,minSpan=7;
  const camera={x:S.x+S.w/2,z:S.z+S.h/2+2,yaw:defaultYaw,span:45};
 const elev=.72;
 function aspect(){return Math.max(.1,canvas.clientWidth/Math.max(1,canvas.clientHeight))}
 // Generic one-shot camera focus, independent of employee/guest logic.
 let focusTarget=null;
 function focusAt(x,z,smooth=true){
  if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  const span=Math.max(minSpan,Math.min(camera.span,16/Math.min(1,aspect())));
  if(smooth)focusTarget={x,z,span};else{focusTarget=null;Object.assign(camera,{x,z,span})}
  return true;
 }
 function cancelFocus(){focusTarget=null}
 function stepFocus(dt){
  if(!focusTarget)return false;
  const t=focusTarget,k=1-Math.exp(-Math.max(0,dt)*11);
  for(const key of ['x','z','span'])camera[key]+=(t[key]-camera[key])*k;
  if(Math.max(Math.abs(camera.x-t.x),Math.abs(camera.z-t.z),Math.abs(camera.span-t.span))<.04){Object.assign(camera,t);focusTarget=null}
  return true;
 }
 function focusing(){return !!focusTarget}
 function fit(parcels=[]){cancelFocus();
  let minX=S.x,minZ=S.z,maxX=S.x+S.w;
  for(const p of parcels){minX=Math.min(minX,p.x*TILE);minZ=Math.min(minZ,p.z*TILE);maxX=Math.max(maxX,(p.x+ParkModel.PLOT)*TILE)}
  camera.x=(minX+maxX)/2;camera.z=(minZ+F.roadNear)/2;
  camera.span=Math.max((F.roadNear-minZ)/2,(maxX-minX+38)/2/aspect());
 }
 function overview(){cancelFocus();const L=ParkModel.LAND;camera.x=(L.minX+L.maxX)/2;camera.z=(L.minZ+L.maxZ)/2;const radius=Math.hypot(L.maxX-L.minX,L.maxZ-L.minZ)/2;camera.span=Math.max(radius,radius/aspect())}
 function entrance(){cancelFocus();camera.x=F.gateX;camera.z=F.gateZ-10;camera.span=Math.max(23,17/aspect())}
 function resetHeading(){cancelFocus();camera.yaw=defaultYaw}
 function getCameraHeading(){return camera.yaw}
 function getZoomPercent(){return 100*minSpan/camera.span}
 function projectionKey(){return camera.x+'|'+camera.z+'|'+camera.yaw+'|'+camera.span}
 function rotate(a){cancelFocus();camera.yaw=(camera.yaw+a)%(Math.PI*2)}
 function zoom(f){cancelFocus();const L=ParkModel.LAND,radius=L?Math.max(420,Math.hypot(L.maxX-L.minX,L.maxZ-L.minZ)/2):420;camera.span=Math.max(minSpan,Math.min(Math.max(radius,radius/aspect()),camera.span*Math.sqrt(f)))}
 function pan(dx,dy){cancelFocus();const unit=2*camera.span/Math.max(1,canvas.clientHeight),c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),v=dy*unit/Math.sin(elev);camera.x=Math.max(ParkModel.LAND.minX-10,Math.min(ParkModel.LAND.maxX+10,camera.x-dx*unit*c-v*s));camera.z=Math.max(ParkModel.LAND.minZ-10,Math.min(ParkModel.LAND.maxZ+10,camera.z+dx*unit*s-v*c))}
 // Normal asset picking is a ground-plane footprint query, not a ray
 // against the conservative physical/operating box. The latter deliberately
 // includes empty air for coaster clearance and must not intercept the cursor.
 function hitStructure(clientX,clientY,builds,mapTarget=null){
  const p=pick(clientX,clientY);if(!p)return null;
  const x=Math.floor(p.x/TILE),z=Math.floor(p.z/TILE);
  // The permanent entrance has its own authored map selection envelope.
  // Retain its existing elevated hit behavior, independent of placeable assets.
  if(mapTarget?.mapEntrance){
   const f=mapTarget.f,sx=Math.sin(camera.yaw)/Math.tan(elev),sz=Math.cos(camera.yaw)/Math.tan(elev);
   let lo=0,hi=mapTarget.height;
   for(const [v,d,a,e] of [[p.x,sx,f.x*TILE,(f.x+f.w)*TILE],[p.z,sz,f.z*TILE,(f.z+f.h)*TILE]]){
    if(Math.abs(d)<1e-8){if(v<a||v>e){lo=1;hi=0}}
    else{const t1=(a-v)/d,t2=(e-v)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2))}
   }
   if(lo<=hi)return mapTarget;
  }
  for(const b of builds){
   const item=ParkModel.items[b.id];if(!item||item.cat==='paths')continue;
   const f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
   if(f&&x>=f.x&&x<f.x+f.w&&z>=f.z&&z<f.z+f.h)return b;
  }
  return null;
 }
 function pick(clientX,clientY){const r=canvas.getBoundingClientRect(),a=r.width/r.height;if(!r.width||!r.height)return null;const u=((clientX-r.left)/r.width*2-1)*camera.span*a,v=-((1-(clientY-r.top)/r.height*2)*camera.span)/Math.sin(elev),c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);return {x:camera.x+u*c+v*s,z:camera.z-u*s+v*c}}
 function projector(r=canvas.getBoundingClientRect()){
  const a=r.width/Math.max(1,r.height),c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),se=Math.sin(elev),ce=Math.cos(elev),cx=camera.x,cz=camera.z,span=camera.span;
  const horizontal=2*span*a,vertical=2*span;
  return (x,y,z)=>{const dx=x-cx,dz=z-cz;return {x:r.left+r.width*(.5+(dx*c-dz*s)/horizontal),y:r.top+r.height*(.5-(-dx*s*se+y*ce-dz*c*se)/vertical),span}};
 }
 function project(x,y,z){return projector()(x,y,z)}
 // Camera-facing flat crowd markers reuse the orthographic axes.
 function crowdBillboard(height){
  const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),se=Math.sin(elev),ce=Math.cos(elev),unit=2*camera.span/Math.max(1,height);
  return {rx:c,rz:-s,ux:-s*se,uy:ce,uz:-c*se,nx:s*ce,ny:se,nz:c*ce,minW:.5*unit,minH:.75*unit};
 }
 // Snapshot the actual orthographic drawing-buffer projection once per frame.
 // Conservative screen-frustum rejection only: never reject on depth.
 function sphereVisibility(width,height,marginPixels=8){
  if(!(width>0&&height>0&&Number.isFinite(camera.span)))return ()=>true;
  const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),se=Math.sin(elev),ce=Math.cos(elev);
  const cx=camera.x,cz=camera.z,span=camera.span,margin=2*span*Math.max(0,marginPixels)/height;
  const halfW=span*width/height+margin,halfH=span+margin;
  return (x,y,z,radius)=>{
   if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!Number.isFinite(radius)||radius<0)return true;
   const dx=x-cx,dz=z-cz;
   return Math.abs(dx*c-dz*s)<=halfW+radius&&Math.abs(-dx*s*se+y*ce-dz*c*se)<=halfH+radius;
  };
 }
 // Preserve the title diorama framing and actual drawing-buffer aspect ratio.
 function applyProjection(gl,loc,menu,width,height,menuPhase=0){
  gl.uniform4f(loc.uClip,.0009,0,0,1);
  const a=width/height,yaw=menu?.58+.028*Math.sin(menuPhase):camera.yaw,el=menu?.67+.009*Math.sin(menuPhase*2):elev,c=Math.cos(yaw),s=Math.sin(yaw),ce=Math.cos(el),se=Math.sin(el);
 gl.uniform3f(loc.uRight,c,0,-s);gl.uniform3f(loc.uUp,-s*se,ce,-c*se);gl.uniform3f(loc.uForward,s*ce,se,c*ce);gl.uniform3f(loc.uCenter,menu?14:camera.x,menu?2:0,menu?14:camera.z);const span=menu?Math.max(a>1.15?21:19,23/a):camera.span;gl.uniform2f(loc.uScale,1/(span*a),1/span);gl.uniform2f(loc.uOffset,menu&&a>1.15?.35:0,menu&&a<=1.15?.43:0);
 }
 return {fit,overview,entrance,pan,rotate,zoom,resetHeading,getCameraHeading,getZoomPercent,focusAt,stepFocus,focusing,cancelFocus,pick,project,projector,projectionKey,crowdBillboard,hitStructure,sphereVisibility,applyProjection,get span(){return camera.span}};
 }
 return {create,assetHeight};
})();
if(typeof module!=='undefined')module.exports=ParkCamera;
