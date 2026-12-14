'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const item=require(root+'assets/definitions.js').find(d=>d.id==='hedge_maze');
const Geometry=require(root+'assets/models/geometry.js'),Shops=require(root+'assets/models/shops.js');
function audit(item,Geometry,Shops,assert){
 const {layout}=item.service.walkthrough,verts=[],walls=[],paths=[];
 const geo=Geometry.create(()=>verts),box=geo.box;
 geo.box=(x,y,z,w,h,d,color)=>{
  if(color?.[1]===geo.materials.foliage.id)walls.push({x,z,w,d,h});
  if(color?.[1]===geo.materials.gardenPath.id)paths.push({x,z,w,d});
  box(x,y,z,w,h,d,color);
 };
 const model=Shops.create(geo,{}).models.hedge_maze;
 model.build({x:0,z:0,item,part:null});
 assert(verts.length>0&&verts.length%30===0);
 assert(verts.every(Number.isFinite));
 for(let i=0;i<verts.length;i+=10){
  assert(Math.abs(verts[i])<=item.w+.05&&Math.abs(verts[i+2])<=item.h+.05);
  assert(verts[i+1]>=0&&verts[i+1]<=item.height);
 }
 const contains=(rects,x,z)=>rects.some(q=>Math.abs(x-q.x)<=q.w/2+1e-8&&Math.abs(z-q.z)<=q.d/2+1e-8);
 assert(walls.some(q=>Math.min(q.w,q.d)<1.5&&q.h>=1.44));
 assert(paths.some(q=>Math.min(q.w,q.d)<=1.36+1e-8));
 for(let r=0;r<item.h;r++)for(let c=0;c<item.w;c++){
  const x=2*c+1-item.w,z=2*r+1-item.h,kind=layout[r][c],rects=kind==='.'?paths:walls;
  assert(contains(rects,x,z),'cell centre covered');
  if(kind==='.')assert(!contains(walls,x,z),'walkway centre clear');
  for(const [dc,dr] of [[1,0],[0,1]])if(layout[r+dr]?.[c+dc]===kind){
   for(let n=0;n<=20;n++){const X=x+dc*n/10,Z=z+dr*n/10;
    assert(contains(rects,X,Z),'connected run without gaps');
    if(kind==='.')assert(!contains(walls,X,Z),'connected walking centreline clear');
   }
  }
 }
 assert(contains(paths,0,item.h),'paving meets public entrance');
 return verts.length/30;
}
console.log('Hedge Maze mesh: '+audit(item,Geometry,Shops,assert)+' finite triangles, connected narrower paths and hedges, clear centreline and footprint/height checks passed.');
