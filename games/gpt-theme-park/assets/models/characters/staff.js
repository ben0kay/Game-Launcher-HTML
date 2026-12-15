'use strict';
const ParkCharacterStaff=(()=>{
 function create(geo,equipment){
  const {box,cylinder,sphere,rod,tri}=geo;
  const {staffTools}=equipment;
 function staffUniform(g,s,bodyY,mop=0){
  const u=g.uniform;if(!u)return;
  if(u.bib){
   box(0,bodyY+.06*s,0,.47*s,.36*s,.35*s,u.bib);
   for(const side of [-1,1])box(side*.13*s,bodyY+.34*s,0,.075*s,.26*s,.36*s,u.bib);
  }
  if(u.hatStyle==='helmet'){
   cylinder(0,bodyY+.91*s,0,.29*s,.29*s,.04*s,u.hat,12);
   sphere(0,bodyY+.97*s,0,.25*s,.16*s,.25*s,u.hat,10,5);
  }else if(u.hatStyle==='cap'){
   sphere(0,bodyY+.91*s,0,.265*s,.13*s,.25*s,u.hat,10,5);
   box(0,bodyY+.86*s,.21*s,.38*s,.045*s,.24*s,u.hat);
  }
  if(u.costume)performerUniform(u,s,bodyY);
  // Optional uniform details are shared descriptors, never role-ID branches.
  if(u.shortSleeves&&!u.costume)for(const side of [-1,1])rod([side*.25*s,bodyY+.46*s,0],[side*.29*s,bodyY+.31*s,.026*s],.096*s,u.shirt,5);
  if(u.epaulettes){
   for(const side of [-1,1]){
    box(side*.18*s,bodyY+.585*s,0,.13*s,.035*s,.19*s,u.epaulettes);
    box(side*.115*s,bodyY+.275*s,.174*s,.14*s,.12*s,.026*s,u.shirt);
    box(side*.115*s,bodyY+.38*s,.19*s,.145*s,.025*s,.027*s,u.epaulettes);
   }
   box(0,bodyY+.48*s,.179*s,.095*s,.105*s,.025*s,u.epaulettes);
  }
  if(u.belt){
   box(0,bodyY+.008*s,0,.49*s,.075*s,.37*s,u.belt);
   box(0,bodyY+.024*s,.20*s,.09*s,.045*s,.025*s,'#a4b0bf');
   box(-.26*s,bodyY-.005*s,0,.11*s,.14*s,.16*s,u.belt);
  }
  if(u.badge){
   function shield(x,y,z,w,h){
    const p=(a,b)=>[(x+a*w)*s,bodyY+(y+b*h)*s,z*s];
    const a=p(-.5,.5),b=p(.5,.5),c=p(.39,-.13),d=p(0,-.5),e=p(-.39,-.13);
    tri(a,e,d,u.badge);tri(a,d,b,u.badge);tri(b,d,c,u.badge);
   }
   shield(-.115,.457,.195,.105,.115);
   if(u.hatStyle==='cap')shield(0,.947,.252,.10,.09);
  }
  if(u.radio)equipment.shoulderRadio(s,bodyY);
  if(u.pouch)box(-.25*s,bodyY+.015*s,-.02*s,.16*s,.20*s,.20*s,u.pouch);
  if(!g.medicalCarry&&!mop)staffTools[u.tool]?.(s,bodyY);
 }
 // All costume geometry shares the staff template and LOD pipeline.
 function performerUniform(u,s,y){
  const b=(x,h,z,w,t,d,c)=>box(x*s,y+h*s,z*s,w*s,t*s,d*s,c);
  const ball=(x,h,z,rx,ry,rz,c)=>sphere(x*s,y+h*s,z*s,rx*s,ry*s,rz*s,c,8,4);
  const pin=(a,b,r,c)=>rod(a.map((v,i)=>v*s+(i===1?y:0)),b.map((v,i)=>v*s+(i===1?y:0)),r*s,c,5);
  if(u.costume==='mascot'){
   ball(0,.79,0,.37,.35,.32,u.hat);
   for(const side of [-1,1]){
    ball(side*.27,1.07,-.015,.13,.14,.10,u.hat);
    ball(side*.27,1.08,.062,.078,.088,.035,'#eac397');
    ball(side*.12,.86,.285,.037,.045,.022,'#30263a');
   }
   ball(0,.72,.28,.16,.13,.095,'#f6d6ad');
   ball(0,.78,.365,.064,.041,.035,'#30263a');
   ball(0,.28,.16,.18,.22,.045,u.accent);
   return;
  }
  b(0,.28,.181,.065,.065,.035,u.accent);
  for(const side of [-1,1])b(side*.07,.27,.18,.09,.085,.036,u.accent);
  if(u.hatStyle==='jester'){
   ball(0,.95,0,.29,.13,.25,u.hat);
   for(const side of [-1,1]){
    const c=side<0?u.hat:u.trousers;
    pin([side*.08,.97,0],[side*.24,1.16,0],.105,c);
    pin([side*.24,1.16,0],[side*.41,1.03,0],.062,c);
    ball(side*.42,1.02,0,.065,.065,.065,u.accent);
    b(side*.15,.46,.09,.15,.055,.19,u.accent);
   }
  }else if(u.hatStyle==='topHat'){
   cylinder(0,y+.94*s,0,.32*s,.32*s,.045*s,u.hat,10);
   cylinder(0,y+.98*s,0,.205*s,.20*s,.34*s,u.hat,10);
   cylinder(0,y+.99*s,0,.211*s,.209*s,.075*s,u.accent,10);
   b(0,.10,-.18,.43,.39,.055,'#262d43');
   b(0,.10,.18,.10,.14,.035,'#f3e7da');
  }else{
   pin([-.17,.47,.19],[.17,.10,.19],.045,u.accent);
   ball(0,1.04,-.035,.085,.085,.085,u.accent);
  }
 }
 function mopArms(g,s,y,frame){
  if(!frame)return false;
  const hands=equipment.mopWorking(s,y,frame);
  for(const [i,side] of [-1,1].entries()){
   const shoulder=[side*.25*s,y+.46*s,0],hand=hands[i],elbow=[side*.32*s,y+.23*s,.19*s];
   rod(shoulder,elbow,.085*s,g.skin,5);rod(elbow,hand,.075*s,g.skin,5);sphere(...hand,.078*s,.080*s,.078*s,g.skin,6,3);
  }
  return true;
 }
 // Static, cached carrying/escort arms. Walking legs use the crowd pipeline.
 function medicalArms(g,s,y){
  const pose=g.medicalCarry;
  if(!g.role||!['front','rear','escort'].includes(pose))return false;
  for(const side of [-1,1]){
   const shoulder=[side*.25*s,y+.46*s,0];
   const carrying=pose!=='escort',reach=carrying?(pose==='front'?-.20:.20):.07;
   const hand=carrying?[side*.29*s,y+.07*s,reach*s]:
    side<0?[-.57*s,y+.26*s,.035*s]:[.34*s,y+.12*s,.06*s];
   const elbow=[side*(carrying?.31:.32)*s,y+.23*s,reach*.45*s];
   rod(shoulder,elbow,.085*s,g.skin,5);
   rod(elbow,hand,.075*s,g.skin,5);
   sphere(...hand,.078*s,.080*s,.078*s,g.skin,6,3);
  }
  return true;
 }
 const lift=[.25,.70,1,.82,.95,.35];
 function performerArms(g,s,y,frame){
  const u=g.uniform;if(!u?.costume)return false;
  const pose=lift[frame-1]??0,phase=(frame-1)*Math.PI/3;
  for(const side of [-1,1]){
   let elbow=[side*.32,.28,.025],hand=[side*.35,.10,.065];
   if(frame&&u.gesture==='juggle'){
    elbow=[side*.39,.28,.10];hand=[side*.30,.43+.09*Math.sin(phase+(side<0?Math.PI:0)),.30];
   }else if(frame&&(side===1||u.gesture==='cheer')){
    elbow=[side*(.32+.13*pose),.28+.27*pose,.06];
    hand=[side*(.35+.12*pose+.09*Math.sin(phase)*pose),.10+.88*pose,.09+.16*pose];
   }
   const point=a=>[a[0]*s,y+a[1]*s,a[2]*s],shoulder=point([side*.24,.45,0]),e=point(elbow),h=point(hand);
   rod(shoulder,e,.092*s,u.shirt,5);rod(e,h,.075*s,u.costume==='mascot'?u.hat:g.skin,5);
   sphere(h[0],h[1],h[2],.085*s,.095*s,.08*s,u.costume==='mascot'?u.accent:g.skin,8,4);
   if(u.gesture==='flourish'&&side===1){
    const tip=[h[0]+.08*s,h[1]+.24*s,h[2]+.04*s];
    rod(h,tip,.022*s,'#272c42',5);sphere(...tip,.032*s,.032*s,.032*s,'#fff5db',6,3);
   }
  }
  if(frame&&u.gesture==='juggle')for(let i=0;i<3;i++){
   const a=phase+i*Math.PI*2/3,x=.32*Math.cos(a),h=.62+.43*Math.abs(Math.sin(a));
   sphere(x*s,y+h*s,.33*s,.073*s,.073*s,.073*s,['#f65b75','#ffcc55','#55d9cd'][i],8,4);
  }
  return true;
 }
  return {staffUniform,performerArms,medicalArms,mopArms};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterStaff;
