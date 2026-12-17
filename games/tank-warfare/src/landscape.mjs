import * as T from 'three';
import {WORLD,height,rng,roadDistance,clamp} from './world-data.mjs';
function noiseTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d'),image=ctx.createImageData(256,256),random=rng(923);
 for(let i=0;i<image.data.length;i+=4){const v=177+Math.floor(random()*79);image.data[i]=v;image.data[i+1]=v;image.data[i+2]=v;image.data[i+3]=255;}
 ctx.putImageData(image,0,0);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(95,95);t.anisotropy=4;return t;
}
function ground(scene){
 const g=new T.PlaneGeometry(WORLD.size,WORLD.size,256,256);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,colors=new Float32Array(p.count*3),grass=new T.Color('#64784a'),dark=new T.Color('#394c2d'),dirt=new T.Color('#a28b64'),dry=new T.Color('#8f9458'),c=new T.Color();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z));
  const v=.5+.25*Math.sin(x*.12+z*.07)+.25*Math.cos(z*.16-x*.09);
  c.copy(dark).lerp(grass,clamp(v,0,1)).lerp(dry,clamp(.25+.2*Math.sin(x*.04-z*.05),0,1));
  const d=roadDistance(x,z);const blend=1-clamp((d-3.1)/3.1,0,1);
  c.lerp(dirt,blend);if(d<3.5)c.multiplyScalar(1-.17*Math.exp(-((d-1.35)**2)/.2));c.toArray(colors,i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:noiseTexture(),roughness:.96}));mesh.receiveShadow=true;scene.add(mesh);
}
function sky(scene){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const ctx=canvas.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#4278a4');grad.addColorStop(.34,'#90b5cd');grad.addColorStop(.5,'#e2d8b9');grad.addColorStop(.62,'#a9ae94');grad.addColorStop(1,'#87937d');ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512);
 const random=rng(509);for(let j=0;j<19;j++){const x=random()*1024,y=65+random()*135,w=30+random()*95;for(let k=0;k<14;k++){const px=x+(random()-.5)*w*2,py=y+(random()-.5)*25,r=8+random()*26;for(const shift of [-1024,0,1024]){const g=ctx.createRadialGradient(px+shift,py,0,px+shift,py,r);g.addColorStop(0,'rgba(250,244,227,.28)');g.addColorStop(1,'rgba(240,237,228,0)');ctx.fillStyle=g;ctx.fillRect(px+shift-r,py-r,r*2,r*2);}}}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const dome=new T.Mesh(new T.SphereGeometry(850,40,24),new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;scene.add(dome);
 const sun=new T.Mesh(new T.SphereGeometry(14,20,12),new T.MeshBasicMaterial({color:0xffe8ba,fog:false,toneMapped:false}));sun.position.set(-470,260,360);scene.add(sun);
}
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.93});
function batch(scene,geometry,mat,entries,shadow=true){
 if(!entries.length)return null;
 const mesh=new T.InstancedMesh(geometry,mat,entries.length),o=new T.Object3D();
 for(let i=0;i<entries.length;i++){const e=entries[i];o.position.set(e.x,e.y,e.z);o.rotation.set(e.rx||0,e.yaw||0,e.rz||0);o.scale.set(e.sx,e.sy,e.sz);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(e.color)mesh.setColorAt(i,new T.Color(e.color));}
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
export function createLandscape(scene,world){
 ground(scene);sky(scene);const random=rng(777),trunks=[],leaf=[],pine=[],stones=[],grass=[];
 const leafColors=['#526b39','#6a8443','#7d9250','#3d6036','#889451'],pineColors=['#405c38','#4c683f','#566f44'];
 for(const t of world.trees){const y=height(t.x,t.z),s=t.scale;
  trunks.push({...t,y:y+1.85*s,sx:.31*s,sy:3.7*s,sz:.31*s});
  if(t.kind==='pine'){for(let j=0;j<4;j++)pine.push({...t,y:y+(3.0+j*1.3)*s,sx:(2.5-j*.42)*s,sy:(3.2-j*.38)*s,sz:(2.5-j*.42)*s,color:pineColors[j%3]});}
  else for(let j=0;j<6;j++){const a=j*2.4+t.yaw,r=j===0?0:1.55*s;leaf.push({x:t.x+Math.cos(a)*r,z:t.z+Math.sin(a)*r,y:y+(4.3+random()*1.6)*s,yaw:a,sx:(1.75+random()*.9)*s,sy:(1.4+random()*.8)*s,sz:(1.7+random()*.8)*s,color:leafColors[Math.floor(random()*leafColors.length)]});}
 }
 for(const r of world.rocks){stones.push({...r,y:height(r.x,r.z)+r.scale*.25,sx:r.scale,sy:r.scale*(.45+random()*.4),sz:r.scale*(.75+random()*.4),rx:random()*.7,color:['#77766c','#8a897d','#5f655e'][Math.floor(random()*3)]});}
 batch(scene,new T.CylinderGeometry(.68,1,1,7),material(0x63523a),trunks);
 batch(scene,new T.IcosahedronGeometry(1,2),material(0xffffff),leaf);
 batch(scene,new T.ConeGeometry(1,1,9),material(0xffffff),pine);
 batch(scene,new T.IcosahedronGeometry(1,1),material(0xffffff),stones);
 // Crossed grass strips in one static GPU batch, not one object per blade.
 const blade=new T.BufferGeometry(),verts=[];for(let j=0;j<5;j++){const a=j*2.4,dx=Math.cos(a)*.16,dz=Math.sin(a)*.16;verts.push(-dx,0,-dz,dx,0,dz,dx*.65,1-j*.1,dz*.65);}
 blade.setAttribute('position',new T.Float32BufferAttribute(verts,3));blade.computeVertexNormals();
 for(let i=0;i<18000&&grass.length<12500;i++){const x=(random()-.5)*620,z=(random()-.5)*620;if(roadDistance(x,z)<5.7||random()<.16)continue;const s=.45+random()*.65;grass.push({x,z,y:height(x,z)-.025,yaw:random()*6.28,sx:s,sy:s,sz:s,color:['#607841','#829451','#9a9d58'][Math.floor(random()*3)]});}
 const grassMesh=batch(scene,blade,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:1}),grass,false);
 // Static distant mountain silhouettes beyond the drivable boundary.
 const mountains=[];for(let i=0;i<34;i++){const a=i/34*Math.PI*2,r=455+random()*65;mountains.push({x:Math.sin(a)*r,z:Math.cos(a)*r,y:10,yaw:a,sx:60+random()*55,sy:40+random()*95,sz:65+random()*55,color:['#778474','#6c7a70','#8a9482'][i%3]});}
 batch(scene,new T.IcosahedronGeometry(1,1),material(0xffffff),mountains,false);
 const apron=new T.Mesh(new T.PlaneGeometry(1500,1500),material(0x677753));apron.rotation.x=-Math.PI/2;apron.position.y=-9;scene.add(apron);
 return {setQuality(q){if(grassMesh)grassMesh.visible=q!=='low';}};
}
