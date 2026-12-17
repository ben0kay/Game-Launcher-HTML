import * as T from 'three';
import {height} from '../world-data.mjs?v=9';
import {angleDelta} from '../drive.mjs?v=9';
import {TEAM_ZONES} from '../environment/building-data.mjs';
import {TEAM_LOD,selectTeamLOD} from './team-lod.mjs';
import {createTeamTemplates} from './team-model.mjs';
// Fixed-capacity batches. Compact visible instances only; preserve nearby
// off-screen shadow casters. No per-agent scene objects or render resources.
export function createTeamRender(scene,teams){
 const capacity=teams.roster.length-1,dummy=new T.Object3D(),tint=new T.Color(),frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),TEAM_LOD.boundsRadius),lods=new Map();
 const templates=createTeamTemplates(),groups={};
 for(const [lod,parts] of Object.entries(templates)){
  groups[lod]={count:0,lastCount:0,dirty:false,colorDirty:false,slots:Array.from({length:capacity},()=>({id:null,x:NaN,y:NaN,z:NaN,yaw:NaN,pitch:NaN,roll:NaN,team:null})),parts:parts.map(p=>{
   const mesh=new T.InstancedMesh(p.g,p.m,capacity);mesh.count=0;mesh.visible=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
   if(p.team){mesh.setColorAt(0,tint.set('#ffffff'));mesh.instanceColor.setUsage(T.DynamicDrawUsage);}
   scene.add(mesh);return {mesh,team:p.team};
  })};
 }
 const markers=TEAM_ZONES.map(z=>{const g=new T.RingGeometry(40,40.6,72);g.rotateX(-Math.PI/2);const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const x=z.x+pos.getX(i),zz=z.z+pos.getZ(i);pos.setY(i,height(x,zz)+.17);}g.translate(z.x,0,z.z);g.computeBoundingSphere();const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:z.color,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}));scene.add(mesh);return mesh;});

 let stats={near:0,far:0,culled:0,uploads:0};
 function update(alpha,camera,player){
  camera.updateMatrixWorld(true);matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix,camera.coordinateSystem);
  for(const g of Object.values(groups)){g.count=0;g.dirty=false;g.colorDirty=false;}
  let culled=0,uploads=0;
  for(const a of teams.agents){
   const x=a.prevX+(a.x-a.prevX)*alpha,z=a.prevZ+(a.z-a.prevZ)*alpha,yaw=a.prevYaw+angleDelta(a.yaw,a.prevYaw)*alpha,p=a.prevPose,q=a.pose;
   const y=p.y+(q.y-p.y)*alpha+.02,pitch=p.pitch+(q.pitch-p.pitch)*alpha,roll=p.roll+(q.roll-p.roll)*alpha;
   sphere.center.set(x,y+1.5,z);
   const shadowNear=(x-player.x)**2+(z-player.z)**2<=TEAM_LOD.shadowRadius**2;
   if(!shadowNear&&!frustum.intersectsSphere(sphere)){culled++;continue;}
   const lod=selectTeamLOD(Math.hypot(x-camera.position.x,z-camera.position.z),lods.get(a.id));lods.set(a.id,lod);
   const g=groups[lod],n=g.count++,slot=g.slots[n];
   if(slot.id!==a.id||slot.x!==x||slot.y!==y||slot.z!==z||slot.yaw!==yaw||slot.pitch!==pitch||slot.roll!==roll){
    dummy.position.set(x,y,z);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
    for(const p of g.parts)p.mesh.setMatrixAt(n,dummy.matrix);
    Object.assign(slot,{id:a.id,x,y,z,yaw,pitch,roll});g.dirty=true;
   }
   if(slot.team!==a.team){for(const p of g.parts)if(p.team)p.mesh.setColorAt(n,tint.set(a.team==='blue'?'#78aaf0':'#e47e70'));slot.team=a.team;g.colorDirty=true;}
  }
  for(const g of Object.values(groups)){for(const p of g.parts){p.mesh.count=g.count;p.mesh.visible=g.count>0;if(g.dirty){p.mesh.instanceMatrix.needsUpdate=true;uploads++;}if(g.colorDirty&&p.team)p.mesh.instanceColor.needsUpdate=true;}g.lastCount=g.count;}
  stats={near:groups.near.count,far:groups.far.count,culled,uploads};
 }
 return {update,stats:()=>stats};
}
