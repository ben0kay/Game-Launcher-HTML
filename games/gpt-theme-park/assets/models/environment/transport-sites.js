'use strict';
// Static mesh dispatch for completed transport assets and starter security.
const ParkTransportSiteModels=(()=>{
 function create(geo,model,lamp,parkingFactory,coachStop){
  const Coach=typeof ParkExteriorCoachMesh!=='undefined'?ParkExteriorCoachMesh:require('./transport/coach/mesh.js');
  const Port=typeof ParkExteriorPortMesh!=='undefined'?ParkExteriorPortMesh:require('./transport/port/mesh.js');
  const Bridge=typeof ParkExteriorBridgeMesh!=='undefined'?ParkExteriorBridgeMesh:require('./transport/bridge/mesh.js');
  const Security=typeof ParkExteriorSecurityMesh!=='undefined'?ParkExteriorSecurityMesh:require('./transport/security/mesh.js');
  let shadowsOnly=false;
  const box=(x,y,z,w,h,d,c)=>{if(!shadowsOnly||y+h>.45)geo.box(x,y,z,w,h,d,c)};
  const cylinder=(x,y,z,r1,r2,h,c,n)=>{if(!shadowsOnly||y+h>.45)geo.cylinder(x,y,z,r1,r2,h,c,n)};
  function basis(s){
   const sign=s.sign??1;
   const point=(u,v)=>s.axis==='x'?[s.along+sign*u,s.edge+sign*v]:[s.edge+sign*v,s.along-sign*u];
   const p=a=>{const [x,z]=point(a[0],a[2]);return [x,a[1],z]};
   return {point,box(u,y,v,w,h,d,c){const [x,z]=point(u,v);box(x,y,z,s.axis==='x'?w:d,h,s.axis==='x'?d:w,c)},
    quad(a,b,c,d,color){if(!shadowsOnly)geo.quad(p(a),p(b),p(c),p(d),color)},
    tri(a,b,c,color){if(!shadowsOnly)geo.tri(p(a),p(b),p(c),color)},
    disk(u,v,rx,rz,c,y){const [x,z]=point(u,v);if(!shadowsOnly)geo.disk(x,z,s.axis==='x'?rx:rz,s.axis==='x'?rz:rx,c,y)},
    lamp(u,v){const [x,z]=point(u,v);lamp(x,z)}};
  }
  function parking(s,part){
   const g=basis(s);
   // Same stall paint, accessible markings and driveway/aisle builder as starter lot.
   parkingFactory({...geo,box:g.box,quad:g.quad,disk:g.disk},{FRONTAGE:s.layout,PARKING_SLOTS:s.stalls.map(p=>p.local)},g.lamp).parking(part);
  }
  const context={geo,basis,box,cylinder,lamp,isShadowsOnly:()=>shadowsOnly};
  const builders=Object.freeze({parking,coach:Coach.create(context),port:Port.create(context),pedestrian_bridge:Bridge.create(context)});
  const security=Security.create(context);
  function drawSite(site,part){
   if(site.recipe==='main-bay-stop')coachStop(site.along,shadowsOnly,part);
   else if(site.type==='security_checkpoint')security.checkpoint(site,part,true);
   else builders[site.type]?.(site,part);
  }
  function drawCompleted(assets=[]){
   for(const asset of assets)drawSite(asset);
   const installed=new Set(assets.filter(a=>a.type==='security_checkpoint').map(a=>a.id));
   for(const plaza of model.MAP.securityPlazas)security.plaza(plaza,installed);
  }
  function drawCompletedShadows(assets){
   shadowsOnly=true;
   try{drawCompleted(assets)}finally{shadowsOnly=false}
  }
  return {drawSite,drawCompleted,drawCompletedShadows,securitySignal:security.signal};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTransportSiteModels;
