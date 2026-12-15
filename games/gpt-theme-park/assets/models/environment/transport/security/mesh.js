'use strict';
const ParkExteriorSecurityMesh=(()=>{
 const Definition=typeof ParkExteriorSecurityDefinition!=='undefined'?ParkExteriorSecurityDefinition:require('./definition.js');
 function create({basis,box,isShadowsOnly}){
  const steel='#344e68',trim='#8298a6',panel='#c6d3d7',glass='#789dac',mark='#a3ada8';
  function checkpoint(s,part,force=false){
   const show=n=>part===undefined||part===n;
   const g=basis(s),d=s.dimensions,w=d.width,p=d.passageWidth,depth=d.depth;
   if(!s.installed&&!force)return;
   const post=(w-p)/2;
   if(show(0))for(const side of [-1,1]){
    const u=side*(p/2+post/2);
    g.box(u,.15,0,post,.17,depth-.12,'#a9b3b4');
    g.box(u,.32,0,post-.08,d.height-.66,depth-.28,steel);
    g.box(u,.53,0,post-.04,.75,depth-.12,panel);
    g.box(u,1.50,0,post-.03,.70,depth-.10,glass);
    g.box(u,2.52,0,post-.02,.22,depth-.08,trim);
    g.box(side*(p/2+.07),1.05,-.62,.10,.12,1.1,trim);
   }
   if(show(1)){g.box(0,d.height-.28,0,w,.28,depth,steel);
   g.box(0,d.height-.10,0,w,.10,depth,trim);
   g.box(0,d.height-.23,depth/2-.025,.88,.13,.05,'#b8c6ce');
   g.box(w/2-.22,d.height-.20,depth/2-.03,.14,.13,.06,'#9ba7aa');}
   if(show(2)&&!isShadowsOnly()){
    g.box(0,.155,0,p,.018,depth-.12,'#b0b9b7');
    for(const v of [-1.12,1.12])g.box(0,.177,v,p-.12,.008,.09,'#e6d9a9');
   }
  }
  // Cream masonry, teal cap and evenly spaced piers echo the grand gate.
  function securityWall(w){
   const b=w.bounds,x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2,dx=b.maxX-b.minX,dz=b.maxZ-b.minZ;
   const horizontal=dx>dz,length=horizontal?dx:dz;
   const segment=(offset,y,span,height,thick,color)=>box(x+(horizontal?offset:0),y,z+(horizontal?0:offset),horizontal?span:thick,height,horizontal?thick:span,color);
   const height=w.kind==='screening'?1.65:1.45,thick=Math.min(dx,dz);
   segment(0,.09,length,.16,thick,'#9a9686');
   segment(0,.25,length,height-.25,thick,'#e3d5b3');
   segment(0,height,length,.12,thick,'#345b69');
   const bays=Math.max(1,Math.ceil(length/4.5));
   for(let i=0;i<bays;i++){
    const offset=(i+.5)*length/bays-length/2;
    segment(offset,.12,Math.min(.32,length/bays),height,thick,'#b6ad96');
    segment(offset,height+.12,Math.min(.36,length/bays),.08,thick,'#c6a66a');
   }
  }
  function exitPortal(s){
   const g=basis(s),half=s.width/2;
   for(const side of [-1,1]){
    g.box(side*(half-.24),.09,0,.28,2.65,.35,steel);
    g.box(side*(half-.24),2.70,0,.36,.12,.43,'#c6a66a');
   }
   g.box(0,2.78,0,s.width-.2,.28,.38,steel);
   // Outward-only direction is visible both on the lintel and on the pavement.
   g.box(0,2.84,.205,.70,.13,.04,'#e9e2b6');
   if(!isShadowsOnly()){
    for(const v of [-2.7,2.7]){
     g.box(0,.151,v-.35,.24,.012,.90,'#e9dcaa');
     for(let i=0;i<4;i++)g.box(0,.151,v+i*.13,1.14-i*.27,.012,.14,'#e9dcaa');
    }
   }
  }
  function plaza(s,completed){
   for(const w of Definition.wallsFor(s,completed))securityWall(w);
   for(const portal of s.exitPortals??(s.exitPortal?[s.exitPortal]:[]))exitPortal(portal);
   if(!isShadowsOnly()){
    for(const f of s.waitingSections){
     const w=f.maxX-f.minX,d=f.maxZ-f.minZ,x=(f.minX+f.maxX)/2,z=(f.minZ+f.maxZ)/2;
     if(s.exitPortal)box(x,.125,z,w-.10,.015,d-.10,'#ded6bc');
     for(const Z of [f.minZ+.12,f.maxZ-.12])box(x,.151,Z,w-.24,.012,.065,mark);
     for(const X of [f.minX+.12,f.maxX-.12])box(X,.151,z,.065,.012,d-.24,mark);
    }
    for(const f of s.bypasses??[s.bypass]){
    const x=(f.minX+f.maxX)/2,z=(f.minZ+f.maxZ)/2;
    if(f.maxZ-f.minZ>=f.maxX-f.minX)for(const X of [f.minX+.1,f.maxX-.1])box(X,.151,z,.08,.012,f.maxZ-f.minZ,'#e5d9b1');
    else for(const Z of [f.minZ+.1,f.maxZ-.1])box(x,.151,Z,f.maxX-f.minX,.012,.08,'#e5d9b1');
    }
   }
   for(const lane of s.slots)checkpoint(lane);
  }
  function signal(s,phase,arm=0){
   const g=basis(s),d=s.dimensions;
   const color=phase==='screening'?'#e96759':phase==='called'?'#f0ba51':phase==='closed'?'#687580':'#62c98b';
   g.box(d.width/2-.22,d.height-.20,d.depth/2+.015,.17,.16,.07,color);
   if(arm>0){const width=d.passageWidth*arm;g.box(-d.passageWidth/2+width/2,1.05,d.depth/2-.25,width,.10,.12,'#d4aa6e')}
  }
  return {checkpoint,plaza,signal};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorSecurityMesh;
