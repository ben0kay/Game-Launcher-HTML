'use strict';
const ParkCarnivalModels=(()=>{
 function create(geo,ParkCarnival){
 const {box,rod,sphere,cylinder,tri,roof}=geo;
 function waterBlaster(x,z,part=null){
  const cream='#fff0c9',teal='#329fa7',plum='#654974',coral='#ed785f',gold='#f4c257';
  if(part!=='track'){
  box(x,.025,z,7.82,.14,5.75,'#ac8b77');
  box(x,.16,z-1.88,7.42,1.73,.31,plum);
  box(x,.20,z-1.47,7.25,.51,.85,teal);
  for(const side of [-1,1]){
   const sx=x+side*3.55;
   cylinder(sx,.17,z-1.70,.19,.15,3.08,plum,10);
   cylinder(sx,.17,z+.74,.13,.11,2.86,teal,10);
   sphere(sx,3.53,z-1.70,.21,.23,.21,gold,8,5);
   for(let i=0;i<3;i++)cylinder(sx,.65+i*.76,z+.74,.14,.14,.22,cream,10);
  }
  }
  if(part!=='station'){
  for(let i=0;i<10;i++){
   const sx=x-3.46+i*.77,cloth=i%2?cream:coral;
   roof(sx,2.93,z-.46,.82,3.19,.63,cloth);
   sphere(sx,2.90,z+1.11,.40,.16,.16,cloth,8,5);
  }
  box(x,3.43,z-1.90,5.52,.52,.24,plum);
  for(let i=0;i<7;i++)sphere(x-2.36+i*.79,3.67,z-1.74,.13,.13,.12,i%2?gold:cream,8,5);
  }
  if(part!=='track'){
  for(let i=0;i<4;i++){
   const sx=x+(i-1.5)*1.65,color=['#e7bd65','#77b96c','#e785a2','#78b8db'][i];
   box(sx,.16,z+.10,1.14,.52,.44,i%2?coral:teal);
   cylinder(sx,.65,z+.10,.13,.12,.24,plum,8);
   rod([sx,.88,z+.22],[sx,.95,z-.31],.10,color,8);
   sphere(sx,1.05,z-1.38,.39,.37,.28,color,10,7);
   sphere(sx,1.44,z-1.33,.28,.27,.23,color,10,6);
   for(const sign of [-1,1]){
    sphere(sx+sign*.19,1.64,z-1.34,.10,i===2?.29:.13,.09,color,8,5);
    sphere(sx+sign*.10,1.47,z-1.125,.037,.045,.026,'#26283a',7,4);
   }
   sphere(sx,1.36,z-1.105,.11,.055,.06,i===0?'#ef8550':cream,8,4);
   box(sx,1.80,z-1.70,.20,.89,.14,'#303048');
   box(sx,.18,z+2.16,.98,.025,.06,i%2?coral:gold);
  }
  }
  if(part!=='station')for(const sx of [-3.08,3.08]){
   rod([x+sx,3.67,z-1.90],[x+sx,4.55,z-1.90],.045,plum,6);
   tri([x+sx,4.48,z-1.89],[x+sx,4.12,z-1.89],[x+sx+Math.sign(sx)*.47,4.30,z-1.89],gold);
  }
 }
 function carnivalEffects(game,animate){
  const {front,def}=game;
  const at=(x,z,y)=>{const p=ParkCarnival.local(front,x,z);return [p.x,y,p.z];};
  for(const player of game.players){
   if(!player.settled||game.time<=0)continue;
   const x=ParkCarnival.stationX(game.width,def.capacity,player.slot);
   const m=at(x,-1.61,1.82);
   box(m[0],m[1],m[2],.13,Math.max(.02,player.progress*.80),.13,'#5ef0c7');
   if(animate){
    const sway=Math.sin(game.time*11+player.slot)*.07;
    rod(at(x,-.29,.96),at(x+sway,-.90,1.21),.032,'#9befe9',5);
    rod(at(x+sway,-.90,1.21),at(x,-1.29,1.38),.025,'#5bd7ed',5);
    const scatter=at(x+sway,-1.20,1.39);
    sphere(scatter[0],scatter[1],scatter[2],.08,.07,.07,'#dcfff7',6,4);
   }
  }
  if(game.flash>0&&(!animate||Math.floor(game.flash*6)%2===0)){
   const x=ParkCarnival.stationX(game.width,def.capacity,game.winner);
   for(let i=0;i<5;i++){
    const p=at(x+(i-2)*.16,-1.25,2.82+Math.sin(i)*.15);
    sphere(p[0],p[1],p[2],.085,.085,.085,i%2?'#fff4af':'#ffbd45',7,4);
   }
  }
 }
 // High striker: unique layout composed from shared equipment, meter and lettering.
 const meterY=1.25,meterZ=-2.46,meterHeight=4.15;
 function strengthTester(x,z){
  const navy='#29364b',red='#c73754',gold='#f4c15b',steel='#aabed1';
  box(x,.02,z,3.86,.12,9.76,'#526175');
  box(x,.14,z+1.15,3.52,.055,6.85,'#39485e');
  for(const side of [-1,1]){
   box(x+side*1.73,.14,z,.12,.10,9.25,gold);
   box(x+side*1.27,.14,z-2.81,.30,5.50,.58,navy);
   box(x+side*1.27,.22,z-2.49,.12,5.22,.08,geo.surface('#39cdeb','emissive'));
  }
  box(x,.14,z-2.95,2.85,.48,1.66,navy);
  box(x,.62,z-2.81,2.06,5.26,.58,red);
  box(x,1.12,z-2.49,1.85,4.56,.025,'#111f33');
  for(const side of [-1,1]){
   ParkModelSignage.segmentedMeter(geo,(u,v,n)=>[x+side*.58+u,meterY+v,z+meterZ+n],{height:meterHeight});
   rod([x+side*.19,1.12,z-2.40],[x+side*.19,5.95,z-2.40],.045,steel,6);
  }
  box(x,5.56,z-2.78,2.74,.42,.70,navy);
  ParkModelSignage.welfareText(geo,x,5.64,z-2.42,'POWER',.072,'#fff0cd');
  cylinder(x,5.98,z-2.78,.38,.20,.30,gold,12);
  sphere(x,6.28,z-2.78,.10,.17,.10,gold,8,5);
  box(x,.14,z-.42,1.15,.22,.95,navy);
  cylinder(x,.36,z-.42,.39,.36,.13,geo.surface('#edbd60','paintedMetal'),12);
  box(x,.15,z-1.38,.28,.09,1.06,steel);
  box(x+1.35,.14,z-.92,.33,.64,.32,navy);
  ParkModelProps.mallet(geo,[x+1.35,.78,z-.90],[x+1.35,1.74,z-.90],[0,0,1]);
  for(const side of [-1,1])for(let i=0;i<4;i++)
   box(x+side*.72,.201,z+2.7+i*.48,.12,.02,.22,i%2?gold:'#a8bdc9');
 }
 function strengthEffects(game,animate){
  const {front,def}=game;
  const at=(x,z,y)=>{const p=ParkCarnival.local(front,x,z);return [p.x,y,p.z];};
  const p=game.players[0];
  if(!p&&!game.flash||p&&!p.settled)return;
  const t=p?Math.max(0,Math.min(1,game.time/def.seconds)):1;
  const score=p?p.rate:game.resultScore??0;
  const rise=Math.max(0,Math.min(1,(t-.30)/.36));
  const level=Math.min(1,score/def.scoreTarget)*(1-(1-rise)**3),side=[front.dz,0,-front.dx];
  if(p&&animate){
   const angle=t<.14 ? .2+1.22*t/.14 : t<.30 ? 1.42-2.07*(t-.14)/.16 : -.65+.85*Math.min(1,(t-.30)/.25);
   ParkModelProps.mallet(geo,at(.22,.49,1.12),at(.22,.49-1.04*Math.cos(angle),1.12+1.04*Math.sin(angle)),side);
  }
  for(const sign of [-1,1])ParkModelSignage.segmentedMeter(geo,(u,v,n)=>at(sign*.58+u,meterZ+n,meterY+v),{height:meterHeight,progress:level,active:true});
  const pos=at(0,-2.32,1.18+level*4.74);
  rod([pos[0]-side[0]*.17,pos[1],pos[2]-side[2]*.17],[pos[0]+side[0]*.17,pos[1],pos[2]+side[2]*.17],.12,geo.surface('#d2e7f5','polishedMetal'),10);
  if(score>=def.scoreTarget&&rise>=1&&(!animate||Math.floor((game.flash||game.time)*6)%2===0)){
   const c=geo.surface('#fff1a0','emissive');
   for(const sign of [-1,1]){
    const end=at(sign*.78,-2.42,6.17);
    sphere(end[0],end[1],end[2],.10,.10,.10,c,8,5);
    rod(at(sign*.42,-2.42,6.15),at(sign*.66,-2.42,6.35),.035,c,5);
   }
  }
 }
 return {carnival_water_blaster:{build:({x,z,part})=>waterBlaster(x,z,part),effect:carnivalEffects},
  carnival_strength_tester:{build:({x,z})=>strengthTester(x,z),effect:strengthEffects}};

 }
 return {create};
})();
