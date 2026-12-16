'use strict';
const ParkCycloneLocalModel=(()=>{
 function create(geo,ParkModel,ParkRides){
 const {palette,disk,cylinder,rod,box,sphere,quad,tri}=geo;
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
 return {cyclone:cyclone()};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCycloneLocalModel;
