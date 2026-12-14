'use strict';
const ParkSpinnerModels=(()=>{
 function create(geo,ParkModel,ParkRides){
 const {palette,disk,cylinder,rod,box,sphere,quad,tri}=geo;
 function carouselBase(x,z){disk(x+.10,z+.15,3.85,3.7,'#78b64e');cylinder(x,.05,z,3.8,3.8,.23,palette.edge,48)}
 function carousel(x,z){
 cylinder(x,.28,z,3.55,3.55,.20,palette.gold,48);
 cylinder(x,.48,z,.48,.48,3.05,palette.teal,24);cylinder(x,.48,z,1.0,.75,.20,palette.cream,24);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=x+Math.cos(a)*2.5,Z=z+Math.sin(a)*2.5,col=i%2?palette.blue:palette.red;
 rod([X,.52,Z],[X,3.65,Z],.07,palette.gold,12);if(i===0){box(X,.48,Z,.94,.10,1.06,palette.teal);for(const side of [-1,1])box(X+side*.49,.58,Z,.07,.39,1.06,palette.gold);box(X,.58,Z-.50,.94,.39,.07,palette.teal);continue}sphere(X,1.2,Z,.55,.37,.36,col);sphere(X+.31,1.53,Z,.25,.34,.24,col);sphere(X+.5,1.65,Z,.20,.16,.21,palette.cream)}
 for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;const p=[x+3.45*Math.cos(a),3.4,z+3.45*Math.sin(a)],q=[x+3.45*Math.cos(b),3.4,z+3.45*Math.sin(b)],P=[x+1.8*Math.cos(a),4.55,z+1.8*Math.sin(a)],Q=[x+1.8*Math.cos(b),4.55,z+1.8*Math.sin(b)];const col=i%4<2?palette.red:palette.cream;quad(p,P,Q,q,col);tri([x,5.15,z],Q,P,col)}
 cylinder(x,3.27,z,3.5,3.5,.14,palette.gold,48);for(let i=0;i<24;i++){let a=i*Math.PI/12;sphere(x+3.44*Math.cos(a),3.25,z+3.44*Math.sin(a),.13,.13,.13,palette.cream,10,6)}
 sphere(x,5.14,z,.30,.35,.30,palette.gold);
 }
 function roundaboutSwings(x,z,item){
  cylinder(x,2.48,z,.96,.42,.28,'#efa758',18);
  for(const [i,slot] of item.ride.slots.entries()){
   const X=x+slot.x,Z=z+slot.z,color=['#e76869','#62acd4','#f5bd54','#74bd90'][i];
   rod([x,2.53,z],[X,2.53,Z],.078,'#3f7a85',7);
   for(const side of [-1,1]){
    const u=slot.z*.16*side,v=-slot.x*.16*side;
    rod([X+u,2.53,Z+v],[X+u,.59,Z+v],.027,'#a4b8bc',5);
   }
   box(X,.47,Z,.62,.14,.62,color);
   box(X-slot.x*.16,.61,Z-slot.z*.16,.19,.29,.19,color);
  }
 }
 function roundaboutBase(x,z){
  cylinder(x,.04,z,2.5,2.47,.13,'#68aab0',28);
  cylinder(x,.18,z,.17,.15,2.41,'#557e91',12);
 }
 function spinner(base,moving){
  function pivot(f){return [(f.x+f.w/2)*2,(f.z+f.h/2)*2]}
  function preview(b){
   const item=ParkModel.items[b.id],f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
   const [x,z]=pivot(f);
   moving(x,z,item);
  }
  return {
   build({x,z,item,part}){(part==='track'?moving:base)(x,z,item)},
   preview,
   motion:{
    build:preview,
    draw(mesh,b,r,tint,instance){
     const pose=ParkRides.partPose(b,r,'platform');
     mesh(instance,0,-1,pose.yaw,[pose.x,pose.z],tint);
    }
   }
  };
 }
  // Kraken: cached, faceted sea-monster meshes with size-aware platform and arm geometry.
 const ink='#151e27',slate='#29383b',skin='#3d5149',ridge='#637365',belly='#766b59',rim='#ac906b',bronze='#987347',metal='#34454b',amber='#e6b05c';
 // Open annuli rather than a solid cylinder cap. Dark nested slopes imply a
 // deep abyss without excavating the shared terrain or changing navigation.
 function krakenAbyss(x,z,radius,root){
  const n=48,point=(r,y,i)=>[x+r*Math.cos(i*Math.PI*2/n),y,z+r*Math.sin(i*Math.PI*2/n)];
  const band=(outer,y1,inner,y2,color)=>{
   for(let i=0;i<n;i++)quad(point(outer,y1,i),point(inner,y2,i),point(inner,y2,i+1),point(outer,y1,i+1),typeof color==='function'?color(i):color);
  };
  const mouth=radius*.74;
  band(radius,.16,radius,.43,ink);
  band(radius,.43,mouth+.48,.43,i=>i%4===0?'#465453':'#3d4849');
  band(mouth+.48,.43,mouth+.32,.57,bronze);
  band(mouth+.32,.57,mouth-.12,.57,i=>i%2?'#4d5651':'#687067');
  band(mouth-.12,.57,mouth-.60,.31,'#273537');
  band(mouth-.60,.31,mouth-1.05,.15,'#142327');
  band(mouth-1.05,.15,root+.16,.10,'#0a141b');
  band(root+.16,.10,0,.10,'#070e15');
  // Broken stone buttresses, rusted trim bolts, and dim blue-green rifts.
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a);
   const q=(rad,t,y)=>[x+rad*c-t*s,y,z+rad*s+t*c];
   quad(q(mouth+.28,-.12,.585),q(mouth-.11,-.18,.585),q(mouth-.11,.18,.585),q(mouth+.28,.12,.585),'#343d3b');
   if(i%2===0){
    const rad=mouth-.83;
    quad(q(rad+.12,-.045,.19),q(rad-.17,-.035,.175),q(rad-.17,.035,.175),q(rad+.12,.045,.19),'#275456');
   }
   box(x+(radius-.22)*c,.43,z+(radius-.22)*s,.19,.075,.19,i%2?bronze:'#726c58');
  }
  // Low, dark rotating mechanism is visually swallowed by the pit.
  cylinder(x,.10,z,root+.28,root+.04,.80,'#172326',24);
  cylinder(x,.90,z,root+.04,root-.04,.36,slate,24);
 }
 function krakenFence(x,z,half,opening){
  const edge=half-.38,ground=.15;
  const post=(X,Z,major=false)=>{
   const w=major?.37:.14,top=major?1.97:1.48;
   box(x+X,ground,z+Z,w+.12,.17,w+.12,slate);
   box(x+X,ground+.17,z+Z,w,top-ground-.17,w,ink);
   box(x+X,top-.13,z+Z,w+.08,.10,w+.08,bronze);
   cylinder(x+X,top,z+Z,major?.24:.105,.008,major?.47:.30,ink,4);
   if(major){
    box(x+X,top-.55,z+Z,.39,.28,.39,'#4b4133');
    box(x+X,top-.50,z+Z,.40,.16,.40,amber);
    box(x+X,top-.32,z+Z,.43,.07,.43,ink);
   }
  };
  const span=(ax,az,bx,bz)=>{
   const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
   for(const y of [.48,1.24]){
    rod([x+ax,y,z+az],[x+bx,y,z+bz],.052,metal,6);
   }
   const count=Math.ceil(len/1.15);
   for(let i=1;i<count;i++)post(ax+dx*i/count,az+dz*i/count);
   // Short iron diagonal braces between every other pair of pickets.
   for(let i=0;i<count;i+=2){
    const t=i/count,u=Math.min(i+1,count)/count;
    rod([x+ax+dx*t,.48,z+az+dz*t],[x+ax+dx*u,1.24,z+az+dz*u],.035,metal,5);
   }
  };
  for(const sign of [-1,1]){
   const Z=sign*edge;
   span(-edge,Z,opening-1.18,Z);span(opening+1.18,Z,edge,Z);
   post(-edge,Z,true);post(edge,Z,true);
   post(opening-1.18,Z,true);post(opening+1.18,Z,true);
  }
  for(const X of [-edge,edge])span(X,-edge,X,edge);
 }
 function krakenBase(x,z,item){
  const half=item.w,radius=half-1.15,opening=(item.ports[0].x+.5)*2-half;
  // A thin dark foundation prevents the ordinary grass mesh showing through the recess.
  box(x,.025,z,half*2-.24,.04,half*2-.24,'#444e4c');
  krakenAbyss(x,z,radius,item.ride.radialWave.root);
  for(const sign of [-1,1]){
   box(x+opening,.08,z+sign*(half-.80),2.25,.17,1.3,'#8c8271');
   for(const side of [-1,1])box(x+opening+side*.97,.25,z+sign*(half-.80),.10,.07,1.24,bronze);
  }
  krakenFence(x,z,half,opening);
 }
 function krakenSite(x,z,item){
  box(x,.03,z,item.w*2-.4,.10,item.h*2-.4,'#9c9e90');
  const half=item.w*.29;
  for(const X of [-half,half])for(const Z of [-half,half]){
   rod([x+X,.13,z+Z],[x+X,4.6,z+Z],.09,bronze,6);
   rod([x+X,.25,z+Z],[x-X,4.5,z+Z],.055,'#a88b61',5);
   for(const y of [1.6,3.2,4.6])rod([x+X,y,z+Z],[x-X,y,z+Z],.065,bronze,5);
  }
 }
 // Swept, faceted mantle, broad skull, narrow jaw and angular brow.
 function krakenHead(w){
  // Enlarged mantle only: retain the mechanical hub and arm/seat pose dimensions.
  const k=w.root/1.85*1.6,p=(x,y,z)=>[x*k,y*k,z*k];
  const ring=(y,rx,rz,zc)=>Array.from({length:12},(_,i)=>{
   const a=i*Math.PI/6;return p(rx*Math.cos(a)*(1+.055*Math.cos(3*a)),y,zc+rz*Math.sin(a));
  });
  const rings=[ring(.05,.82,.85,.05),ring(.66,1.48,1.3,.05),ring(1.65,2.02,1.67,-.12),ring(2.65,2.24,1.82,-.37),ring(3.56,1.73,1.51,-.77),ring(4.22,.88,.85,-1.08),ring(4.48,.12,.14,-1.27)];
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<12;i++){const n=(i+1)%12,a=rings[j],b=rings[j+1];quad(a[i],b[i],b[n],a[n],i%3===0?ridge:j<2?slate:skin)}
  for(let i=0;i<12;i++){const n=(i+1)%12;tri(rings[6][i],p(0,4.52,-1.27),rings[6][n],ridge);tri(rings[0][n],p(0,.05,.05),rings[0][i],slate)}
  const mount=w.root/1.85;
  cylinder(0,-.13*mount,0,1.1*mount,1.26*mount,.45*mount,ink,16);
  // Radially symmetric fleshy skirt overlaps the independently rotating arm roots.
  const skirt=(y,r)=>Array.from({length:32},(_,i)=>{
   const a=i*Math.PI/16,rr=r*(1+.065*Math.cos(a*8));return [rr*Math.cos(a)*mount,y*mount,rr*Math.sin(a)*mount];
  });
  const collar=[skirt(-.24,1.46),skirt(.12,2.02),skirt(.52,2.30),skirt(1.05,2.38)];
  for(let j=0;j<collar.length-1;j++)for(let i=0;i<32;i++){
   const n=(i+1)%32;quad(collar[j][i],collar[j+1][i],collar[j+1][n],collar[j][n],j===0?slate:i%4===0?ridge:skin);
  }
  for(const side of [-1,0,1])for(let j=0;j<3;j++){
   const X=side*(1.18-.20*j),Y=2.55+.49*j,Z=-1.95+.10*j;
   tri(p(X-.26,Y-.23,Z+.36),p(X,Y+.46,Z-.38),p(X+.26,Y+.04,Z+.24),ridge);
   tri(p(X+.26,Y+.04,Z+.24),p(X,Y+.46,Z-.38),p(X-.26,Y-.23,Z+.36),slate);
  }
  for(const side of [-1,1]){
   const x=side*.91;
   sphere(x*k,1.78*k,1.35*k,.68*k,.48*k,.34*k,ink,12,7);
   sphere(x*k,1.76*k,1.61*k,.35*k,.22*k,.15*k,amber,12,6);
   sphere(x*k,1.76*k,1.74*k,.074*k,.18*k,.042*k,'#17191a',8,5);
   rod(p(side*.25,1.89,1.75),p(side*1.59,2.35,1.28),.23*k,slate,7);
   tri(p(side*.29,2.04,1.83),p(side*1.71,2.58,1.25),p(side*1.53,2.08,1.67),ridge);
   for(let j=0;j<3;j++){const y=1.25+j*.16;rod(p(side*1.29,y,1.42),p(side*1.73,y+.10,1.05),.045*k,belly,5)}
  }
  // Recessed maw and angular overlapping chitin beak, not a smiling mouth.
  sphere(0,.75*k,1.29*k,.79*k,.60*k,.48*k,ink,12,8);
  const tip=p(0,.42,2.04),top=p(0,1.32,1.58),left=p(-.55,.91,1.68),right=p(.55,.91,1.68),root=p(0,.80,1.34);
  tri(left,top,tip,'#b79b6f');tri(top,right,tip,'#7e694d');tri(left,tip,root,slate);tri(tip,right,root,ink);
  tri(p(-.43,.43,1.51),p(.43,.43,1.51),p(0,.72,1.88),bronze);
  for(const side of [-1,1])for(let i=0;i<3;i++){const x=side*(.68+i*.23);rod(p(x,.52-i*.06,1.08),p(x+side*.22,.16,1.37-i*.08),.14*k,skin,7)}
 }
 // A continuous tapered tube with two rows of sucker cups, no ball-jointed plush arms.
 function krakenArm(w){
  const L=w.length,k=w.root/1.85,n=10,steps=12;
  // Extend the visible root behind the mechanical pivot and lift it into the
  // enlarged mantle. The original endpoint is exact, so seats never drift.
  const point=t=>[.33*k*Math.sin(t*Math.PI*2)*Math.sin(t*Math.PI),k*(.64*Math.sin(t*Math.PI)+.22*Math.sin(t*Math.PI*3)+.54*Math.pow(1-t,3)),L*t-.48*k*Math.pow(1-t,4)];
  const rad=t=>k*(.73-.51*t+.36*Math.pow(1-t,3));
  const rings=Array.from({length:steps+1},(_,i)=>{const t=i/steps,[x,y,z]=point(t),r=rad(t);return Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n;return [x+r*Math.cos(a),y+r*.80*Math.sin(a),z]})});
  for(let i=0;i<steps;i++)for(let j=0;j<n;j++){const q=(j+1)%n,a=rings[i],b=rings[i+1];quad(a[j],a[q],b[q],b[j],j>=5?belly:j%3===0?ridge:skin)}
  for(let i=0;i<n;i++){const j=(i+1)%n;tri(rings[0][j],rings[0][i],point(0),skin);tri(rings[steps][i],rings[steps][j],point(1),slate)}
  for(let i=1;i<=10;i++){
   const t=i/12,[x,y,z]=point(t),r=rad(t),cup=r*.43;
   for(const side of [-1,1]){
    const X=x+side*r*.45,Y=y-r*.76;
    cylinder(X,Y-.13*k,z,cup,cup*.90,.14*k,rim,9);
    cylinder(X,Y-.145*k,z,cup*.56,cup*.56,.025*k,ink,9);
   }
   if(i%2===0)tri([x-r*.32,y+r*.64,z-.23*k],[x,y+r*1.13,z+.1*k],[x+r*.32,y+r*.64,z+.28*k],ridge);
  }
  rod([0,0,L-.32],[0,0,L],.28*k,metal,9);
 }
 function krakenPod(){
  box(0,-.23,0,1.97,.28,1.48,ink);box(0,.05,0,1.84,.19,1.33,metal);
  for(const X of [-.43,.43]){
   box(X,.24,.02,.74,.16,.70,'#454847');box(X,.24,-.42,.75,.78,.17,slate);
   for(const dx of [-.34,.34])rod([X+dx,.36,-.35],[X+dx,.68,.40],.055,bronze,6);
   rod([X-.34,.68,.40],[X+.34,.68,.40],.055,bronze,6);
  }
  for(const X of [-.94,.94]){box(X,.12,0,.12,.32,1.04,bronze);box(X,.23,.27,.15,.12,.20,amber)}
 }
 function kraken(){
  const {appendPose,vertexCount}=geo;
  let upload;const templates=new Map();
  function poses(b,def,r,emit){
   emit('head',()=>krakenHead(def.radialWave),ParkRides.partPose(b,r,'head'));
   for(let arm=0;arm<def.radialWave.arms;arm++){
    emit('arm',()=>krakenArm(def.radialWave),ParkRides.partPose(b,r,'arm',arm));
    emit('pod',krakenPod,ParkRides.partPose(b,r,'pod',arm));
   }
  }
  function preview(b){const def=ParkModel.items[b.id].ride;poses(b,def,null,(_k,make,p)=>appendPose(make,p))}
  return {
   build({b,item,x,z,part}){
    if(part==='site'){krakenSite(x,z,item);return}
    if(part==='track'){const start=vertexCount();preview({...b,rot:0});return Array(vertexCount()-start).fill(.12)}
    krakenBase(x,z,item);
   },
   preview,ghost:preview,
   motion:{
    prepare(make){upload=make},
    draw(mesh,b,r,tint){
     const def=ParkModel.items[b.id].ride,key=def.radialWave.root+':'+def.radialWave.length;
     let parts=templates.get(key);
     if(!parts){parts={head:upload(()=>krakenHead(def.radialWave)),arm:upload(()=>krakenArm(def.radialWave)),pod:upload(krakenPod)};templates.set(key,parts)}
     poses(b,def,r,(part,_make,p)=>mesh(parts[part],0,-1,0,undefined,tint,p));
    }
   }
  };
 }
 // Cyclone: static circular loading apron, cached ring and lifting ram.
 function cyclone(){
  const {appendPose,vertexCount}=geo,navy='#233c53',steel='#58798c',orange='#e26a3b',cream='#f5db9c',teal='#328d9d',cyan=geo.surface('#8ee6ed','emissive');
  function base(x,z,item){
   const B=(X,Y,Z,w,h,d,col)=>box(x+X,Y,z+Z,w,h,d,col);
   B(0,.025,0,7.76,.095,7.76,'#8d9a9d');
   cylinder(x,.12,z,3.18,3.18,.15,navy,32);cylinder(x,.27,z,3.04,3.04,.11,'#a9bec3',32);
   cylinder(x,.38,z,.58,.54,.16,steel,16);
   for(let i=0;i<16;i++){const a=i*Math.PI/8;B(2.91*Math.sin(a),.38,2.91*Math.cos(a),.13,.045,.13,i%2?cream:orange)}
   const edge=3.77,span=(ax,az,bx,bz)=>{
    const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.2);
    for(let i=0;i<=n;i++){const t=i/n;B(ax+(bx-ax)*t,.12,az+(bz-az)*t,.12,.85,.12,navy)}
    for(const y of [.36,.88])rod([x+ax,y,z+az],[x+bx,y,z+bz],.04,steel,5);
   };
   span(-edge,-edge,edge,-edge);span(-edge,-edge,-edge,edge);span(edge,-edge,edge,edge);
   // Port centres are authoritative; leave the entry and exit walkways clear.
   const gates=item.ports.map(p=>(p.x+.5)*2-item.w).sort((a,b)=>a-b);
   let from=-edge;for(const gate of gates){if(gate-0.80>from)span(from,edge,gate-.80,edge);from=gate+.80;B(gate,.12,3.46,1.45,.08,.82,cream)}
   if(from<edge)span(from,edge,edge,edge);
   B(0,.12,3.66,2.25,.65,.22,navy);B(0,.77,3.66,2.30,.38,.26,orange);B(0,.84,3.81,1.98,.20,.06,cyan);
   for(const X of [-1.15,1.15]){B(X,.12,3.66,.16,1.07,.18,steel);B(X,1.19,3.66,.22,.13,.23,cream)}
  }
  function ring(def){
   const d=def.tiltSpinner,R=d.radius;
   cylinder(0,-.13,0,.57,.57,.22,navy,16);
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,local=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
    rod(local(.35,-.08),local(R-.15,-.08),.105,steel,6);
   }
   // Continuous segmented annular deck and a high, colourful outer cage.
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16,at=(r,h,t)=>[Math.sin(t)*r,h,Math.cos(t)*r];
    quad(at(1.40,0,a),at(1.40,0,b),at(R,0,b),at(R,0,a),i%4<2?'#557785':'#668e96');
    quad(at(R,-.10,a),at(R,0,a),at(R,0,b),at(R,-.10,b),navy);
    rod(at(R-.04,.10,a),at(R-.04,.10,b),.055,cream,5);
    rod(at(R-.04,1.21,a),at(R-.04,1.21,b),.055,cream,5);
    if(i%2===0){rod(at(R-.04,.06,a),at(R-.04,1.21,a),.045,navy,5);
     box(...at(R-.04,.85,a),.12,.12,.12,cyan)}
    quad(at(R-.06,.13,a),at(R-.06,.68,a),at(R-.06,.68,b),at(R-.06,.13,b),i%4<2?orange:teal);
   }
   for(const [i,s] of def.slots.entries()){
    const c=Math.cos(s.yaw),q=Math.sin(s.yaw);
    appendPose(()=>{
     const col=i%2?teal:orange;
     box(0,.32,0,.66,.19,.60,col);box(0,.51,-.34,.70,.69,.14,col);
     box(0,1.13,-.34,.51,.13,.16,navy);
     for(const X of [-.31,.31])rod([X,.58,-.27],[X,.80,.30],.044,steel,5);
     rod([-.31,.80,.30],[.31,.80,.30],.05,cream,5);
    },{x:s.x,y:s.y-.51,z:s.z,side:[c,0,q],up:[0,1,0],forward:[-q,0,c]});
   }
  }
  function ram(){cylinder(0,0,0,.32,.24,1,steel,12);cylinder(0,.88,0,.42,.42,.12,navy,12)}
  function ramPose(p){return {x:p.x,y:.46,z:p.z,side:[1,0,0],up:[0,Math.max(.01,p.y-.46),0],forward:[0,0,1]}}
  function preview(b){const def=ParkModel.items[b.id].ride,p=ParkRides.partPose(b,null,'ring');appendPose(ram,ramPose(p),false);appendPose(()=>ring(def),p)}
  let upload,ringMesh,ramMesh;
  return {build({b,item,x,z,part}){
    if(part==='track'){const start=vertexCount();preview({...b,rot:0});return Array(vertexCount()-start).fill(.12)}
    base(x,z,item);
   },preview,ghost:preview,
   motion:{prepare(make){upload=make},draw(mesh,b,r,tint){
    ringMesh??=upload(()=>ring(ParkModel.items[b.id].ride));ramMesh??=upload(ram);
    const p=ParkRides.partPose(b,r,'ring');
    mesh(ramMesh,0,-1,0,undefined,tint,ramPose(p));mesh(ringMesh,0,-1,0,undefined,tint,p);
   }}
  };
 }
 const krakenVisual=kraken();
 return {cyclone:cyclone(),carousel:spinner(carouselBase,carousel),mini_roundabout:spinner(roundaboutBase,roundaboutSwings),kraken:krakenVisual,kraken_legacy:krakenVisual};

 }
 return {create};
})();
