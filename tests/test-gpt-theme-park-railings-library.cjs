'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/assets/models/';
const G=require(root+'geometry.js'),D=require(root+'model-detail.js'),R=require(root+'library/railings.js');
// Fixed representative component fixtures from VAL-01E. Original and extracted
// source blocks were independently compared before recording these fingerprints.
function fixture(geo,R,id,x,z,delays){
 const {box,surface,vertexCount}=geo;
 if(id==='kraken'){
  const slate='#29383b',ink='#151e27',bronze='#987347',amber='#e6b05c',metal='#34454b';
  for(const half of [12,10]){
   const edge=half-.38,opening=-1;
   const post=(X,Z,major=false)=>R.krakenPost(geo,x+X,z+Z,major,{slate,ink,bronze,amber});
   const span=(ax,az,bx,bz)=>R.bracedSpan(geo,x,z,ax,az,bx,bz,{metal,post});
   for(const sign of [-1,1]){const Z=sign*edge;span(-edge,Z,opening-1.18,Z);span(opening+1.18,Z,edge,Z);post(-edge,Z,true);post(edge,Z,true);post(opening-1.18,Z,true);post(opening+1.18,Z,true)}
   for(const X of [-edge,edge])span(X,-edge,X,edge);
  }
 }else if(id==='skyloop'){
  const fence=[{a:[-11.9,-11.9],b:[-7.14,-11.9]},{a:[-7.14,-11.9],b:[-2.38,-11.9]},{a:[11.9,-11.9],b:[11.9,-7.14]},{a:[1.164,11.9],b:[3.492,11.9]}],posts=new Set();
  const lightKey=(X,Z)=>X.toFixed(4)+':'+Z.toFixed(4),lamps=new Map([[lightKey(-11.9,-11.9),'#8beaff']]);
  for(const [i,panel] of fence.entries()){
   const start=vertexCount(),[ax,az]=panel.a,[bx,bz]=panel.b,dx=bx-ax,dz=bz-az,A=[x+ax,z+az],B=[x+bx,z+bz],metal='#31556b',cap='#e1ab52';
   for(const P of [A,B]){const key=P.map(v=>v.toFixed(4)).join(':');if(posts.has(key))continue;posts.add(key);const color=lamps.get(lightKey(P[0]-x,P[1]-z));R.cappedPost(geo,P[0],P[1],{metal,cap:color?surface(color,'emissive'):cap})}
   R.boxRailPanel(geo,A,B,dx,dz,metal);
   const d=.12+2.38*i/Math.max(1,fence.length-1);for(let j=start;j<vertexCount();j++)delays.push(d);
  }
 }else if(id==='stage'){
  const steel=surface('#667d91','paintedMetal'),edgeX=11.65,scale=1,item={w:12,ports:[{x:2},{x:9}]};
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const rail=(ax,az,bx,bz)=>R.postAndRodRails(geo,x,z,ax,az,bx,bz,{spacing:2,post:[.12,.12,.83,.12],postColor:steel,heights:[.35,.88],radius:.035,railColor:steel,sides:4});
  rail(-edgeX,-9.6,-edgeX,9.65);rail(edgeX,-9.6,edgeX,9.65);rail(-edgeX,-9.6,edgeX,-9.6);
  const ports=item.ports.map(p=>((p.x+.5)*2-item.w)/scale).sort((a,b)=>a-b),gap=1.05/scale;
  let from=-edgeX;
  for(const [i,px] of ports.entries()){rail(from,9.65,px-gap,9.65);from=px+gap;B(px,.12,9.18,1.95/scale,.025,1.2,i?'#80a9be':'#86b49d');for(const side of [-1,1])B(px+side*gap,.12,9.65,.18,1.05,.18,steel)}
  rail(from,9.65,edgeX,9.65);
 }else if(id==='railway'){
  const green='#356b50';
  for(const [a,b] of [[[-9.8,-7.75],[9.8,-7.75]],[[-9.8,-7.75],[-9.8,7.75]],[[9.8,-7.75],[9.8,7.75]],[[-9.8,7.75],[-6.2,7.75]],[[-3.8,7.75],[3.8,7.75]],[[6.2,7.75],[9.8,7.75]]])R.postAndRodRails(geo,x,z,...a,...b,{spacing:1.6,post:[.05,.11,.72,.11],postColor:green,heights:[.23,.61],radius:.045,railColor:green,sides:4,worldFirst:true});
 }else if(id==='tennis'){
  const metal=surface('#6e8790','paintedMetal'),wire='#9baeb2';
  for(const a of [[-6.86,-10.86,6.86,-10.86],[-6.86,-10.86,-6.86,10.86],[6.86,-10.86,6.86,10.86],[-6.86,10.86,-1.12,10.86],[1.12,10.86,6.86,10.86]])R.crossBracedFence(geo,x,z,...a,{metal,wire});
 }else if(id==='recycling'){
  const dark=surface('#334952','paintedMetal'),steel=surface('#a9b9b5','paintedMetal');
  for(const [ax,az,bx,bz] of [[-7.70,-13.68,7.70,-13.68],[-7.70,-13.68,-7.70,13.38],[7.70,-13.68,7.70,13.38],[-5.55,13.38,-2.70,13.38],[2.70,13.38,5.55,13.38]]){
   R.postAndRodRails(geo,x,z,ax,az,bx,bz,{spacing:2.3,post:[.18,.13,1.91,.13],postColor:dark,heights:[.57,1.66],radius:.045,railColor:steel,sides:5});
   R.boxPickets(geo,ax,az,bx-ax,bz-az,{spacing:.62,y:.56,width:.045,height:1.10,depth:.045,color:steel,origin:[x,z]});
  }
 }
}
function fingerprint(stream,h){const bytes=new DataView(new ArrayBuffer(8));for(let i=-1;i<stream.length;i++){bytes.setFloat64(0,i<0?stream.length:stream[i],true);for(let k=0;k<8;k++)h=Math.imul(h^bytes.getUint8(k),16777619)}return h>>>0}
const expected={kraken:2700929505,skyloop:2388837081,stage:639454621,railway:2979349477,tennis:2771403609,recycling:668444717};
let cases=0;
for(const [id,want] of Object.entries(expected)){
 let h=2166136261;
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[0,0],[7,11],[-3.25,14.5],[23.123,-1.317]]){
  const v=[],d=[],g=G.create(()=>v,10);g.setModelProfile(D.profile(level,smooth));fixture(g,R,id,x,z,d);
  assert(v.length>0&&v.length%30===0&&v.every(Number.isFinite),id);
  assert(d.every(Number.isFinite),id+' delays');if(id==='skyloop')assert.equal(d.length,v.length/10);
  h=fingerprint(v,h);h=fingerprint(d,h);cases++;
 }
 assert.equal(h,want,id+' railing mesh fingerprint');
}
console.log('VAL-01E railing component parity: '+cases+' cases passed.');
