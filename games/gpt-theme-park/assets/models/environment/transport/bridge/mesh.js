'use strict';
const ParkExteriorBridgeMesh=(()=>{
 function create({geo,basis,box,cylinder,lamp,isShadowsOnly}){
  const road='#596778',concrete='#cbc9bc',paint='#f2e6c7',dark='#344e68';
  function bridge(s,part){
   const show=n=>part===undefined||part===n;
   const g=basis(s),w=s.width,h=s.clearance+s.deckThickness,rail=1.05;
   const slab='#b8c2c6',steel='#344e68',tread='#d6d8d3',stripe='#a4adb0';
   const rod=(u,y,v,U,Y,V,r,c)=>{
    const a=g.point(u,v),b=g.point(U,V);
    geo.rod([a[0],y,a[1]],[b[0],Y,b[1]],r,c,6);
   };
   // Deck underside stays above the whole carriageway. All columns and steps
   // are outside the road edges; the central span has no median obstruction.
   if(show(1))g.box(0,s.clearance,0,w,s.deckThickness,s.deckHalf*2,slab);
   for(const u of [-w/2+.10,w/2-.10]){
    if(show(1))g.box(u,s.clearance-.12,0,.16,.12,s.deckHalf*2,steel);
    if(!show(2))continue;
    for(let i=0;i<=4;i++)g.box(u,h,-s.deckHalf+i*s.deckHalf/2,.12,rail,.12,steel);
    rod(u,h+rail,-s.deckHalf,u,h+rail,s.deckHalf,.065,steel);
    rod(u,h+.48,-s.deckHalf,u,h+.48,s.deckHalf,.045,steel);
   }
   for(const sign of [-1,1]){
    const support=sign*(s.deckHalf-.35);
    if(show(0))for(const u of [-w/2+.32,w/2-.32])g.box(u,.15,support,.48,s.clearance-.15,.48,steel);
    // Each tread is a separate small static box, leaving the space under the
    // stair open instead of creating a solid wall across the promenade.
    const base=.15,rise=(h-base)/s.steps;
    if(show(1))for(let i=0;i<s.steps;i++){
     const y=h-i*rise,v=sign*(s.deckHalf+(i+.5)*s.stepRun);
     g.box(0,y-.16,v,w,.16,s.stepRun,tread);
     if(!isShadowsOnly())g.box(0,y+.004,v+sign*(s.stepRun/2-.045),w-.18,.008,.06,stripe);
    }
    for(const u of [-w/2+.10,w/2-.10]){
     if(show(1))rod(u,h-.24,sign*s.deckHalf,u,base+rise-.24,sign*s.reach,.095,steel);
     if(!show(2))continue;
     for(let i=0;i<=s.steps;i+=4){
      const y=h-i*rise,v=sign*(s.deckHalf+i*s.stepRun);
      g.box(u,y,v,.12,rail,.12,steel);
     }
     rod(u,h+rail,sign*s.deckHalf,u,base+rail,sign*s.reach,.065,steel);
     rod(u,h+.48,sign*s.deckHalf,u,base+.48,sign*s.reach,.045,steel);
    }
   }
  }
  return bridge;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorBridgeMesh;
