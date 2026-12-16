'use strict';
const ParkHedgeMazeModel=(()=>{
 function create(geo){
  const {palette,tri,quad,box,cylinder,sphere,rod,surface}=geo;
 // Generic open-air hedge art uses the authoritative walk-through grid.
 function hedgeMaze(x,z,item,part){
  const {layout}=item.service.walkthrough,w=item.w,h=item.h;
  // Match Trimmed hedge / Long hedge foliage, with a slightly brighter body.
  const grass=surface('#8dcd58','meadow'),body=surface('#51965a','foliage');
  const crowns=['#6cac63','#72ad65','#619f59'].map(c=>surface(c,'foliage'));
  if(part==='station'){box(x,.015,z,w*2,.055,h*2,grass);return;}
  if(part!=='track')box(x,.015,z,w*2,.055,h*2,grass);
  // Narrow straight runs extend to the shared cell edge only where connected.
  // At bends/junctions the local rectangle widens to maintain continuous joins.
  // Neither paving nor hedge geometry changes the authored corridor graph.
  function bounds(r,c,kind,half){
   const same=(R,C)=>layout[R]?.[C]===kind;
   const left=same(r,c-1)?1:half,right=same(r,c+1)?1:half;
   const back=same(r-1,c)?1:half,front=same(r+1,c)||(kind==='.'&&r===h-1)?1:half;
   return {dx:(right-left)/2,dz:(front-back)/2,width:left+right,depth:back+front};
  }
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){
   const X=x+2*c+1-w,Z=z+2*r+1-h;
   if(layout[r][c]==='#'){
    const {dx,dz,width,depth}=bounds(r,c,'#',.72);
    box(X+dx,.055,Z+dz,width,1.44,depth,body);
    geo.beveledBox(X+dx,1.46,Z+dz,width,.28,depth,crowns[(r+c)%3],.09);
   }else{
    const {dx,dz,width,depth}=bounds(r,c,'.',.68);
    box(X+dx,.071,Z+dz,width,.025,depth,surface((r+c)%2?'#e2d1ad':'#d9c7a2','gardenPath'));
   }
  }
  // Gateway posts flank the same central entry used by visitors.
  const front=z+h-.25;
  for(const d of [-1,1])box(x+d*1.19,.055,front,.27,2.14,.38,'#766345');
  box(x,2.1,front,2.65,.22,.44,'#766345');
  box(x,1.96,front+.25,1.42,.28,.08,'#51965a');
 }
  return {build:({x,z,item,part})=>hedgeMaze(x,z,item,part)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkHedgeMazeModel;
