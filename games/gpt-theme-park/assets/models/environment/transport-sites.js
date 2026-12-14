'use strict';
// GATE-06A: authored transport site geometry. Pure mesh builders, no gameplay.
// GATE-06B calls drawSite for completed sites and drawReserved for unbuilt ones.
const ParkTransportSiteModels=(()=>{
 function create(geo,model,lamp,parkingFactory){
  const road='#596778',concrete='#cbc9bc',paint='#f2e6c7',dark='#344e68';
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
  function coach(s){
   const g=basis(s),w=s.width,d=s.depth;
   // Pull-off lane and tapered mouths; continuous pedestrian strip behind bay.
   g.box(0,.056,2.7,w-8,.05,5.4,road);
   for(const sign of [-1,1]){
    const a=[sign*(w/2),.108,0],b=[sign*(w/2-4),.108,5.4],c=[sign*(w/2-4),.108,0];
    if(sign===1)g.tri(a,c,b,road);else g.tri(a,b,c,road);
    g.box(sign*10,.121,2.7,.12,.012,4.7,paint);
   }
   g.box(0,.121,5.1,20,.012,.11,paint);
   for(let u=-9;u<=9;u+=3)g.box(u,.121,.28,1.6,.012,.12,paint);
   g.box(0,.06,(5.4+d)/2,w,.12,d-5.4,concrete);
   g.box(0,.18,5.55,w-4,.12,.22,'#a9aca6');
   // Low-profile shelter, bench, glazed rear and stop sign; outside driving envelope.
   for(const u of [-3,3])g.box(u,.18,8.2,.16,2.8,.16,dark);
   g.box(0,.18,9.2,6,.18,.15,dark);
   g.box(0,.36,9.2,5.7,2.35,.10,'#7199ac');
   g.box(0,2.98,8.2,6.6,.18,2.8,'#283e54');
   g.box(0,.62,8.8,5,.16,.52,'#b88e63');
   for(const u of [-2,2])g.box(u,.18,8.8,.14,.44,.4,dark);
   g.box(9,.18,8,.13,2.7,.13,dark);g.box(9,2.4,8,.75,.42,.14,'#367d9d');
   g.box(9,2.51,7.91,.42,.16,.025,paint);g.lamp(-12,8);
  }
  function port(s){
   const f=s.footprint,t=s.terminal,q=s.quayX,z=(f.minZ+f.maxZ)/2,d=f.maxZ-f.minZ;
   const a=s.approach,ax=(a.minX+a.maxX)/2;
   box(ax,.061,(a.minZ+a.maxZ)/2,a.maxX-a.minX,.065,a.maxZ-a.minZ,road);
   box(a.maxX-1,.13,(a.minZ+a.maxZ)/2,1.6,.055,a.maxZ-a.minZ,concrete);
   box((q+f.maxX)/2,.058,z,f.maxX-q,.10,d-1,concrete);
   // Quay, deck and pile-supported finger pier project over the water.
   box(q,-.55,z,5,.93,d-2,'#9ca5a5');
   box((f.minX+q)/2,.27,s.pierZ,q-f.minX,.17,8,'#9ca8b0');
   for(const X of [f.minX+2,q-3])for(const Z of [s.pierZ-3,s.pierZ+3])cylinder(X,-.8,Z,.34,.34,1.1,dark,8);
   box(q-1.8,.38,s.berth.z,1.2,.15,s.berthLength,'#e3dcc5');
   for(let Z=s.berth.z-s.berthLength/2+2;Z<s.berth.z+s.berthLength/2;Z+=7){
    cylinder(q-2,.53,Z,.35,.35,.55,dark,8);
    box(q-2.65,.15,Z,.8,.4,1.5,'#3a4652');
   }
   // Terminal: concrete plinth, blue glazed facade, roof overhang, clerestory,
   // passenger canopy, doors, ticket hall facade and two access ramps.
   box(t.x,.16,t.z,t.width+1,.28,t.depth+1,'#b7b8ad');
   box(t.x,.44,t.z,t.width,5,t.depth,'#e3e3d9');
   box(t.x,5.44,t.z,t.width+1.4,.42,t.depth+1.4,'#293f58');
   box(t.x,5.86,t.z,t.width*.65,.85,t.depth*.55,'#51758e');
   box(t.x,6.71,t.z,t.width*.69,.24,t.depth*.59,'#283f57');
   for(const sign of [-1,1]){
    const X=t.x+sign*(t.width/2+.025);
    for(let Z=t.z-t.depth/2+2;Z<t.z+t.depth/2-1;Z+=3){
     box(X,1.4,Z,.08,3.1,2.4,'#6797af');
     box(X,1.4,Z,.12,3.1,.10,dark);
    }
   }
   for(const sign of [-1,1]){
    const Z=t.z+sign*(t.depth/2+.025);
    for(let X=t.x-t.width/2+2;X<t.x+t.width/2-1;X+=3.5)box(X,1.4,Z,2.6,3.1,.08,'#6797af');
   }
   const entranceX=t.x+t.width/2,canopyX=entranceX+2.5;
   box(entranceX+.1,.44,t.z,.16,3.3,5.8,dark);
   for(const Z of [t.z-1.4,t.z+1.4])box(entranceX+.22,.54,Z,.1,2.8,2.55,'#89b8c4');
   box(canopyX,3.8,t.z,5.5,.22,12,'#344e68');
   for(const Z of [t.z-5,t.z+5])box(canopyX+1.9,.16,Z,.18,3.65,.18,dark);
   box(canopyX,3.48,t.z,5.1,.28,7,'#367d9d');
   box(t.x-t.width/2-2,.17,t.z,4.2,.22,8,'#aab5bc');
   box(entranceX+3,.17,t.z,6,.2,8,'#aab5bc');
   for(const Z of [f.minZ+5,f.maxZ-5]){lamp(q+5,Z);lamp(f.maxX-5,Z)}
   for(const Z of [z-15,z+15])box(f.maxX-5,.17,Z,4,.24,3,'#88a66a');
  }
  function bridge(s){
   const g=basis(s),w=s.width,h=s.clearance+s.deckThickness,rail=1.05;
   const slab='#b8c2c6',steel='#344e68',tread='#d6d8d3',stripe='#a4adb0';
   const rod=(u,y,v,U,Y,V,r,c)=>{
    const a=g.point(u,v),b=g.point(U,V);
    geo.rod([a[0],y,a[1]],[b[0],Y,b[1]],r,c,6);
   };
   // Deck underside stays above the whole carriageway. All columns and steps
   // are outside the road edges; the central span has no median obstruction.
   g.box(0,s.clearance,0,w,s.deckThickness,s.deckHalf*2,slab);
   for(const u of [-w/2+.10,w/2-.10]){
    g.box(u,s.clearance-.12,0,.16,.12,s.deckHalf*2,steel);
    for(let i=0;i<=4;i++)g.box(u,h,-s.deckHalf+i*s.deckHalf/2,.12,rail,.12,steel);
    rod(u,h+rail,-s.deckHalf,u,h+rail,s.deckHalf,.065,steel);
    rod(u,h+.48,-s.deckHalf,u,h+.48,s.deckHalf,.045,steel);
   }
   for(const sign of [-1,1]){
    const support=sign*(s.deckHalf-.35);
    for(const u of [-w/2+.32,w/2-.32])g.box(u,.15,support,.48,s.clearance-.15,.48,steel);
    // Each tread is a separate small static box, leaving the space under the
    // stair open instead of creating a solid wall across the promenade.
    const base=.15,rise=(h-base)/s.steps;
    for(let i=0;i<s.steps;i++){
     const y=h-i*rise,v=sign*(s.deckHalf+(i+.5)*s.stepRun);
     g.box(0,y-.16,v,w,.16,s.stepRun,tread);
     if(!shadowsOnly)g.box(0,y+.004,v+sign*(s.stepRun/2-.045),w-.18,.008,.06,stripe);
    }
    for(const u of [-w/2+.10,w/2-.10]){
     rod(u,h-.24,sign*s.deckHalf,u,base+rise-.24,sign*s.reach,.095,steel);
     for(let i=0;i<=s.steps;i+=4){
      const y=h-i*rise,v=sign*(s.deckHalf+i*s.stepRun);
      g.box(u,y,v,.12,rail,.12,steel);
     }
     rod(u,h+rail,sign*s.deckHalf,u,base+rail,sign*s.reach,.065,steel);
     rod(u,h+.48,sign*s.deckHalf,u,base+.48,sign*s.reach,.045,steel);
    }
   }
  }
  const builders={parking,coach,port,pedestrian_bridge:bridge};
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
  }
  function drawPreviewShadows(){
   if(!model.MAP.transportSitePreview)return;
   shadowsOnly=true;try{drawPreview()}finally{shadowsOnly=false}
  }
  return {drawSite,drawReserved,drawPreview,drawPreviewShadows};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTransportSiteModels;
