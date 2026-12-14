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
  const {box,quad,rod,sphere,beveledBox,appendPose,surface}=geo;
  const {guestHair}=Hair.create(geo),{garment}=Clothing.create(geo);
  const navy='#26364d',steel=surface('#667d91','paintedMetal'),floor=surface('#c4b7a0','concrete'),
   wood=surface('#a77a53','wood'),burgundy='#88445b',gold='#d5ad69',glow=surface('#d9aaff','emissive');
  // Elliptical stage apron, leaving space for audience rows wrapping around the sides.
  const halfDeck=6.8,deckBack=-9.375,deckY=.85,frontZ=X=>-7.4+4.1*Math.sqrt(Math.max(0,1-(X/halfDeck)**2));
  const planks=['#bd8654','#c79260','#bb804d','#cf9968','#c28b58','#c99562'].map(c=>surface(c,'wood'));
  const walnut=surface('#794728','wood'),darkWalnut=surface('#573724','wood'),honey=surface('#e3b77b','wood'),
   brass=surface('#b38a55','polishedMetal'),footlight=surface('#ffe3ad','emissive');
  function deck(x,z){
   const P=(X,Y,Z)=>[x+X,Y,z+Z],Q=(a,b,c,d,col)=>quad(P(...a),P(...b),P(...c),P(...d),col);
   const n=48;
   for(let i=0;i<n;i++){
    const a=-halfDeck+2*halfDeck*i/n,b=-halfDeck+2*halfDeck*(i+1)/n,za=frontZ(a),zb=frontZ(b);
    Q([a,deckY,deckBack],[a,deckY,za],[b,deckY,zb],[b,deckY,deckBack],planks[i%planks.length]);
    Q([a,.12,za],[b,.12,zb],[b,.72,zb],[a,.72,za],i%4===0?darkWalnut:walnut);
    Q([a,.72,za],[b,.72,zb],[b,deckY,zb],[a,deckY,za],honey);
    Q([a,.68,za+.012],[b,.68,zb+.012],[b,.715,zb+.012],[a,.715,za+.012],brass);
   }
   Q([-halfDeck,.12,deckBack],[-halfDeck,.12,frontZ(-halfDeck)],[-halfDeck,deckY,frontZ(-halfDeck)],[-halfDeck,deckY,deckBack],walnut);
   Q([halfDeck,.12,frontZ(halfDeck)],[halfDeck,.12,deckBack],[halfDeck,deckY,deckBack],[halfDeck,deckY,frontZ(halfDeck)],walnut);
   Q([halfDeck,.12,deckBack],[-halfDeck,.12,deckBack],[-halfDeck,deckY,deckBack],[halfDeck,deckY,deckBack],walnut);
   for(const X of [-5.7,-4,-2,0,2,4,5.7]){
    const Z=frontZ(X);
    box(x+X,.35,z+Z+.025,.27,.19,.13,darkWalnut);
    box(x+X,.39,z+Z+.10,.19,.095,.025,footlight);
   }
  }
  // Uniform scaling preserves row curvature and normals. Characters keep
  // their normal scale; only their authored stage anchors move.
  const scaleFor=item=>item.h/10;
  function structure({item,x,z}){
   const scale=scaleFor(item);
   if(scale===1)return structureLocal(item,x,z,1);
   appendPose(()=>structureLocal(item,0,0,scale),{x,y:0,z,side:[scale,0,0],up:[0,scale,0],forward:[0,0,scale]},false);
  }
  function structureLocal(item,x,z,scale){
   const compact=scale!==1,slots=compact?item.ride.slots.map(seat=>({...seat,x:seat.x/scale,z:seat.z/scale})):item.ride.slots;
   const edgeX=item.w/scale-.35;
   const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
   // Paved audience pad with a pale central aisle and inlaid borders.
   B(0,0,0,item.w*2/scale-.30,.12,19.7,floor);
   B(0,.12,3.05,2.55,.025,12.1,'#e5d7bd');
   for(const sign of [-1,1])B(sign*1.30,.12,3.05,.065,.028,12.1,'#b49670');
   // Radial paving inlays are derived from the seat anchors, never a second layout.
   const rows=new Map();
   for(const seat of slots){
    const a=seat.heading-Math.PI,key=Math.round(Math.abs(seat.x/Math.sin(a))*100);
    if(!rows.has(key))rows.set(key,[]);
    rows.get(key).push(seat);
   }
   for(const row of rows.values())for(let i=1;i<row.length;i++){
    const a=row[i-1],c=row[i];if(a.x*c.x<0)continue;
    const t0=a.heading-Math.PI,t1=c.heading-Math.PI;
    const p=[a.x+Math.sin(t0)*.62,a.z+Math.cos(t0)*.62],q=[c.x+Math.sin(t1)*.62,c.z+Math.cos(t1)*.62];
    quad([x+p[0],.146,z+p[1]],[x+p[0]+.07*Math.sin(t0),.146,z+p[1]+.07*Math.cos(t0)],[x+q[0]+.07*Math.sin(t1),.146,z+q[1]+.07*Math.cos(t1)],[x+q[0],.146,z+q[1]],'#c6ae8a');
   }
   deck(x,z);
   // Framed canopy, folded wine-red curtains and brass accents.
   B(0,.85,-8.95,13.1,3.92,.24,navy);
   B(0,.85,-8.70,11.6,3.72,.14,'#692e43');
   for(let j=0;j<24;j++)B(-5.75+j*.5,.85,-8.58,.30,3.72,.10,j%2?'#78354b':'#8c4056');
   B(0,4.8,-7.52,13.5,.48,4.1,navy);
   B(0,5.28,-7.52,13.7,.18,4.2,steel);
   B(0,4.38,-5.48,12.8,.39,.20,'#723347');
   for(let j=0;j<21;j++)B(-6+j*.6,4.30+(j%2)*.06,-5.34,.48,.44,.14,j%2?'#943c54':'#a64d63');
   B(0,4.77,-5.35,13,.03,.10,brass);
   B(0,5.46,-5.46,8.2,.34,.25,burgundy);
   B(0,5.56,-5.32,7.6,.12,.035,gold);
   B(0,5.38,-5.29,5.4,.075,.10,brass);
   for(const sign of [-1,1]){
    B(sign*6.20,.85,-6.15,.29,3.95,.32,steel);
    B(sign*6.20,.85,-9.0,.24,3.95,.27,steel);
    for(let j=0;j<5;j++){
     const X=sign*(4.96+j*.25);
     B(X,.85,-6.35,.25,3.50,.28,j%2?'#913c53':'#ad5267');
    }
    B(sign*5.46,2.22,-6.17,1.15,.10,.10,brass);
    B(sign*5.46,2.12,-6.11,.13,.22,.10,gold);
    B(sign*5.60,.85,-6.94,.85,1.46,.55,'#202b38');
    for(const y of [1.10,1.67])B(sign*5.60,y,-6.65,.62,.46,.055,'#3d495a');
   }
   for(const X of [-4.8,-2.4,0,2.4,4.8]){
    B(X,4.4,-5.62,.38,.28,.36,steel);
    B(X,4.4,-5.42,.28,.15,.035,glow);
   }
   // Compact side steps climb inward, clear of the curved audience.
   for(const sign of [-1,1])for(let i=0;i<3;i++){
    B(sign*(7.75-i*.38),.12,-8.0,.38,.24*(i+1),1.08,wood);
    B(sign*(7.75-i*.38),.12+.24*(i+1)-.025,-8.0,.035,.025,1.08,honey);
   }
   // Build each seat in its authored pose; local chair back is +Z.
   for(const seat of slots){
    appendPose(()=>{
     if(seat.accessible){
      box(0,.12,0,1.25,.018,1.30,'#5f88a0');
      box(0,.139,0,1.0,.013,1.06,'#b4d2db');
      box(0,.153,0,.85,.012,.92,'#5f88a0');
      return;
     }
     const upholstery='#a34861',backing='#663447',frame=surface('#3e4249','paintedMetal');
     if(compact){
      // .60 × .56 cushion, .432 top: close to the restaurant furniture.
      for(const sign of [-1,1]){
       box(sign*.32,.12,0,.09,.52,.51,frame);
       box(sign*.37,.64,.015,.10,.065,.48,walnut);
      }
      box(0,.40,0,.75,.06,.68,backing);
      box(0,.46,0,.75,.08,.70,upholstery);
      beveledBox(0,.52,.31,.75,.55,.15,backing,.05);
      box(0,.56,.215,.65,.40,.07,upholstery);
      return;
     }
     for(const sign of [-1,1]){
      box(sign*.49,.12,0,.12,.60,.56,frame);
      box(sign*.53,.72,.015,.14,.075,.53,walnut);
     }
     box(0,.43,0,1.08,.06,.70,backing);
     box(0,.49,0,1.08,.08,.72,upholstery);
     beveledBox(0,.55,.33,1.07,.66,.18,backing,.065);
     box(0,.60,.215,.92,.50,.075,upholstery);
    },pose(x+seat.x,0,z+seat.z,Math.PI-seat.heading));
   }
   // Side and rear fencing, front rails interrupted at the two port centers.
   const rail=(ax,az,bx,bz)=>{
    const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length/2);
    for(let i=0;i<=n;i++){const t=i/n;B(ax+(bx-ax)*t,.12,az+(bz-az)*t,.12,.83,.12,steel)}
    for(const y of [.35,.88])rod([x+ax,y,z+az],[x+bx,y,z+bz],.035,steel,4);
   };
   rail(-edgeX,-9.6,-edgeX,9.65);rail(edgeX,-9.6,edgeX,9.65);rail(-edgeX,-9.6,edgeX,-9.6);
   const ports=item.ports.map(p=>((p.x+.5)*2-item.w)/scale).sort((a,b)=>a-b),gap=1.05/scale;
   let from=-edgeX;
   for(const [i,px] of ports.entries()){
    rail(from,9.65,px-gap,9.65);from=px+gap;
    B(px,.12,9.18,1.95/scale,.025,1.2,i?'#80a9be':'#86b49d');
    for(const side of [-1,1])B(px+side*gap,.12,9.65,.18,1.05,.18,steel);
   }
   rail(from,9.65,edgeX,9.65);
  }
  const pose=(x,y,z,yaw)=>({x,y,z,side:[Math.cos(yaw),0,Math.sin(yaw)],up:[0,1,0],forward:[-Math.sin(yaw),0,Math.cos(yaw)]});
  function actor(index,frame,scale){
   const a=costumes[index],idle=frame<0,bowing=frame>=LOOP_FRAMES;
   const p=idle?0:frame/LOOP_FRAMES*TAU+index*.65;
   const bow=bowing?Math.sin(Math.PI*(frame-LOOP_FRAMES)/(BOW_FRAMES-1))*.68:0;
   const step=idle||bowing?0:Math.sin(p)*.30,bob=idle||bowing?0:Math.abs(Math.sin(p*2))*.075;
   const yaw=idle||bowing?0:Math.sin(p)*.42+(index===1?Math.sin(p*2)*.18:0);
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
   },pose((index-1)*3.6*scale+step,deckY*scale,-6.65*scale,yaw));
  }
  function performers(frame,scale){for(let i=0;i<costumes.length;i++)actor(i,frame,scale);}
  let upload;const poseBanks=new Map();
  function prepare(make){upload=make;}
  function draw(mesh,b,r,tint,_instance,animate=true,visible){
   if(!r?.ready||!upload)return;
   const p=Rides.partPose(b,r,'stage'),world=pose(p.x,0,p.z,p.yaw);
   const scale=scaleFor(M.items[b.id]),centerX=world.x+world.forward[0]*-6.65*scale,centerZ=world.z+world.forward[2]*-6.65*scale;
   if(visible&&!visible(centerX,1.8,centerZ,5.6))return;
   let bank=poseBanks.get(scale);if(!bank){bank={idle:null,frames:[]};poseBanks.set(scale,bank);}
   const frame=frameFor(r,animate);
   // Each requested pose is uploaded at most once across all stages. Do not burst-upload
   // the whole bank at dispatch; idle/reduced motion needs only the single rest pose.
   if(frame<0){bank.idle??=upload(()=>performers(-1,scale));mesh(bank.idle,0,-1,0,undefined,tint,world);return;}
   bank.frames[frame]??=upload(()=>performers(frame,scale));
   mesh(bank.frames[frame],0,-1,0,undefined,tint,world);
  }
  return {open_air_stage:{build:structure,motion:{prepare,draw,cosmetic:true}}};
 }
 return {create,frameFor,LOOP_FRAMES,BOW_FRAMES};
})();
if(typeof module!=='undefined')module.exports=ParkStageModels;
