'use strict';
const MetroRoadGeometry=(function geometryFactory(config,Path){
 const {map,type,width}=config,s=map.cellMetres;
 class GeometryCache{
  constructor(){this.cache=new WeakMap();this.builds=0;}
  get(chunk){
   const old=this.cache.get(chunk);if(old?.revision===chunk.revision)return old.groups;
   const groups=new Map();
   for(const e of chunk.edges.values()){
    let g=groups.get(e.typeId);if(!g){g={type:type(e.typeId),surface:new Path(),markings:new Path()};groups.set(e.typeId,g);}
    const ax=e.a.x*s,az=e.a.z*s,bx=e.b.x*s,bz=e.b.z*s;
    g.surface.moveTo(ax,az);g.surface.lineTo(bx,bz);
    const gap=Math.min(s*.45,width(g.type)*.75),dx=e.b.x-e.a.x,dz=e.b.z-e.a.z;
    g.markings.moveTo(ax+dx*gap,az+dz*gap);g.markings.lineTo(bx-dx*gap,bz-dz*gap);
   }
   const values=[...groups.values()];this.cache.set(chunk,{revision:chunk.revision,groups:values});this.builds++;return values;
  }
 }
 return {GeometryCache};
})(MetroConfig,Path2D);
