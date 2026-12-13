'use strict';
(function(R){
 const L=R.cabLayout;
 const definitions=Object.freeze([
  Object.freeze({id:'engine',label:'Steam supply enable / disable',plate:'STEAM',type:'button',center:[.05,L.switches.y,L.switches.z],radius:.083}),
  Object.freeze({id:'wiper',label:'Front window wipers',type:'button',center:[.32,L.switches.y,L.switches.z],radius:.060,plate:'WIPER'}),
  Object.freeze({id:'cab-light',label:'Cab light',type:'button',center:[.59,L.switches.y,L.switches.z],radius:.060,plate:'CAB LIGHT'}),
  Object.freeze({id:'throttle',label:'Steam regulator',plate:'REGULATOR',type:'lever',x:-.78,y:L.lever.pivotY,z:L.lever.z,radius:.108,min:0,max:8}),
  Object.freeze({id:'brake',label:'Service brake',type:'lever',x:1.00,y:L.lever.pivotY,z:L.lever.z,radius:.108,min:0,max:1})
 ]);
 const byId=Object.fromEntries(definitions.map(d=>[d.id,d]));
 function pivot(d){return [d.x,d.y,d.z];}
 function handle(d,t){
  const v=t[d.id]/d.max,angle=(v-.5)*1.28;
  return [d.x,d.y+.25*Math.cos(angle),d.z-.25*Math.sin(angle)];
 }
 function center(d,t){return d.type==='button'?d.center:handle(d,t);}
 function value(d,t){
  if(d.id==='wiper')return t.wipers?'On':t.wiperPhase>0?'Parking':'Off';
  if(d.id==='cab-light')return t.cabLight?'On':'Off';
  if(d.id==='engine')return t.engine==='starting'?'Opening steam…':t.engine==='running'?'Steam ready':'Closed';
  return d.id==='throttle'?(t.throttle===0?'Idle':'Notch '+t.throttle+'/8'):Math.round(t.brake*100)+'%';
 }
 function activate(t,id){if(id==='engine')R.physics.toggleEngine(t);else R.accessories.toggle(t,id);}
 function change(t,id,v){if(id==='throttle')R.physics.setThrottle(t,v);if(id==='brake')R.physics.setBrake(t,v);}
 function pick(camera,train,nx,ny){
  // Ray in the same camera basis used by WebGL; hit local cab control volumes.
  const dir=R.mesh.unit(camera.forward[0]+camera.right[0]*nx*camera.aspect/R.config.focal+camera.up[0]*ny/R.config.focal,
   camera.forward[1]+camera.right[1]*nx*camera.aspect/R.config.focal+camera.up[1]*ny/R.config.focal,
   camera.forward[2]+camera.right[2]*nx*camera.aspect/R.config.focal+camera.up[2]*ny/R.config.focal);
  const frame=R.route.frame(R.train.pose(train)),origin=[camera.x,camera.y,camera.z];
  let hit=null,best=Infinity;
  for(const d of definitions){
   const p=R.route.point(frame,center(d,train)),dx=p[0]-origin[0],dy=p[1]-origin[1],dz=p[2]-origin[2],along=dx*dir[0]+dy*dir[1]+dz*dir[2];
   if(along<=0||along>3)continue;
   const perp=dx*dx+dy*dy+dz*dz-along*along;
   if(perp>d.radius*d.radius)continue;
   const depth=along-Math.sqrt(Math.max(0,d.radius*d.radius-perp));if(depth<best){best=depth;hit=d;}
  }
  return hit;
 }
 function project(camera,train,d){
  const p=R.route.point(R.route.frame(R.train.pose(train)),center(d,train)),dx=p[0]-camera.x,dy=p[1]-camera.y,dz=p[2]-camera.z;
  const dot=a=>dx*a[0]+dy*a[1]+dz*a[2],z=dot(camera.forward);
  return z>R.config.near?{x:dot(camera.right)*R.config.focal/(z*camera.aspect),y:dot(camera.up)*R.config.focal/z}:null;
 }
 R.controls={definitions,byId,pivot,handle,center,value,activate,change,pick,project};
})(globalThis.Rail);
