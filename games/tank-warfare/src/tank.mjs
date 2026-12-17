import * as T from 'three';
import {pose} from './drive.mjs';
// Original fictional vehicle mesh; no imported model or weapon simulation.
const mat=(color,metalness=.24,roughness=.72)=>new T.MeshStandardMaterial({color,metalness,roughness});
export function createTank(scene){
 const root=new T.Group(),body=new T.Group();root.add(body);scene.add(root);
 const olive=mat(0x68704b),dark=mat(0x3c4936),edge=mat(0x85866a),rubber=mat(0x252820,.04,.96),steel=mat(0x4f5149,.65,.61),black=mat(0x1f2521),glass=mat(0x263d3a,.2,.25);
 function add(parent,geo,m,x,y,z,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const box=(p,m,w,h,l,x,y,z,rx=0,ry=0,rz=0)=>add(p,new T.BoxGeometry(w,h,l),m,x,y,z,rx,ry,rz);
 function sloped(w,h,l,topW,topL){const g=new T.BoxGeometry(w,h,l),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*topW);a.setZ(i,a.getZ(i)*topL);}a.needsUpdate=true;g.computeVertexNormals();return g;}
 add(body,sloped(2.9,.82,5.6,.85,.82),olive,0,.99,0);
 add(body,sloped(3.45,.52,5.8,.83,.82),dark,0,1.6,0);
 box(body,olive,2.75,.22,4.6,0,1.88,0);
 const wheels=[],pads=[],padGeo=new T.BoxGeometry(.62,.13,.265);
 const dummy=new T.Object3D();
 for(const side of [-1,1]){
  const x=side*1.52;
  box(body,black,.54,.72,5.1,x,.63,0);
  for(let i=0;i<7;i++){const z=-2.25+i*.75,rad=i===0||i===6?.41:.43;const wheel=new T.Group();wheel.position.set(x,.52,z);body.add(wheel);wheels.push(wheel);
   add(wheel,new T.CylinderGeometry(rad,rad,.48,18),rubber,0,0,0,0,0,Math.PI/2);
   add(wheel,new T.CylinderGeometry(rad*.72,rad*.72,.5,14),steel,0,0,0,0,0,Math.PI/2);
   add(wheel,new T.CylinderGeometry(.13,.13,.54,10),edge,0,0,0,0,0,Math.PI/2);
  }
  box(body,olive,.74,.12,5.75,x,1.18,0);
  for(let i=0;i<4;i++)box(body,dark,.68,.055,.95,x,1.26,-1.95+i*1.3);
  const p=new T.InstancedMesh(padGeo,steel,48);p.castShadow=true;p.receiveShadow=true;p.frustumCulled=false;body.add(p);pads.push({mesh:p,x,side});
 }
 const turret=new T.Group();turret.position.set(0,2.01,.05);body.add(turret);
 add(turret,new T.CylinderGeometry(1.05,1.18,.25,24),dark,0,-.02,0);
 add(turret,sloped(2.43,.72,2.55,.71,.76),olive,0,.43,-.12);
 box(turret,dark,1.5,.24,.65,0,.37,1.03);
 add(turret,new T.CylinderGeometry(.14,.20,3.35,16),olive,0,.43,2.35,Math.PI/2);
 add(turret,new T.CylinderGeometry(.235,.235,.56,16),dark,0,.43,1.18,Math.PI/2);
 add(turret,new T.CylinderGeometry(.18,.18,.28,16),steel,0,.43,4.0,Math.PI/2);
 add(turret,new T.CircleGeometry(.105,16),black,0,.43,4.145);
 for(const side of [-1,1]){
  box(body,edge,.35,.10,.29,side*1.02,1.98,2.02);
  box(body,glass,.26,.09,.24,side*1.02,2.02,2.02);
  box(body,black,.35,.12,.25,side*1.25,1.44,2.81);
  add(body,new T.SphereGeometry(.115,12,8),mat(0xf0d6a2,.05,.45),side*1.25,1.45,2.93);
  box(body,dark,.44,.22,.92,side*1.27,1.91,-1.75);
 }
 add(turret,new T.CylinderGeometry(.39,.43,.14,20),dark,-.5,.88,-.38);
 add(turret,new T.CylinderGeometry(.34,.34,.1,20),olive,-.5,.98,-.38);
 box(turret,edge,.31,.055,.09,-.5,1.05,-.38);
 add(turret,new T.CylinderGeometry(.028,.035,1.42,7),black,.76,1.42,-.8);
 for(let j=0;j<12;j++)box(body,black,.065,.045,.81,-.47+j*.086,2.012,-1.5);
 for(let i=0;i<4;i++)box(turret,dark,.12,.16,.65,.95,.34,-.88+i*.43);
 const half=2.25,r=.49,L=half*4+2*Math.PI*r;
 function tread(distance){let d=((distance%L)+L)%L;if(d<half*2)return {y:.52+r,z:-half+d,angle:0};d-=half*2;if(d<Math.PI*r){const a=d/r;return {y:.52+Math.cos(a)*r,z:half+Math.sin(a)*r,angle:a};}d-=Math.PI*r;if(d<half*2)return {y:.52-r,z:half-d,angle:Math.PI};d-=half*2;const a=d/r;return {y:.52-Math.cos(a)*r,z:-half-Math.sin(a)*r,angle:Math.PI+a};}
 function update(s,dt=1){
  const p=pose(s),blend=1-Math.exp(-Math.max(0,dt)*12);root.position.set(s.x,p.y+.02,s.z);root.rotation.y=s.yaw;
  body.rotation.x+=(p.pitch-body.rotation.x)*blend;body.rotation.z+=(p.roll-body.rotation.z)*blend;
  for(const wheel of wheels)wheel.rotation.x=(wheel.position.x<0?s.leftTravel:s.rightTravel)/.43;
  for(const {mesh,x,side} of pads){const travel=side<0?s.leftTravel:s.rightTravel;for(let i=0;i<mesh.count;i++){const p=tread(i/mesh.count*L-travel);dummy.position.set(x,p.y,p.z);dummy.rotation.set(p.angle,0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.instanceMatrix.needsUpdate=true;}
 }
 return {root,update};
}
