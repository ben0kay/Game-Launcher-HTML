'use strict';
const ParkExteriorBridgeDefinition=(()=>{
 // Pedestrian-only clearance and stairs; map placement validates the landings.
 const dimensions=Object.freeze({width:3.6,clearance:5.3,deckThickness:.25,overhang:1,steps:20,stepRun:.55});
 function compile(b,site,{r,land,build,f,sites,occupied,encloses,overlaps,requireMap}){
   const {width,clearance,deckThickness,steps,stepRun,overhang}=dimensions,deckHalf=r.width/2+overhang,reach=deckHalf+steps*stepRun;
   const point=(u,v)=>Object.freeze(r.axis==='x'?{x:site.along+u,z:r.center+v}:{x:r.center+v,z:site.along-u});
   const rect=(a,c)=>Object.freeze({minX:Math.min(a.x,c.x),maxX:Math.max(a.x,c.x),minZ:Math.min(a.z,c.z),maxZ:Math.max(a.z,c.z)});
   const footprint=rect(point(-width/2,-reach),point(width/2,reach));
   const inner=rect(point(-width/2,-reach),point(width/2,-r.width/2));
   const outer=rect(point(-width/2,r.width/2),point(width/2,reach));
   requireMap(encloses(land,footprint)&&!overlaps(build,footprint)&&
    site.along-width/2>=r.from&&site.along+width/2<=r.to&&encloses(site.footprint,outer)&&
    f.interiorPromenade?.some(p=>encloses(p,inner))&&
    !sites.some(s=>s!==site&&(overlaps(s.footprint,footprint)||(s.approach&&overlaps(s.approach,footprint))))&&
    !occupied.some(p=>overlaps(p,footprint)),'pedestrian bridge landing '+b.id);
   occupied.push(footprint);
   return Object.freeze({id:b.id,type:'pedestrian_bridge',parkingSiteId:site.id,roadId:r.id,axis:r.axis,along:site.along,edge:r.center,
    width,clearance,deckThickness,deckHalf,steps,stepRun,reach,footprint,innerLanding:point(0,-reach),outerLanding:point(0,reach),pedestrianOnly:true});
 }
 return {dimensions,compile};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorBridgeDefinition;
