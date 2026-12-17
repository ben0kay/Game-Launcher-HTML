import * as T from 'three';
import {WORLD,height,rng} from '../world-data.mjs?v=6';
import {canvasTexture} from '../surface-textures.mjs?v=6';
import {traceGround} from './aim-state.mjs';
// A single bounded effect system shared by any future vehicles. No per-shot
// allocations of GPU geometry, textures, materials, or scene objects.
const LIMITS=Object.freeze({particles:168,tracers:12});
export function createShotEffects(scene){
 const random=rng(7021),particles=[],shots=[],up=new T.Vector3(0,1,0);
 const smoke=canvasTexture(128,128,(c,w,h)=>{
  for(let j=0;j<34;j++){const a=random()*6.28,r=Math.sqrt(random())*33,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,k=14+random()*23,g=c.createRadialGradient(x,y,0,x,y,k);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.55,'rgba(240,240,240,.12)');g.addColorStop(1,'rgba(220,220,220,0)');c.fillStyle=g;c.fillRect(x-k,y-k,k*2,k*2);}
 });
 const flash=canvasTexture(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.12,'#fff9df');g.addColorStop(.34,'#ffcb68d9');g.addColorStop(.67,'#f68d352d');g.addColorStop(1,'#f68d3500');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#fff1b9';c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?7:30+random()*24,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();
 });
 for(let i=0;i<LIMITS.particles;i++){
  const isFlash=i<16;
  const material=new T.SpriteMaterial({map:isFlash?flash:smoke,color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:isFlash?T.AdditiveBlending:T.NormalBlending,toneMapped:!isFlash});
  const sprite=new T.Sprite(material);sprite.visible=false;scene.add(sprite);
  particles.push({sprite,v:new T.Vector3(),age:0,life:0,start:0,growth:0,opacity:0,spin:0,active:false,isFlash});
 }
 // Exaggerated arcade visuals, not a change to firing rules or trajectory.
 const traceGeo=new T.CylinderGeometry(.12,.12,1,8),traceMat=new T.MeshBasicMaterial({color:new T.Color().setRGB(3.4,1.05,.15),toneMapped:false});
 const coreGeo=new T.CylinderGeometry(.047,.047,1,8),coreMat=new T.MeshBasicMaterial({color:new T.Color().setRGB(4.1,2.8,1.15),toneMapped:false});
 const headGeo=new T.SphereGeometry(.22,12,8),headMat=new T.MeshBasicMaterial({color:new T.Color().setRGB(4.3,2.8,1.1),toneMapped:false});
 const haloMat=new T.SpriteMaterial({map:flash,color:new T.Color().setRGB(2.8,1.35,.35),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.78});
 for(let i=0;i<LIMITS.tracers;i++){
  const mesh=new T.Mesh(traceGeo,traceMat),core=new T.Mesh(coreGeo,coreMat),head=new T.Mesh(headGeo,headMat),halo=new T.Sprite(haloMat);
  const group=new T.Group();group.add(mesh,core,head,halo);group.visible=false;scene.add(group);
  shots.push({group,mesh,core,head,halo,start:new T.Vector3(),end:new T.Vector3(),dir:new T.Vector3(),age:0,duration:0,active:false,hit:false,length:0,trail:0});
 }
 function spawn(kind,x,y,z,vx,vy,vz,size,life,opacity){
  const isFlash=kind==='flash',p=particles.find(a=>!a.active&&a.isFlash===isFlash);if(!p)return;
  const m=p.sprite.material;
  m.color.set(kind==='dust'?'#ad9a7a':kind==='trail'?'#96958b':kind==='smoke'?'#b8b7ac':'#fff1c9');if(isFlash)m.color.multiplyScalar(2.8);
  m.opacity=opacity;m.rotation=random()*6.28;
  p.sprite.position.set(x,y,z);p.sprite.scale.set(size,size,1);p.sprite.visible=true;p.v.set(vx,vy,vz);p.age=0;p.life=life;p.start=size;p.growth=isFlash?.85:kind==='trail'?1.1:1.9;p.opacity=opacity;p.spin=(random()-.5)*.8;p.active=true;
 }
 function fire(vehicle,state,spread=0){
  const {origin,direction:barrelDirection}=vehicle.muzzlePose(),direction=barrelDirection.clone();
  if(spread>0){const side=new T.Vector3().crossVectors(up,direction).normalize(),vertical=new T.Vector3().crossVectors(direction,side).normalize(),r=Math.sqrt(random())*spread,a=random()*Math.PI*2;direction.addScaledVector(side,r*Math.cos(a)).addScaledVector(vertical,r*Math.sin(a)).normalize();}
  const hit=traceGround(origin,direction,height,WORLD.limit);
  spawn('flash',origin.x,origin.y,origin.z,0,0,0,2.5,.15,.95);
  for(let i=0;i<10;i++){const speed=.9+random()*2.5;spawn('smoke',origin.x+direction.x*.18,origin.y+direction.y*.18,origin.z+direction.z*.18,direction.x*speed+(random()-.5)*.6,.4+random()*.5+direction.y*speed,direction.z*speed+(random()-.5)*.6,.62+random()*.6,1.0+random()*.65,.70);}
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const localX=side*(1.5+random()*.38),localZ=(random()-.5)*4.7;
   const x=state.x+Math.cos(state.yaw)*localX+Math.sin(state.yaw)*localZ,z=state.z-Math.sin(state.yaw)*localX+Math.cos(state.yaw)*localZ;
   spawn('dust',x,height(x,z)+.17,z,Math.cos(state.yaw)*side*(.8+random()),.3+random()*.6,-Math.sin(state.yaw)*side*(.8+random()),.5+random()*.5,.65+random()*.6,.55);
  }
  const s=shots.find(a=>!a.active);if(s){s.start.copy(origin);s.end.set(hit.x,hit.y,hit.z);s.dir.copy(direction);s.length=hit.distance;s.duration=Math.max(.12,Math.min(.65,hit.distance/900));s.age=0;s.trail=0;s.hit=hit.hit;s.active=true;s.group.visible=true;s.mesh.quaternion.setFromUnitVectors(up,s.dir);s.core.quaternion.copy(s.mesh.quaternion);s.head.position.copy(origin);s.halo.position.copy(origin);s.halo.scale.set(1.65,1.65,1);}
 }
 function impact(s){
  const {x,y,z}=s.end;
  spawn('flash',x,y+.45,z,0,.3,0,4.8,.21,.95);
  spawn('flash',x,y+.85,z,0,.6,0,2.8,.13,.9);
  for(let i=0;i<14;i++){
   const a=random()*6.28,r=.3+random()*1.4,speed=1.3+random()*3.4;
   spawn('dust',x+Math.cos(a)*r,y+.23+random()*.5,z+Math.sin(a)*r,Math.cos(a)*speed,.7+random()*2.2,Math.sin(a)*speed,1.0+random()*1.3,1.15+random()*1.1,.68);
  }
  for(let i=0;i<9;i++){
   const a=random()*6.28,r=random()*.8;
   spawn('smoke',x+Math.cos(a)*r,y+.65+random()*.9,z+Math.sin(a)*r,Math.cos(a)*1.3,1.0+random()*1.7,Math.sin(a)*1.3,1.2+random()*.95,1.35+random()*1.3,.65);
  }
 }
 function update(dt){
  for(const p of particles){if(!p.active)continue;p.age+=dt;const t=p.age/p.life;if(t>=1){p.active=false;p.sprite.visible=false;continue;}p.sprite.position.addScaledVector(p.v,dt);p.v.multiplyScalar(Math.exp(-dt*1.25));p.sprite.scale.set(p.start*(1+p.growth*t),p.start*(1+p.growth*t),1);p.sprite.material.opacity=p.opacity*(1-t)*(1-t);p.sprite.material.rotation+=p.spin*dt;}
  for(const s of shots){
   if(!s.active)continue;s.age+=dt;const t=Math.min(1,s.age/s.duration),lead=s.length*t;
   // Emit a bounded number of soft smoke puffs along the visible path,
   // independent of display frame rate; no new render resources.
   let emitted=0;const spacing=Math.max(2.8,s.length/30);
   while(s.trail+spacing<=lead&&emitted++<5){s.trail+=spacing;const d=s.trail;
    spawn('trail',s.start.x+s.dir.x*d,s.start.y+s.dir.y*d,s.start.z+s.dir.z*d,(random()-.5)*.35,.13+random()*.18,(random()-.5)*.35,.75+random()*.55,.65+random()*.45,.48);
   }
   if(t>=1){s.active=false;s.group.visible=false;if(s.hit)impact(s);continue;}
   const tail=Math.max(0,lead-13),length=Math.max(.03,lead-tail);
   s.mesh.position.copy(s.start).addScaledVector(s.dir,(lead+tail)*.5);s.mesh.scale.set(1,length,1);
   const inner=Math.min(5,length);s.core.position.copy(s.start).addScaledVector(s.dir,lead-inner*.5);s.core.scale.set(1,inner,1);
   s.head.position.copy(s.start).addScaledVector(s.dir,lead);s.halo.position.copy(s.head.position);
  }
 }
 function reset(){for(const p of particles){p.active=false;p.sprite.visible=false;}for(const s of shots){s.active=false;s.group.visible=false;}}
 return {fire,update,reset,stats:()=>({particles:particles.filter(p=>p.active).length,tracers:shots.filter(s=>s.active).length})};
}
