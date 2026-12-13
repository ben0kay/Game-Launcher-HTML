'use strict';
// SHOW-02/03: stage geometry and a shared pre-baked cosmetic dance.
// The audience layout is authoritative in the asset definition; no performer is a guest or worker.
const ParkStageModels=(()=>{
 const LOOP_SECONDS=4,LOOP_FRAMES=32,BOW_SECONDS=2,BOW_FRAMES=12;
 const TAU=Math.PI*2,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const costumes=Object.freeze([
  Object.freeze({shirt:'#bd4969',accent:'#f5c96a',trousers:'#303751',skin:'#d9a47d',hairColor:'#372b30',style:'bob'}),
  Object.freeze({shirt:'#358f9c',accent:'#f2d381',trousers:'#283b4f',skin:'#a66e4e',hairColor:'#25232c',style:'crop'}),
  Object.freeze({shirt:'#8b68c0',accent:'#e9bd70',trousers:'#38435b',skin:'#efc3a1',hairColor:'#b67c40',style:'ponytail'})
 ]);
 function frameFor(ride,animate=true){
  if(!ride||ride.phase!=='running'||!animate)return -1;
  const time=Math.max(0,ride.time),remaining=Math.max(0,ride.duration-time);
  if(remaining<BOW_SECONDS)return LOOP_FRAMES+clamp(Math.floor((1-remaining/BOW_SECONDS)*BOW_FRAMES),0,BOW_FRAMES-1);
  return Math.floor(time/LOOP_SECONDS*LOOP_FRAMES)%LOOP_FRAMES;
 }
 function create(geo,M,Rides){
  const Hair=typeof ParkCharacterHair!=='undefined'?ParkCharacterHair:require('../characters/hair.js');
  const Clothing=typeof ParkCharacterClothing!=='undefined'?ParkCharacterClothing:require('../characters/clothing.js');
  const {box,rod,sphere,appendPose,surface}=geo;
  const {guestHair}=Hair.create(geo),{garment}=Clothing.create(geo);
  const navy='#26364d',steel=surface('#667d91','paintedMetal'),floor=surface('#c4b7a0','concrete'),
   wood=surface('#a77a53','wood'),burgundy='#88445b',gold='#d5ad69',glow=surface('#d9aaff','emissive');
  function structure({item,x,z}){
   const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
   // One paved audience pad, aisle and two front access openings.
   B(0,0,0,23.7,.12,19.7,floor);
   B(0,.12,2.15,2.65,.025,14.7,'#e1d6bd');
   for(const sign of [-1,1])B(sign*10.1,.12,2.15,1.35,.025,14.7,'#e1d6bd');
   // Raised wooden stage, back wall, curtains, flat supported canopy.
   B(0,.12,-6.75,20.1,.73,5.25,wood);
   B(0,.85,-8.95,19.7,3.92,.24,navy);
   B(0,4.8,-6.8,20.5,.48,5.8,navy);
   B(0,5.28,-6.8,20.7,.18,5.9,steel);
   B(0,5.46,-4.04,9.2,.34,.25,burgundy);
   B(0,5.56,-3.90,8.6,.12,.035,gold);
   for(const sign of [-1,1]){
    B(sign*9.75,.85,-4.12,.24,3.95,.27,steel);
    B(sign*9.75,.85,-9.0,.24,3.95,.27,steel);
    B(sign*8.6,.85,-8.72,2.0,3.86,.20,burgundy);
    for(let j=0;j<5;j++)B(sign*(7.82+j*.38),.85,-8.58,.19,3.86,.12,'#a45a6b');
    B(sign*8.15,.85,-4.28,.85,1.46,.55,'#202b38');
    for(const y of [1.10,1.67])B(sign*8.15,y,-3.99,.62,.46,.055,'#3d495a');
   }
   for(const X of [-7,-3.5,0,3.5,7]){
    B(X,4.4,-4.15,.38,.28,.36,steel);
    B(X,4.4,-3.95,.28,.15,.035,glow);
   }
   B(0,.85,-4.18,19.6,.11,.09,gold);
   // A short performer stair and side service access, kept outside the audience rows.
   for(let i=0;i<3;i++)B(9.75,.12+i*.24,-3.8+i*-.34,1.1,.24,.48,wood);
   for(const seat of item.ride.slots){
    if(seat.accessible){
     B(seat.x,.12,seat.z,1.25,.018,1.30,'#5f88a0');
     B(seat.x,.139,seat.z,1.0,.013,1.06,'#b4d2db');
     B(seat.x,.153,seat.z,.85,.012,.92,'#5f88a0');
     continue;
    }
    const X=seat.x,Z=seat.z;
    // Seat surface matches the stationary guest anchor; the back faces +Z.
    for(const sign of [-1,1])B(X+sign*.40,.12,Z,.10,.37,.58,steel);
    B(X,.49,Z,1.08,.08,.72,burgundy);
    B(X,.55,Z+.33,1.08,.65,.12,burgundy);
    B(X,.59,Z+.395,1.0,.52,.045,'#aa5d73');
   }
   // Side and rear fencing, front rails interrupted at the two port centers.
   const rail=(ax,az,bx,bz)=>{
    const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length/2);
    for(let i=0;i<=n;i++){const t=i/n;B(ax+(bx-ax)*t,.12,az+(bz-az)*t,.12,.83,.12,steel)}
    for(const y of [.35,.88])rod([x+ax,y,z+az],[x+bx,y,z+bz],.035,steel,4);
   };
   rail(-11.65,-9.6,-11.65,9.65);rail(11.65,-9.6,11.65,9.65);rail(-11.65,-9.6,11.65,-9.6);
   const ports=item.ports.map(p=>(p.x+.5)*2-item.w).sort((a,b)=>a-b);
   let from=-11.65;
   for(const [i,px] of ports.entries()){
    rail(from,9.65,px-1.05,9.65);from=px+1.05;
    B(px,.12,9.18,1.95,.025,1.2,i?'#80a9be':'#86b49d');
    for(const side of [-1,1])B(px+side*1.05,.12,9.65,.18,1.05,.18,steel);
   }
   rail(from,9.65,11.65,9.65);
  }
  const pose=(x,y,z,yaw)=>({x,y,z,side:[Math.cos(yaw),0,Math.sin(yaw)],up:[0,1,0],forward:[-Math.sin(yaw),0,Math.cos(yaw)]});
  function actor(index,frame){
   const a=costumes[index],idle=frame<0,bowing=frame>=LOOP_FRAMES;
   const p=idle?0:frame/LOOP_FRAMES*TAU+index*.65;
   const bow=bowing?Math.sin(Math.PI*(frame-LOOP_FRAMES)/(BOW_FRAMES-1))*.68:0;
   const step=idle||bowing?0:Math.sin(p)*.30,bob=idle||bowing?0:Math.abs(Math.sin(p*2))*.075;
   const yaw=idle||bowing?0:Math.sin(p)*.42+(index===1?Math.sin(p*.5)*.18:0);
   appendPose(()=>{
    const hip=.75+bob;
    for(const sign of [-1,1]){
     const footX=sign*(.16+(idle||bowing?0:.10*Math.sin(p+sign*.7))),footZ=idle||bowing?0:sign*.20*Math.sin(p*2);
     rod([sign*.12,hip,0],[footX,.39,footZ*.45],.11,a.trousers,5);
     rod([footX,.39,footZ*.45],[footX,.11,footZ],.09,a.trousers,5);
     box(footX,.015,footZ+.055,.22,.13,.34,'#26313d');
    }
    // Upper body bends from the hips for the closing bow.
    const lean=bow||(!idle&&!bowing?.10*Math.sin(p):0),c=Math.cos(lean),s=Math.sin(lean);
    appendPose(()=>{
     garment(0,.60,.34,.48,.32,a.shirt);
     box(0,.06,.166,.12,.47,.026,a.accent);
     sphere(0,.77,0,.24,.27,.23,a.skin,8,4,true);
     guestHair({head:.92,hairColor:a.hairColor,style:a.style},1,.77);
     const clap=!idle&&!bowing&&Math.sin(p)>.50;
     for(const sign of [-1,1]){
      const wave=idle||bowing?0:Math.sin(p*2+sign*.8);
      const elbow=clap?[sign*.32,.39,.28]:[sign*(.38+Math.abs(wave)*.12),idle||bowing?.22:.39+.25*wave,.12];
      const hand=clap?[sign*.055,.51,.54]:[sign*(.45+Math.abs(wave)*.22),idle||bowing?.04:.44+.44*wave,.22];
      rod([sign*.25,.48,0],elbow,.087,a.shirt,5);
      rod(elbow,hand,.065,a.skin,5);
      sphere(...hand,.083,.087,.08,a.skin,5,3,true);
     }
    },{x:0,y:hip,z:0,side:[1,0,0],up:[0,c,s],forward:[0,-s,c]});
   },pose((index-1)*3.6+step,.85,-6.65,yaw));
  }
  function performers(frame){for(let i=0;i<costumes.length;i++)actor(i,frame);}
  let upload,idleMesh,frames;
  function prepare(make){upload=make;}
  function draw(mesh,b,r,tint,_instance,animate=true,visible){
   if(!r?.ready||!upload)return;
   const p=Rides.partPose(b,r,'stage'),world=pose(p.x,0,p.z,p.yaw);
   const centerX=world.x+world.forward[0]*-6.65,centerZ=world.z+world.forward[2]*-6.65;
   if(visible&&!visible(centerX,1.8,centerZ,5.6))return;
   const frame=frameFor(r,animate);
   // One shared bank, built once at the first visible running show; never per visitor or per frame.
   // Idle or reduced-motion scenes allocate only the single rest pose.
   if(frame<0){idleMesh??=upload(()=>performers(-1));mesh(idleMesh,0,-1,0,undefined,tint,world);return;}
   frames??=Array.from({length:LOOP_FRAMES+BOW_FRAMES},(_,i)=>upload(()=>performers(i)));
   mesh(frames[frame],0,-1,0,undefined,tint,world);
  }
  return {open_air_stage:{build:structure,motion:{prepare,draw,cosmetic:true}}};
 }
 return {create,frameFor,LOOP_FRAMES,BOW_FRAMES};
})();
if(typeof module!=='undefined')module.exports=ParkStageModels;
