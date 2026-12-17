import * as T from 'three';
import {WORLD,height,rng} from '../world-data.mjs?v=6';
import {canvasTexture} from '../surface-textures.mjs?v=6';
import {traceGround} from './aim-state.mjs';
// A single bounded effect system shared by any future vehicles. No per-shot
// allocations of GPU geometry, textures, materials, or scene objects.
const LIMITS=Object.freeze({particles:100,tracers:12});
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
  const isFlash=i<8;
  const material=new T.SpriteMaterial({map:isFlash?flash:smoke,color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:isFlash?T.AdditiveBlending:T.NormalBlending,toneMapped:!isFlash});
  const sprite=new T.Sprite(material);sprite.visible=false;scene.add(sprite);
  particles.push({sprite,v:new T.Vector3(),age:0,life:0,start:0,growth:0,opacity:0,spin:0,active:false,isFlash});
 }
 const traceGeo=new T.CylinderGeometry(.024,.024,1,6),traceMat=new T.MeshBasicMaterial({color:new T.Color().setRGB(3.4,2.2,.85),toneMapped:false});
 for(let i=0;i<LIMITS.tracers;i++){const mesh=new T.Mesh(traceGeo,traceMat);mesh.visible=false;scene.add(mesh);shots.push({mesh,start:new T.Vector3(),end:new T.Vector3(),dir:new T.Vector3(),age:0,duration:0,active:false,hit:false,length:0});}
 function spawn(kind,x,y,z,vx,vy,vz,size,life,opacity){
  const isFlash=kind==='flash',p=particles.find(a=>!a.active&&a.isFlash===isFlash);if(!p)return;
  const m=p.sprite.material;
  m.color.set(kind==='dust'?'#ad9a7a':kind==='smoke'?'#b8b7ac':'#fff1c9');if(isFlash)m.color.multiplyScalar(2.8);
  m.opacity=opacity;m.rotation=random()*6.28;
  p.sprite.position.set(x,y,z);p.sprite.scale.set(size,size,1);p.sprite.visible=true;p.v.set(vx,vy,vz);p.age=0;p.life=life;p.start=size;p.growth=isFlash?.8:1.65;p.opacity=opacity;p.spin=(random()-.5)*.8;p.active=true;
 }
 function fire(vehicle,state){
  const {origin,direction}=vehicle.muzzlePose(),hit=traceGround(origin,direction,height,WORLD.limit);
  spawn('flash',origin.x,origin.y,origin.z,0,0,0,1.35,.10,.95);
  for(let i=0;i<7;i++){const speed=.9+random()*2.5;spawn('smoke',origin.x+direction.x*.18,origin.y+direction.y*.18,origin.z+direction.z*.18,direction.x*speed+(random()-.5)*.6,.4+random()*.5+direction.y*speed,direction.z*speed+(random()-.5)*.6,.38+random()*.45,.7+random()*.7,.62);}
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const localX=side*(1.5+random()*.38),localZ=(random()-.5)*4.7;
   const x=state.x+Math.cos(state.yaw)*localX+Math.sin(state.yaw)*localZ,z=state.z-Math.sin(state.yaw)*localX+Math.cos(state.yaw)*localZ;
   spawn('dust',x,height(x,z)+.17,z,Math.cos(state.yaw)*side*(.8+random()),.3+random()*.6,-Math.sin(state.yaw)*side*(.8+random()),.5+random()*.5,.65+random()*.6,.55);
  }
  const s=shots.find(a=>!a.active);if(s){s.start.copy(origin);s.end.set(hit.x,hit.y,hit.z);s.dir.copy(direction);s.length=hit.distance;s.duration=Math.max(.07,Math.min(.65,hit.distance/900));s.age=0;s.hit=hit.hit;s.active=true;s.mesh.visible=true;s.mesh.quaternion.setFromUnitVectors(up,s.dir);}
 }
 function update(dt){
  for(const p of particles){if(!p.active)continue;p.age+=dt;const t=p.age/p.life;if(t>=1){p.active=false;p.sprite.visible=false;continue;}p.sprite.position.addScaledVector(p.v,dt);p.v.multiplyScalar(Math.exp(-dt*1.25));p.sprite.scale.set(p.start*(1+p.growth*t),p.start*(1+p.growth*t),1);p.sprite.material.opacity=p.opacity*(1-t)*(1-t);p.sprite.material.rotation+=p.spin*dt;}
  for(const s of shots){if(!s.active)continue;s.age+=dt;const t=s.age/s.duration;if(t>=1){s.active=false;s.mesh.visible=false;if(s.hit){for(let i=0;i<5;i++)spawn('dust',s.end.x,s.end.y+.16,s.end.z,(random()-.5)*2,.5+random(),(random()-.5)*2,.4+random()*.5,.6+random()*.5,.62);}continue;}
   const lead=s.length*t,tail=Math.max(0,lead-7),length=Math.max(.03,lead-tail);s.mesh.position.copy(s.start).addScaledVector(s.dir,(lead+tail)*.5);s.mesh.scale.set(1,length,1);
  }
 }
 function reset(){for(const p of particles){p.active=false;p.sprite.visible=false;}for(const s of shots){s.active=false;s.mesh.visible=false;}}
 return {fire,update,reset,stats:()=>({particles:particles.filter(p=>p.active).length,tracers:shots.filter(s=>s.active).length})};
}
