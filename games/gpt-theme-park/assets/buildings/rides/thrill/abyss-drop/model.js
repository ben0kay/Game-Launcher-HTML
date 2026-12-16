'use strict';
// Static tower and a single lazily cached moving carriage. No ride state here.
const ParkDropTowerLocalModel=(()=>{
 function create(geo,ParkModel,ParkRides){
  const {box,rod,surface,appendPose,vertexCount}=geo;
  const dark='#263947',steel=surface('#607b8d','paintedMetal'),trim='#8b9ba5',gold='#d9a75a',cyan=surface('#8beaff','emissive'),black='#101b25';
  function tower(x,z,item){
   const B=(X,Y,Z,w,h,d,col)=>box(x+X,Y,z+Z,w,h,d,col);
   // Raised platform and dark recessed chamber (no terrain modification).
   B(0,.025,0,15.7,.09,15.7,'#65727a');B(0,.115,0,9.5,.05,9.5,black);
   for(const sign of [-1,1]){
    B(sign*6.28,.115,0,3.0,.48,15.4,dark);B(0,.115,sign*6.28,9.56,.48,3.0,dark);
    B(sign*4.84,.45,0,.20,.22,9.8,trim);B(0,.45,sign*4.84,9.6,.22,.20,trim);
    B(sign*4.73,.51,0,.045,.06,9.4,cyan);B(0,.51,sign*4.73,9.4,.06,.045,cyan);
   }
   B(0,.165,0,2.9,.32,2.9,'#3f5360');
   for(const X of [-1.15,1.15])for(const Z of [-1.15,1.15]){
    B(X,.48,Z,.34,28.55,.34,steel);B(X*1.18,.55,Z*1.18,.085,27.8,.085,cyan);
   }
   for(let y=.8;y<28;y+=3.25){
    const hi=Math.min(28.6,y+3.25);
    for(const sign of [-1,1]){
     const a=sign*1.15;
     rod([x-1.15,y,z+a],[x+1.15,hi,z+a],.075,steel,4);rod([x+1.15,y,z+a],[x-1.15,hi,z+a],.075,steel,4);
     rod([x+a,y,z-1.15],[x+a,hi,z+1.15],.075,steel,4);rod([x+a,y,z+1.15],[x+a,hi,z-1.15],.075,steel,4);
     B(0,y,a,2.55,.18,.22,trim);B(a,y,0,.22,.18,2.55,trim);
    }
   }
   B(0,28.7,0,3.3,.35,3.3,dark);B(0,29.05,0,2.85,.68,2.85,steel);
   for(const sign of [-1,1]){B(sign*1.47,29.14,0,.09,.29,2.7,cyan);B(0,29.14,sign*1.47,2.7,.29,.09,cyan)}
   B(0,29.73,0,3.15,.27,3.15,trim);
   const edge=7.7,span=(ax,az,bx,bz)=>{
    const len=Math.hypot(bx-ax,bz-az),n=Math.ceil(len/1.45);
    for(let i=0;i<=n;i++){const t=i/n;B(ax+(bx-ax)*t,.60,az+(bz-az)*t,.12,.90,.12,steel)}
    for(const y of [.83,1.40])rod([x+ax,y,z+az],[x+bx,y,z+bz],.045,steel,4);
   };
   span(-edge,-edge,edge,-edge);span(-edge,-edge,-edge,edge);span(edge,-edge,edge,edge);
   const gates=item.ports.map(p=>(p.x+.5)*2-item.w).sort((a,b)=>a-b);
   let from=-edge;
   for(const gate of gates){span(from,edge,gate-1.05,edge);from=gate+1.05;B(gate,.12,7.36,1.95,.47,1.1,'#89979c')}
   span(from,edge,edge,edge);
   for(const l of item.lights){B(l.x,.60,l.z,.18,.76,.18,dark);B(l.x,1.36,l.z,.27,.14,.27,geo.surface(l.color,'emissive'))}
   // Front marquee and distinct entry/exit gate posts.
   B(0,.60,7.32,3.0,2.32,.22,dark);B(0,2.41,7.47,2.84,.34,.08,cyan);B(0,2.75,7.4,3.2,.22,.38,steel);
   for(const [i,g] of gates.entries())for(const dx of [-1,1]){
    B(g+dx*1.03,.60,7.57,.19,1.8,.23,dark);B(g+dx*1.03,2.40,7.57,.28,.15,.30,surface(i?'#90d9ff':'#77e0ae','emissive'));
   }
  }
  function carriage(def){
   const local=(x,y,z,a)=>({x,y,z,side:[Math.cos(a),0,Math.sin(a)],up:[0,1,0],forward:[-Math.sin(a),0,Math.cos(a)]});
   for(let side=0;side<4;side++)appendPose(()=>{
    box(0,0,3.05,6.35,.22,2.38,dark);box(0,.22,4.18,6.35,.17,.18,steel);
    box(0,.08,4.25,6.35,.085,.045,cyan);box(0,.22,1.95,6.35,.25,.25,steel);
   },local(0,0,0,side*Math.PI/2));
   for(const slot of def.slots)appendPose(()=>{
    box(0,.39,0,.70,.15,.64,'#be894f');box(0,.45,-.34,.71,.93,.17,'#b17b42');box(0,1.16,-.34,.53,.24,.19,'#283949');
    for(const side of [-1,1]){
     rod([side*.30,.77,-.27],[side*.30,1.26,-.20],.052,steel,5);
     rod([side*.30,1.26,-.20],[side*.30,.94,.32],.052,steel,5);
    }
    rod([-.30,.94,.32],[.30,.94,.32],.055,gold,5);box(0,.23,.34,.58,.095,.24,trim);
   },local(slot.x,slot.y-.83,slot.z,slot.yaw));
  }
  let upload,template;
  function preview(b){appendPose(()=>carriage(ParkModel.items[b.id].ride),ParkRides.partPose(b,null,'carriage'))}
  return {abyss_drop:{
   build({b,item,x,z,part}){
    if(part==='track'){const start=vertexCount();preview({...b,rot:0});return Array(vertexCount()-start).fill(.12)}
    tower(x,z,item);
   },
   preview,ghost:preview,
   motion:{
    prepare(make){upload=make},
    draw(mesh,b,r,tint){template??=upload(()=>carriage(ParkModel.items[b.id].ride));mesh(template,0,-1,0,undefined,tint,ParkRides.partPose(b,r,'carriage'))}
   }
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkDropTowerLocalModel;
