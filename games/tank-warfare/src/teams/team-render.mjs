import * as T from 'three';
import {height} from '../world-data.mjs?v=9';
import {angleDelta} from '../drive.mjs?v=9';
import {combine} from '../environment/geometry.mjs';
import {TEAM_ZONES} from '../environment/building-data.mjs';
// One low-cost articulated vehicle template across all AI tanks. Batches
// have fixed capacity, shared materials, and no per-tank scene hierarchy.
export function createTeamRender(scene,teams){
 const capacity=teams.roster.length-1,parts=[],dummy=new T.Object3D(),tint=new T.Color();
 const material=(color)=>new T.MeshStandardMaterial({color,roughness:.9,metalness:.19});
 function geometry(boxes){return combine(boxes.map(([w,h,l,x,y,z])=>{const g=new T.BoxGeometry(w,h,l);g.translate(x,y,z);return g;}));}
 function part(g,m,teamColor=false){const mesh=new T.InstancedMesh(g,m,capacity);mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);const p={mesh,teamColor};parts.push(p);return p;}
 const hull=part(geometry([[2.8,.75,5.5,0,.98,0],[2.35,.45,4.5,0,1.58,-.12]]),material(0x7b805c));
 const tracks=part(geometry([[.67,.83,5.35,-1.53,.49,0],[.67,.83,5.35,1.53,.49,0]]),material(0x41453c));
 const tower=part(geometry([[2.05,.8,2.28,0,2.23,-.08],[1.5,.25,1.6,0,2.75,-.2]]),material(0x858869));
 const gunGeo=new T.CylinderGeometry(.12,.19,3.6,8);gunGeo.rotateX(Math.PI/2);gunGeo.translate(0,2.32,2.56);
 const gun=part(gunGeo,material(0x656b56));
 const stripe=part(geometry([[1.7,.06,.32,0,2.91,-.25]]),material(0xffffff),true);
 const markers=TEAM_ZONES.map(z=>{const g=new T.RingGeometry(40,40.6,72);g.rotateX(-Math.PI/2);const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const x=z.x+pos.getX(i),zz=z.z+pos.getZ(i);pos.setY(i,height(x,zz)+.17);}g.translate(z.x,0,z.z);g.computeBoundingSphere();const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:z.color,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}));scene.add(mesh);return mesh;});
 let initialized=false;
 function update(alpha){
  let n=0;for(const a of teams.agents){const x=a.prevX+(a.x-a.prevX)*alpha,z=a.prevZ+(a.z-a.prevZ)*alpha,yaw=a.prevYaw+angleDelta(a.yaw,a.prevYaw)*alpha;
   const p=a.prevPose,q=a.pose;
   dummy.position.set(x,p.y+(q.y-p.y)*alpha+.02,z);dummy.rotation.set(p.pitch+(q.pitch-p.pitch)*alpha,yaw,p.roll+(q.roll-p.roll)*alpha,'YXZ');dummy.updateMatrix();
   for(const p of parts){p.mesh.setMatrixAt(n,dummy.matrix);if(p.teamColor&&!initialized)p.mesh.setColorAt(n,tint.set(a.team==='blue'?'#78aaf0':'#e47e70'));}
   n++;
  }
  for(const p of parts){p.mesh.count=n;p.mesh.instanceMatrix.needsUpdate=true;if(!initialized&&p.mesh.instanceColor)p.mesh.instanceColor.needsUpdate=true;}initialized=true;
 }
 return {update};
}
