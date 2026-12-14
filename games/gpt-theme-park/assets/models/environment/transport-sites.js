'use strict';
// GATE-06A: authored transport site geometry. Pure mesh builders, no gameplay.
// GATE-06B calls drawSite for completed sites and drawReserved for unbuilt ones.
const ParkTransportSiteModels=(()=>{
 function create(geo,model,lamp,parkingFactory){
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
  function parking(s){
   const g=basis(s);
   // Same stall paint, accessible markings and driveway/aisle builder as starter lot.
   parkingFactory({...geo,box:g.box,quad:g.quad,disk:g.disk},{FRONTAGE:s.layout,PARKING_SLOTS:s.stalls.map(p=>p.local)},g.lamp).parking();
  }
  const context={geo,basis,box,cylinder,lamp,isShadowsOnly:()=>shadowsOnly};
  const builders=Object.freeze({parking,coach:Coach.create(context),port:Port.create(context),pedestrian_bridge:Bridge.create(context)});
  const security=Security.create(context);
  function drawSite(site){const fn=builders[site.type];if(fn)fn(site)}
  function drawReserved(site){
   const f=site.footprint,w=f.maxX-f.minX,d=f.maxZ-f.minZ,x=(f.minX+f.maxX)/2,z=(f.minZ+f.maxZ)/2;
   // Minimal ground outline; port outline stays on the dry side of its quay.
   const min=site.type==='port'?site.quayX+1:f.minX+.3,ww=f.maxX-min-.3,xx=min+ww/2;
   for(const Z of [f.minZ+.3,f.maxZ-.3])box(xx,.065,Z,ww,.02,.18,'#b6a775');
   for(const X of [min,f.maxX-.3])box(X,.065,z,.18,.02,d-.6,'#b6a775');
  }
  function drawPreview(){
   for(const s of model.MAP.transportSites??[])if(model.MAP.transportSitePreview)drawSite(s);else drawReserved(s);
   if(model.MAP.transportSitePreview)for(const b of model.MAP.pedestrianBridges??[])drawSite(b);
   for(const s of model.MAP.securityPlazas??[])security.plaza(s);
  }
  function drawPreviewShadows(){
   if(!model.MAP.transportSitePreview&&!model.MAP.securityPlazas?.length)return;
   shadowsOnly=true;try{drawPreview()}finally{shadowsOnly=false}
  }
  return {drawSite,drawReserved,drawPreview,drawPreviewShadows,securitySignal:security.signal};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTransportSiteModels;
