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
 // High striker: the authored pad, swing and preview all share the same local anchors.
 const meterY=1.25,meterZ=-2.46,meterHeight=4.15;
 const strike={x:0,z:-.42,top:.49},grip={x:0,z:.72,y:1.18};
 // Shared mallet head radius is .20, so its lowest point touches the pad at impact.
 const impactY=strike.top+.20,hammerLength=Math.hypot(grip.z-strike.z,impactY-grip.y);
 const impactAngle=Math.atan2(impactY-grip.y,grip.z-strike.z);
 const swingAngle=t=>{
  const q=Math.max(0,Math.min(1,t)),smooth=x=>x*x*(3-2*x),raised=1.50;
  if(q<.15)return impactAngle+(raised-impactAngle)*smooth(q/.15);
  if(q<.30)return raised+(impactAngle-raised)*((q-.15)/.15)**2;
  return impactAngle; // one strike; hold in contact for the result
 };
 const hammerColors={handle:'#d6a06c',metal:'#e6ad51',gripColor:'#ad334b'};
 const malletTemplate=()=>ParkModelProps.mallet(geo,[0,0,0],[0,0,-hammerLength],[1,0,0],hammerColors);
 function hammerPose(front,angle){
  const p=ParkCarnival.local(front,grip.x,grip.z),s=Math.sin(angle),c=Math.cos(angle);
  return {x:p.x,y:grip.y,z:p.z,side:[front.dz,0,-front.dx],up:[front.dx*s,c,front.dz*s],forward:[front.dx*c,-s,front.dz*c]};
 }
 let hammerUpload,hammerMesh;
 const hammerMotion={source:'carnival',cosmetic:true,
  prepare(upload){hammerUpload=upload;hammerMesh=null;},
  draw(mesh,b,game,tint,_instance,animate,visible){
   if(!hammerUpload)return;
   const front=game?.front??ParkModel.shopFront(b);
   if(visible&&!visible(front.x,1.5,front.z,2.1))return;
   const active=game?.players?.[0]?.settled&&game.time>0;
   const angle=animate&&active?swingAngle(game.time/game.def.seconds):impactAngle;
   hammerMesh??=hammerUpload(malletTemplate);
   mesh(hammerMesh,0,-1,0,undefined,tint,hammerPose(front,angle));
  }};
 function strengthTester(x,z,showHammer){
  const plum='#793751',red='#df594d',cream='#fff0cb',gold='#efb847',teal='#45a99e',steel='#c1c6c6';
  const bulbs=['#ff766c','#ffe082','#78e4b6','#92c9ff','#f5a3d5'];
  box(x,.02,z,3.86,.12,9.76,'#af8460');
  box(x,.14,z,3.64,.055,9.45,'#e1bd89');
  for(let i=0;i<15;i++)box(x,.195,z-4.48+i*.64,3.58,.008,.025,'#bd956b');
  for(const side of [-1,1]){
   box(x+side*1.73,.14,z,.12,.10,9.25,gold);
   box(x+side*1.27,.14,z-2.81,.30,5.50,.58,red);
   for(let j=0;j<5;j++)box(x+side*1.27,.48+j*1.01,z-2.49,.32,.22,.09,cream);
   ParkModelSignage.marqueeBulbs(geo,[x+side*1.27,.65,z-2.36],[x+side*1.27,5.34,z-2.36],{count:11,radius:.095,colors:side<0?bulbs:[...bulbs].reverse()});
  }
  box(x,.14,z-2.95,2.85,.48,1.66,teal);
  box(x,.62,z-2.81,2.06,5.26,.58,red);
  box(x,1.12,z-2.49,1.85,4.56,.025,plum);
  for(const side of [-1,1]){
   box(x+side*.58,1.15,z-2.465,.56,4.32,.022,'#623d49');
   ParkModelSignage.segmentedMeter(geo,(u,v,n)=>[x+side*.58+u,meterY+v,z+meterZ+.02+n],{height:meterHeight});
   rod([x+side*.19,1.12,z-2.40],[x+side*.19,5.95,z-2.40],.045,steel,6);
  }
  ParkModelSignage.framedPanel(geo,x,[5.52,z-2.78,2.92,.46,.70,gold],[5.57,z-2.38,2.52,.35,.09,plum]);
  ParkModelSignage.welfareText(geo,x,5.60,z-2.32,'POWER',.067,cream);
  ParkModelSignage.marqueeBulbs(geo,[x-1.16,5.99,z-2.45],[x+1.16,5.99,z-2.45],{count:7,radius:.065,colors:bulbs});
  for(const side of [-1,1])sphere(x+side*1.34,5.87,z-2.78,.19,.19,.19,gold,8,5);
  cylinder(x,5.98,z-2.78,.38,.20,.30,gold,12);
  sphere(x,6.28,z-2.78,.10,.17,.10,gold,8,5);
  box(x,.14,z+strike.z,1.15,.22,.95,red);
  cylinder(x,.36,z+strike.z,.39,.36,.13,geo.surface('#edbd60','paintedMetal'),12);
  box(x,.15,z-1.38,.28,.09,1.06,steel);
  // Fixed-scale fence spans, with the entire usable two-tile frontage reachable.
  const rail=ParkModelRailings,fence={spacing:1.15,post:[.14,.13,.80,.13],postColor:teal,heights:[.39,.81],radius:.035,railColor:cream,sides:6};
  const X=1.82,Z=4.72,opening=1.49;
  for(const side of [-1,1]){
   rail.postAndRodRails(geo,x,z,side*X,-Z,side*X,Z,fence);
   rail.boxPickets(geo,side*X,-Z,0,2*Z,{spacing:.57,y:.27,width:.055,height:.49,depth:.055,color:red,origin:[x,z]});
   rail.rodRails(geo,x,z,side*X,Z,side*opening,Z,fence.heights,fence.radius,cream,6);
   box(x+side*opening,.14,z+Z,.13,.80,.13,teal);
   sphere(x+side*opening,.97,z+Z,.10,.10,.10,gold,8,5);
  }
  rail.rodRails(geo,x,z,-X,-Z,X,-Z,fence.heights,fence.radius,cream,6);
  rail.boxPickets(geo,-X,-Z,2*X,0,{spacing:.57,y:.27,width:.055,height:.49,depth:.055,color:red,origin:[x,z]});
  for(const side of [-1,1])for(let i=0;i<4;i++)
   box(x+side*.72,.204,z+2.7+i*.48,.12,.02,.22,i%2?gold:teal);
  if(showHammer)geo.appendPose(malletTemplate,hammerPose({x,z,dx:0,dz:1},impactAngle));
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
  for(const sign of [-1,1])ParkModelSignage.segmentedMeter(geo,(u,v,n)=>at(sign*.58+u,meterZ+.02+n,meterY+v),{height:meterHeight,progress:level,active:true});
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
  carnival_strength_tester:{build:({x,z,b,preview})=>strengthTester(x,z,!b||preview||ParkModel.constructing(b)),motion:hammerMotion,effect:strengthEffects}};

 }
 return {create};
})();
