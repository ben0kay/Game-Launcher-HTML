'use strict';
const ParkExteriorPortDefinition=(()=>{
 // The map authors the shore and terminal placement; the asset owns its
 // physical layout checks, pier and berth socket derivation.
 const dimensions=Object.freeze({pierInset:5,pierDepth:8,berthStart:4,berthOffset:8,minBerthLength:30});
 function compile(s,{axis,edge,r,roadAccess,finite,rectangle,requireMap,encloses,dry,arrival,shore,claim,point}){
    requireMap(axis==='x'&&finite(s.quayX)&&finite(s.approachWidth)&&s.approachWidth>=8&&finite(s.berthLength)&&s.berthLength>=dimensions.minBerthLength,'port layout');
    const footprint=rectangle(s.footprint,finite,'port footprint'),t=s.terminal;
    requireMap(t&&[t.x,t.z,t.width,t.depth].every(finite)&&t.width>=16&&t.depth>=12,'port terminal');
    const terminal=Object.freeze({...t}),tb={minX:t.x-t.width/2,maxX:t.x+t.width/2,minZ:t.z-t.depth/2,maxZ:t.z+t.depth/2};
    const approach=rectangle({minX:s.along-s.approachWidth/2,maxX:s.along+s.approachWidth/2,minZ:edge,maxZ:footprint.minZ},finite,'port approach');
    requireMap(approach.minX>=r.from&&approach.maxX<=r.to&&approach.minX>=footprint.minX&&approach.maxX<=footprint.maxX&&
     footprint.minZ>=arrival.startZ&&footprint.minX+12<=s.quayX&&s.quayX+8<footprint.maxX&&
     s.berthLength<=footprint.maxZ-footprint.minZ-14&&encloses(footprint,tb)&&tb.minX>=s.quayX+4&&dry(tb)&&
     [footprint.minZ,footprint.maxZ,...arrival.shore.filter(p=>p.z>footprint.minZ&&p.z<footprint.maxZ).map(p=>p.z)].every(z=>Math.abs(shore(z)-s.quayX)<1e-7),'port shore/access '+s.id);
    claim(footprint,s.id,true);claim(approach,s.id);
    return Object.freeze({id:s.id,type:s.type,label:s.label,price:s.price,roadId:r.id,axis,along:s.along,edge,footprint,approach,terminal,quayX:s.quayX,berthLength:s.berthLength,roadAccess,
     pedestrianAccess:point(s.along,footprint.minZ),berth:point(s.quayX-dimensions.berthOffset,footprint.minZ+dimensions.berthStart+s.berthLength/2),pierZ:footprint.maxZ-dimensions.pierInset,capacity:1});
 }
 return {dimensions,compile};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorPortDefinition;
