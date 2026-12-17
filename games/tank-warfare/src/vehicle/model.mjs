import * as T from 'three';
import {combine} from '../environment/geometry.mjs';
import {canvasTexture} from '../surface-textures.mjs?v=6';
import {rng} from '../world-data.mjs?v=6';
// Shared original vehicle templates, grouped by material and articulation.
// All vehicles can reuse these geometry and material objects.
let cached;
function weatherTexture(){
 const random=rng(8841);
 return canvasTexture(256,256,(c,w,h)=>{
  const im=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=192+random()*47+11*Math.sin(x*.095)*Math.cos(y*.12);im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v*.96;im.data[i+3]=255;}
  c.putImageData(im,0,0);
  for(let i=0;i<270;i++){const x=random()*w,y=random()*h; c.strokeStyle=i%3===0?'#756e5c55':'#e7ddc94a';c.lineWidth=.5+random();c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*12,y+random()*3);c.stroke();}
 },{repeat:2});
}
function materials(){
 const map=weatherTexture(),mat=(color,metalness,roughness,weather=true)=>new T.MeshStandardMaterial({color,metalness,roughness,...(weather?{map}:{})});
 return {armor:mat(0x777a59,.32,.77),shade:mat(0x515642,.34,.83),edge:mat(0x939079,.48,.71),steel:mat(0x696963,.72,.58),track:mat(0x494943,.62,.82),rubber:mat(0x22251f,.04,.97,false),black:mat(0x252822,.16,.9,false),glass:mat(0x334b47,.37,.26,false),lamp:mat(0xd8cfad,.12,.36,false)};
}
function collector(mats){
 const groups=new Map();
 function add(key,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(g);}
 return {add,box:(key,w,h,l,x,y,z,rx=0,ry=0,rz=0)=>add(key,new T.BoxGeometry(w,h,l),x,y,z,rx,ry,rz),
  cyl:(key,top,bottom,h,x,y,z,rx=0,ry=0,rz=0,segments=20)=>add(key,new T.CylinderGeometry(top,bottom,h,segments),x,y,z,rx,ry,rz),
  finish:()=>Array.from(groups,([key,parts])=>({geometry:combine(parts),material:mats[key]}))};
}
// Ring loft: deliberately chamfered corners and independent front/rear
// slopes. Faces retain plate normals rather than spherical smoothing.
function armoredLoft(rings){
 const pos=[],uv=[],n=rings[0].length;
 function tri(a,b,c){for(const v of [a,b,c]){pos.push(...v);uv.push(v[0]*.35+v[1]*.11,v[2]*.35+v[1]*.22);}}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][i],d=rings[j+1][k];tri(a,c,b);tri(b,c,d);
 }
 const top=rings.at(-1),bottom=rings[0];for(let i=1;i<n-1;i++){tri(top[0],top[i+1],top[i]);tri(bottom[0],bottom[i],bottom[i+1]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function ring(w,y,back,front,c=.3,center=0){
 return [[-w+c,y,back+center],[w-c,y,back+center],[w,y,back+c+center],[w,y,front-c+center],[w-c,y,front+center],[-w+c,y,front+center],[-w,y,front-c+center],[-w,y,back+c+center]];
}
function hull(m){
 const b=collector(m);
 b.add('shade',armoredLoft([ring(1.23,.53,-2.6,2.58,.21),ring(1.44,.84,-2.85,2.89,.31),ring(1.42,1.36,-2.82,2.78,.34)]));
 b.add('armor',armoredLoft([ring(1.65,1.21,-2.89,2.96,.35),ring(1.63,1.38,-2.87,2.92,.34),ring(1.28,1.91,-2.57,2.18,.43),ring(1.18,2.02,-2.39,2.02,.35)]));
 for(const side of [-1,1]){
  const x=side*1.53;
  b.box('shade',.65,.57,4.84,x,.55,0);
  b.box('armor',.79,.095,5.64,x,1.20,0);
  for(let i=0;i<5;i++){const z=-2.15+i*1.04;b.box('shade',.74,.27,.99,x,1.07,z,0,0,side*.045);b.box('edge',.73,.035,.96,x,1.225,z);for(const dz of [-.39,.39])b.cyl('steel',.038,.038,.03,x,1.25,z+dz,0,0,0,6);}
  for(const z of [-2.55,2.55]){b.box('steel',.19,.18,.40,side*1.16,1.45,z);b.cyl('edge',.065,.065,.1,side*1.16,1.55,z);}
  b.box('shade',.36,.28,.91,side*1.05,1.96,-1.88);
  b.box('edge',.29,.06,.82,side*1.05,2.12,-1.88);
  b.box('black',.29,.12,.23,side*1.23,1.56,2.67);
  b.add('lamp',new T.SphereGeometry(.105,12,8),side*1.23,1.59,2.8);
  b.box('glass',.22,.08,.19,side*.62,1.96,1.92);
 }
 b.box('shade',1.65,.07,1.22,0,2.015,-1.65);
 for(let i=0;i<13;i++)b.box('black',.078,.045,.91,-.68+i*.113,2.055,-1.65,0,0,.12);
 for(let i=0;i<5;i++)b.box('steel',1.47,.032,.041,0,2.083,-2.12+i*.22);
 b.cyl('shade',.35,.36,.09,0,2.05,1.19);
 b.cyl('armor',.3,.33,.055,0,2.12,1.19);
 b.box('edge',.25,.055,.09,0,2.17,1.19);
 for(const side of [-1,1])b.cyl('steel',.13,.13,.18,side*.91,1.27,-2.87,Math.PI/2);
 return b.finish();
}
function turret(m){
 const b=collector(m);
 b.cyl('shade',1.04,1.16,.18,0,0,0);
 b.add('armor',armoredLoft([ring(1.16,.07,-1.42,1.12,.32),ring(1.25,.24,-1.49,1.22,.36),ring(1.16,.65,-1.36,1.16,.37),ring(.82,.92,-1.05,.65,.32),ring(.76,.96,-.98,.59,.28)]));
 b.add('shade',armoredLoft([ring(.69,.12,.68,1.30,.18),ring(.62,.62,.72,1.29,.17),ring(.45,.72,.76,1.15,.13)]));
 b.cyl('shade',.39,.42,.16,-.38,1.0,-.31);
 b.cyl('armor',.35,.36,.065,-.38,1.11,-.31);
 b.box('edge',.3,.055,.09,-.38,1.18,-.31);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;b.box('glass',.12,.09,.07,-.38+Math.sin(a)*.35,1.06,-.31+Math.cos(a)*.35,0,a);}
 b.cyl('shade',.28,.30,.10,.41,1.0,-.32);
 b.cyl('armor',.25,.25,.055,.41,1.075,-.32);
 b.box('shade',.29,.24,.27,.49,.94,.41);b.box('glass',.21,.10,.035,.49,.98,.56);
 for(const side of [-1,1]){
  for(let j=0;j<4;j++)b.cyl('steel',.075,.082,.30,side*1.02,.44,.31-j*.18,Math.PI*.28,0,side*.26,12);
  for(let j=0;j<3;j++)b.box('shade',.12,.12,.48,side*1.08,.31,-.92+j*.35);
 }
 b.cyl('black',.023,.038,1.30,.67,1.51,-.85,0,0,.08,8);
 b.cyl('steel',.075,.084,.12,.67,.96,-.85);
 b.box('shade',1.15,.30,.28,0,.34,-1.48);
 for(let i=0;i<7;i++)b.box('edge',.035,.28,.035,-.5+i*.166,.34,-1.63);
 return b.finish();
}
function barrel(m){
 const b=collector(m);
 b.cyl('shade',.36,.40,.54,0,0,.18,Math.PI/2);
 b.cyl('armor',.17,.225,2.75,0,0,1.82,Math.PI/2);
 b.cyl('edge',.235,.235,.11,0,0,.68,Math.PI/2);
 b.cyl('shade',.245,.245,.45,0,0,1.86,Math.PI/2);
 b.cyl('armor',.175,.195,.51,0,0,3.43,Math.PI/2);
 b.cyl('steel',.22,.20,.24,0,0,3.78,Math.PI/2);
 b.add('black',new T.CircleGeometry(.128,24),0,0,3.902);
 return b.finish();
}
function wheels(m){
 const b=collector(m);
 b.cyl('rubber',.435,.435,.49,0,0,0,0,0,Math.PI/2,24);
 b.cyl('steel',.338,.338,.515,0,0,0,0,0,Math.PI/2,24);
 b.cyl('shade',.255,.255,.535,0,0,0,0,0,Math.PI/2,20);
 b.cyl('edge',.135,.135,.565,0,0,0,0,0,Math.PI/2,16);
 for(let j=0;j<6;j++){const a=j*Math.PI/3;b.cyl('steel',.033,.033,.57,0,Math.sin(a)*.207,Math.cos(a)*.207,0,0,Math.PI/2,6);}
 return b.finish();
}
export function tankAsset(){
 if(cached)return cached;const m=materials();
 const p=collector(m);
 p.box('track',.66,.105,.235,0,0,0);p.box('steel',.61,.055,.087,0,.069,0);for(const x of [-.23,.23])p.box('steel',.08,.055,.22,x,.03,0);
 return cached={hull:hull(m),turret:turret(m),barrel:barrel(m),wheel:wheels(m),pad:p.finish()};
}
export function mountAsset(parent,parts){
 for(const part of parts){const mesh=new T.Mesh(part.geometry,part.material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);}
}
