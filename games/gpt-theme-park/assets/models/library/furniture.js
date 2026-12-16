'use strict';
// Pure furniture emitters. Positions and styles are authored in world units;
// only the caller owns layouts, construction parts, seat anchors and transforms.
const ParkModelFurniture=(()=>{
 function diningChair(geo,x,z,dx,dz,{wood,seat}){
  geo.box(x,.22,z,.42,.20,.42,wood);
  geo.box(x,.42,z,.55,.13,.55,seat);
  geo.box(x+dx*.24,.55,z+dz*.24,dx?.10:.56,.47,dz?.10:.56,seat);
 }
 function upholsteredChair(geo,style,{frame,arm,backing,upholstery}){
  const {box,beveledBox}=geo;
  const {leg,armrest,base,cushion,back,pad}=style;
  for(const sign of [-1,1]){
   box(sign*leg[0],.12,0,...leg.slice(1),frame);
   box(sign*armrest[0],armrest[1],.015,...armrest.slice(2),arm);
  }
  box(0,base[0],0,...base.slice(1),backing);
  box(0,cushion[0],0,...cushion.slice(1),upholstery);
  beveledBox(0,back[0],back[1],back[2],back[3],back[4],backing,back[5]);
  box(0,pad[0],.215,...pad.slice(1),upholstery);
 }
 function pedestalTable(geo,x,z,{stem,top,stemColor,topColor}){
  geo.cylinder(x,stem[0],z,stem[1],stem[2],stem[3],stemColor,stem[4]);
  geo.cylinder(x,top[0],z,top[1],top[1],top[2],topColor,top[3]);
 }
 // Preserve the original x+(center+offset) arithmetic and per-cushion order.
 function terraceSofa(geo,x,z,center,{wood,frame,cushion,accent}){
  const B=(X,Y,Z,w,h,d,c)=>geo.box(x+X,Y,z+Z,w,h,d,c);
  B(center,.323,1.10,2.45,.24,.90,wood);
  B(center,.563,1.16,2.21,.20,.72,frame);
  B(center,.70,.78,2.24,.62,.21,frame);
  for(const dx of [-1.06,1.06])B(center+dx,.56,1.16,.18,.51,.90,frame);
  for(const dx of [-.68,0,.68]){
   B(center+dx,.763,1.23,.64,.09,.60,cushion);
   B(center+dx,.81,.94,.59,.34,.16,dx===0?accent:cushion);
  }
 }
 function blockBench(geo,x,z,{base,seat,baseColor,seatColor}){
  geo.box(x,base[0],z,...base.slice(1),baseColor);
  geo.box(x,seat[0],z,...seat.slice(1),seatColor);
 }
 function parkBench(geo,x,z,{frame,wood}){
  for(const X of [x-.45,x+.45])geo.box(X,.03,z,.1,.36,.44,frame);
  geo.box(x,.39,z,1.2,.12,.5,wood);
  geo.box(x,.56,z-.2,1.2,.25,.1,wood);
 }
 function ironBench(geo,x,z,{frame,wood}){
  const {rod,box}=geo;
  for(const dx of [-.60,.60]){
   rod([x+dx,.04,z-.22],[x+dx,.42,z-.22],.055,frame);
   rod([x+dx,.04,z+.22],[x+dx,.42,z+.22],.055,frame);
   rod([x+dx,.45,z+.24],[x+dx,.70,z+.24],.045,frame);
   rod([x+dx,.70,z+.24],[x+dx,.70,z-.22],.045,frame);
  }
  for(let i=0;i<3;i++)box(x,.40,z-.17+i*.17,1.42,.075,.13,wood);
  for(let i=0;i<3;i++)box(x,.55+i*.10,z-.25,1.42,.07,.06,wood);
 }
 function picnicTable(geo,x,z,{frame,top,seat}){
  const {rod,box}=geo;
  for(const dx of [-.55,.55]){
   rod([x+dx,.04,z-.62],[x+dx,.72,z+.18],.06,frame);
   rod([x+dx,.04,z+.62],[x+dx,.72,z-.18],.06,frame);
  }
  for(const dz of [-.19,0,.19])box(x,.72,z+dz,1.56,.09,.17,top);
  for(const dz of [-.65,.65])box(x,.40,z+dz,1.60,.11,.32,seat);
 }
 function barStool(geo,x,y,z,{frame='#49585c',seat='#397e79'}={}){
  geo.cylinder(x,y,z,.27,.24,.065,frame,10);
  geo.cylinder(x,y+.065,z,.075,.075,.58,frame,8);
  geo.cylinder(x,y+.26,z,.20,.20,.035,frame,10);
  geo.cylinder(x,y+.645,z,.25,.27,.12,seat,12);
 }
 return {diningChair,upholsteredChair,pedestalTable,terraceSofa,blockBench,parkBench,ironBench,picnicTable,barStool};
})();
if(typeof module!=='undefined')module.exports=ParkModelFurniture;
