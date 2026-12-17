import * as T from 'three';
import {pose} from './drive.mjs?v=6';
import {tankAsset,mountAsset} from './vehicle/model.mjs';
import {createAimState,resetAimState,updateAim,triggerShot} from './vehicle/aim-state.mjs';
// Vehicle view, no input ownership. Shared geometry/material assets support
// more vehicles without cloning their source buffers.
export function createTank(scene){
 const asset=tankAsset(),root=new T.Group(),body=new T.Group(),turret=new T.Group(),gun=new T.Group(),barrel=new T.Group(),muzzle=new T.Object3D();
 root.add(body);body.add(turret);turret.position.set(0,2.02,.06);turret.add(gun);gun.position.set(0,.45,1.0);gun.add(barrel);barrel.add(muzzle);muzzle.position.z=3.91;scene.add(root);
 mountAsset(body,asset.hull);mountAsset(turret,asset.turret);mountAsset(barrel,asset.barrel);
 const aim=createAimState(),tracks=[],dummy=new T.Object3D(),local=new T.Vector3(),origin=new T.Vector3(),direction=new T.Vector3(),back=new T.Vector3();
 const half=2.25,r=.49,L=half*4+2*Math.PI*r;
 function tread(distance){let d=((distance%L)+L)%L;if(d<half*2)return {y:.52+r,z:-half+d,angle:0};d-=half*2;if(d<Math.PI*r){const a=d/r;return {y:.52+Math.cos(a)*r,z:half+Math.sin(a)*r,angle:a};}d-=Math.PI*r;if(d<half*2)return {y:.52-r,z:half-d,angle:Math.PI};d-=half*2;const a=d/r;return {y:.52-Math.cos(a)*r,z:-half-Math.sin(a)*r,angle:Math.PI+a};}
 for(const side of [-1,1]){
  const x=side*1.53;
  const inst=(parts,count)=>parts.map(p=>{const mesh=new T.InstancedMesh(p.geometry,p.material,count);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;body.add(mesh);return mesh;});
  tracks.push({side,x,wheels:inst(asset.wheel,7),pads:inst(asset.pad,52),last:NaN});
 }
 function tracksUpdate(s){
  for(const t of tracks){const travel=t.side<0?s.leftTravel:s.rightTravel;if(travel===t.last)continue;t.last=travel;
   for(let i=0;i<7;i++){dummy.position.set(t.x,.52,-half+i*.75);dummy.rotation.set(travel/.43,0,0);dummy.scale.setScalar(i===0||i===6?.94:1);dummy.updateMatrix();for(const mesh of t.wheels)mesh.setMatrixAt(i,dummy.matrix);}
   for(let i=0;i<52;i++){const p=tread(i/52*L-travel);dummy.position.set(t.x,p.y,p.z);dummy.rotation.set(p.angle,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();for(const mesh of t.pads)mesh.setMatrixAt(i,dummy.matrix);}
   for(const mesh of [...t.wheels,...t.pads])mesh.instanceMatrix.needsUpdate=true;
  }
 }
 function update(s,dt=1){
  const p=pose(s),blend=1-Math.exp(-Math.max(0,dt)*12);root.position.set(s.x,p.y+.02,s.z);root.rotation.y=s.yaw;
  // Kick direction follows the turret at the instant of firing.
  body.rotation.x+=(p.pitch-Math.cos(aim.shotYaw)*aim.kick-body.rotation.x)*blend;
  body.rotation.z+=(p.roll+Math.sin(aim.shotYaw)*aim.kick-body.rotation.z)*blend;
  tracksUpdate(s);
 }
 function aimAt(point,dt){
  root.updateMatrixWorld(true);local.copy(point);body.worldToLocal(local);local.sub(turret.position);
  const yaw=Math.atan2(local.x,local.z);
  const horizontal=Math.max(.1,Math.hypot(local.x,local.z)-gun.position.z);
  const pitch=Math.atan2(local.y-gun.position.y,horizontal);
  updateAim(aim,yaw,pitch,dt);turret.rotation.y=aim.yaw;gun.rotation.x=-aim.pitch;barrel.position.z=-aim.recoil*.33;
 }
 function muzzlePose(){
  root.updateMatrixWorld(true);muzzle.getWorldPosition(origin);back.set(0,0,3);barrel.localToWorld(back);direction.copy(origin).sub(back).normalize();
  return {origin,direction};
 }
 function reset(){resetAimState(aim);turret.rotation.y=gun.rotation.x=barrel.position.z=body.rotation.x=body.rotation.z=0;for(const t of tracks)t.last=NaN;}
 return {root,update,aimAt,muzzlePose,fire:()=>triggerShot(aim),aim,reset};
}
