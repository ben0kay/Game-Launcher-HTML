'use strict';
const ParkExteriorSecurityMesh=(()=>{
 function create({basis,box,isShadowsOnly}){
  const steel='#344e68',trim='#8298a6',panel='#c6d3d7',glass='#789dac',mark='#a3ada8';
  function checkpoint(s){
   const g=basis(s),d=s.dimensions,w=d.width,p=d.passageWidth,depth=d.depth;
   if(!s.installed){
    if(!isShadowsOnly())for(const u of [-w/2+.10,w/2-.10])for(const v of [-depth/2+.10,depth/2-.10]){
     g.box(u,.15,v,.18,.018,.65,mark);g.box(u,.15,v,.65,.018,.18,mark);
    }
    return;
   }
   const post=(w-p)/2;
   for(const side of [-1,1]){
    const u=side*(p/2+post/2);
    g.box(u,.15,0,post,.17,depth-.12,'#a9b3b4');
    g.box(u,.32,0,post-.08,d.height-.66,depth-.28,steel);
    g.box(u,.53,0,post-.04,.75,depth-.12,panel);
    g.box(u,1.50,0,post-.03,.70,depth-.10,glass);
    g.box(u,2.52,0,post-.02,.22,depth-.08,trim);
    g.box(side*(p/2+.07),1.05,-.62,.10,.12,1.1,trim);
   }
   g.box(0,d.height-.28,0,w,.28,depth,steel);
   g.box(0,d.height-.10,0,w,.10,depth,trim);
   g.box(0,d.height-.23,depth/2-.025,.88,.13,.05,'#b8c6ce');
   g.box(w/2-.22,d.height-.20,depth/2-.03,.14,.13,.06,'#9ba7aa');
   if(!isShadowsOnly()){
    g.box(0,.155,0,p,.018,depth-.12,'#b0b9b7');
    for(const v of [-1.12,1.12])g.box(0,.177,v,p-.12,.008,.09,'#e6d9a9');
   }
  }
  function plaza(s){
   if(!isShadowsOnly()){
    for(const f of s.waitingSections){
     const w=f.maxX-f.minX,d=f.maxZ-f.minZ,x=(f.minX+f.maxX)/2,z=(f.minZ+f.maxZ)/2;
     for(const Z of [f.minZ+.12,f.maxZ-.12])box(x,.151,Z,w-.24,.012,.065,mark);
     for(const X of [f.minX+.12,f.maxX-.12])box(X,.151,z,.065,.012,d-.24,mark);
    }
    const f=s.bypass,x=(f.minX+f.maxX)/2,z=(f.minZ+f.maxZ)/2;
    if(f.maxZ-f.minZ>=f.maxX-f.minX)for(const X of [f.minX+.1,f.maxX-.1])box(X,.151,z,.08,.012,f.maxZ-f.minZ,'#e5d9b1');
    else for(const Z of [f.minZ+.1,f.maxZ-.1])box(x,.151,Z,f.maxX-f.minX,.012,.08,'#e5d9b1');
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
