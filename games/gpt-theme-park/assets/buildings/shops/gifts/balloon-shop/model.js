'use strict';
const ParkBalloonShopModel=(()=>{
 function create(geo,ParkModel){
  const {box,cylinder,sphere,rod,roof,vertexCount}=geo;
 function balloonShop(x,z,part){
  const plum='#795d9d',cream='#f7e2c2',pink='#d97697',teal='#4ca9ad',gold='#e8ba67';
  if(part==='site'){
   box(x,.035,z,3.78,.10,3.74,'#c5b59b');
   for(const X of [-1.65,1.65])for(const Z of [-1.58,1.58]){
    box(x+X,.14,z+Z,.20,.18,.20,'#8b7b63');
    rod([x+X,.32,z+Z],[x+X,2.55,z+Z],.055,'#c18b45',5);
   }
   for(const Z of [-1.58,1.58])rod([x-1.65,2.25,z+Z],[x+1.65,2.25,z+Z],.045,'#c18b45',5);
   return;
  }
  const delays=part==='track'?[]:null;
  const mark=(start,delay)=>{if(delays)for(let i=start;i<vertexCount();i++)delays.push(delay)};
  if(part!=='track'){
   box(x,.025,z,3.72,.13,3.70,'#c9b7a1');box(x,.155,z,3.44,.055,3.44,'#eed9ba');
   box(x,.21,z-1.48,3.22,2.16,.20,cream);
   for(const side of [-1,1]){
    const X=x+side*1.51;
    box(X,.21,z,.20,.62,3.08,plum);
    for(const Z of [-1.25,1.25])box(X,.83,z+Z,.20,1.54,.58,cream);
    box(X,1.98,z,.20,.39,3.08,cream);
    box(X,.83,z,.12,1.12,1.88,'#83b6bd');box(X+side*.08,1.36,z,.05,.065,1.94,'#f5e7d0');
    box(X+side*.08,.83,z,.05,1.12,.08,'#f5e7d0');
    box(x+side*1.14,.21,z+1.49,.92,.53,.18,plum);
    box(x+side*1.14,.74,z+1.49,.92,1.12,.13,'#8dbec5');
    box(x+side*.68,.21,z+1.49,.13,2.08,.20,plum);
    box(x+side*1.61,.21,z+1.49,.16,2.16,.22,plum);
    box(x+side*1.14,1.86,z+1.49,.92,.51,.18,cream);
   }
   box(x,2.29,z+1.49,3.25,.22,.24,plum);
   box(x,.21,z-1.09,2.66,.72,.48,'#a67566');
   for(const X of [-.94,0,.94]){
    box(x+X,.94,z-1.13,.43,.38,.33,'#efb36b');
    box(x+X,.94,z-1.13,.075,.40,.35,pink);
    box(x+X,1.10,z-1.13,.44,.065,.35,pink);
   }
  }
  if(part!=='station'){
   let start=vertexCount();
   box(x,2.43,z,3.52,.16,3.40,plum);
   roof(x,2.59,z,3.50,3.30,.55,teal);
   box(x,2.48,z+1.58,3.52,.14,.28,gold);
   for(let i=0;i<8;i++)box(x-1.40+i*.40,2.16,z+1.67,.39,.13,.51,i%2?cream:pink);
   box(x,2.58,z+1.67,2.30,.70,.20,plum);
   box(x,2.65,z+1.79,2.12,.54,.06,'#f7d9a9');
   for(const [X,Y,col] of [[-.34,2.99,pink],[0,3.05,teal],[.34,2.98,'#efb85d']]){
    sphere(x+X,Y,z+1.85,.14,.18,.065,col,8,5);
    rod([x+X,Y-.18,z+1.86],[x,2.72,z+1.86],.014,plum,4);
   }
   mark(start,.08);
   start=vertexCount();
   // Fixed roof decorations, not visitor-held items.
   for(const [X,Y,Z,col] of [[-.52,3.65,.28,'#e87d9e'],[.05,3.89,.08,'#f1c75c'],[.53,3.69,.36,'#64bfd0']]){
    rod([x,2.99,z+.12],[x+X,Y-.27,z+Z],.022,plum,5);
    sphere(x+X,Y,z+Z,.27,.35,.26,col,12,8);
    cylinder(x+X,Y-.38,z+Z,.067,.035,.11,col,6);
   }
   mark(start,1.38);
  }
  return delays;
 }
  return {build:({x,z,part})=>balloonShop(x,z,part)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkBalloonShopModel;
