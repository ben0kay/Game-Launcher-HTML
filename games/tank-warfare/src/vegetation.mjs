import * as T from 'three';
import {rng,height,roadDistance,clamp} from './world-data.mjs';
import {foliageTexture,grassTexture,canvasTexture} from './surface-textures.mjs';
export function batch(scene,geometry,material,entries,{shadow=true}={}){
 if(!entries.length)return null;const mesh=new T.InstancedMesh(geometry,material,entries.length),o=new T.Object3D();
 for(let i=0;i<entries.length;i++){const e=entries[i];o.position.set(e.x,e.y,e.z);o.rotation.set(e.rx||0,e.yaw||0,e.rz||0);o.scale.set(e.sx??1,e.sy??1,e.sz??1);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(e.color)mesh.setColorAt(i,new T.Color(e.color));}
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
function combine(geometries){
 const p=[],n=[],uv=[];
 for(const source of geometries){const g=source.index?source.toNonIndexed():source;for(const [name,dest] of [['position',p],['normal',n],['uv',uv]]){const a=g.getAttribute(name);for(let i=0;i<a.array.length;i++)dest.push(a.array[i]);}if(g!==source)g.dispose();source.dispose();}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return g;
}
function barkTexture(){const r=rng(102);return canvasTexture(128,256,(c,w,h)=>{c.fillStyle='#736554';c.fillRect(0,0,w,h);for(let i=0;i<210;i++){let x=r()*w,y=r()*h;c.strokeStyle=['#3b352c99','#a1947b77','#544737aa'][i%3];c.lineWidth=.5+r()*2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+r()*7,y+35,x-4,y+70,x+r()*3,y+100);c.stroke();}},{repeat:1});}
function branch(list,a,b,r0,r1){const delta=b.clone().sub(a);const g=new T.CylinderGeometry(r1,r0,delta.length(),7,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);list.push(g);}
function card(list,center,w,h,angle,tilt){const g=new T.PlaneGeometry(w,h);g.rotateX(tilt);g.rotateY(angle);g.translate(center.x,center.y,center.z);list.push(g);}
function treeTemplate(pine,seed){
 const r=rng(seed),wood=[],foliage=[],v=(x,y,z)=>new T.Vector3(x,y,z);
 const trunkH=pine?9.7:7.1,lean=(r()-.5)*.65;
 const p0=v(0,-.06,0),p1=v(lean*.4,2.4,.1),p2=v(lean,4.8,-.1),p3=v(lean*.8,trunkH,0);
 branch(wood,p0,p1,.32,.21);branch(wood,p1,p2,.21,.13);branch(wood,p2,p3,.13,.035);
 const count=pine?15:11;
 for(let j=0;j<count;j++){
  const a=j*2.399+r()*.65,dy=pine?2.0+j*.47:2.6+j*.32;
  const length=pine?2.8*(1-j/count*.86):1.2+r()*1.9;
  const b=v(Math.cos(a)*length+lean,dy+(pine?.15:.95+r()*.8),Math.sin(a)*length);
  const mid=v(b.x*.48,dy+.2,b.z*.48),origin=v(lean*.65,dy,0);
  branch(wood,origin,mid,pine?.085:.13,pine?.035:.075);branch(wood,mid,b,pine?.035:.075,.018);
  for(let k=0;k<(pine?3:4);k++){
   const aa=a+(k-1.5)*.65,t=.46+k*.16;
   const tip=v(b.x*t+Math.cos(aa)*.38, b.y+(pine?.12:.35)+r()*.6,b.z*t+Math.sin(aa)*.38);
   branch(wood,mid,tip,.026,.008);
   const size=pine?1.7+length*.22:2.05+r()*.75;
   for(let m=0;m<3;m++){const center=tip.clone().add(v(Math.cos(aa+m*2)*.32,(m-1)*.32,Math.sin(aa+m*2)*.32));card(foliage,center,size,size*(pine?.95:1.14),aa+m*1.97,(m-1)*.68);}
  }
 }
 for(let k=0;k<8;k++)card(foliage,v(lean+Math.cos(k*2.4)*.55,trunkH-.5+r()*.65,Math.sin(k*2.4)*.55),pine?1.25:2.6,pine?2:2.7,k*2.4,(k%3-1)*.55);
 return {wood:combine(wood),foliage:combine(foliage)};
}
export function createTrees(scene,world){
 const bark=new T.MeshStandardMaterial({map:barkTexture(),color:0xd4cab5,roughness:.97});
 const mats=[false,true].map(p=>new T.MeshStandardMaterial({map:foliageTexture(p),alphaTest:.43,side:T.DoubleSide,roughness:.9,emissive:0x15220a,emissiveIntensity:.17}));
 for(let species=0;species<2;species++)for(let variant=0;variant<3;variant++){
  const trees=world.trees.filter((t,i)=>(t.kind==='pine'?1:0)===species&&i%3===variant);const shape=treeTemplate(!!species,79+species*41+variant*19);
  const entries=trees.map(t=>({x:t.x,y:height(t.x,t.z),z:t.z,yaw:t.yaw,sx:t.scale,sy:t.scale,sz:t.scale}));
  batch(scene,shape.wood,bark,entries);
  batch(scene,shape.foliage,mats[species],entries.map((e,i)=>({...e,color:['#d5ddbe','#edf0d5','#c4d4b4','#d9d6b2'][i%4]})));
 }
}
function grassGeometry(){
 const parts=[];for(let i=0;i<3;i++){const g=new T.PlaneGeometry(.9,.7);g.translate(0,.31,0);g.rotateY(i*Math.PI/3);parts.push(g);}return combine(parts);
}
// Fixed-capacity patch pool. Rebuild only cells entering the active range, not
// the world every frame. Near grass is dense; outer cells use fewer tufts.
export function createGrass(scene){
 const cell=12,capacity=650,pool=[],active=new Map(),geometry=grassGeometry();
 const material=new T.MeshStandardMaterial({map:grassTexture(),alphaTest:.42,side:T.DoubleSide,roughness:1,emissive:0x19220e,emissiveIntensity:.12});
 const dummy=new T.Object3D(),color=new T.Color();let mode='high',last='';
 const profiles={low:{radius:1,density:260},medium:{radius:2,density:420},high:{radius:3,density:650}};
 for(let i=0;i<49;i++){const mesh=new T.InstancedMesh(geometry,material,capacity);mesh.count=0;mesh.visible=false;mesh.castShadow=false;mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);pool.push({mesh,key:null,lod:null});}
 function fill(slot,cx,cz,count){const random=rng((Math.imul(cx,73856093)^Math.imul(cz,19349663)^241)&0xffffffff),mesh=slot.mesh;let n=0;
  for(let i=0;i<count;i++){const x=(cx+random())*cell,z=(cz+random())*cell;if(Math.abs(x)>318||Math.abs(z)>318)continue;const d=roadDistance(x,z);if(d<3.4||(d<5.2&&random()<.8))continue;
   const scale=.34+random()*.55,patch=.75+.25*Math.sin(x*.5+z*.32);
   if(random()>patch)continue;dummy.position.set(x,height(x,z)-.035,z);dummy.rotation.set((random()-.5)*.14,random()*6.283,(random()-.5)*.16);dummy.scale.set(scale*(.8+random()*.5),scale*(.65+random()*.55),scale);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);
   color.set(['#d9e0c4','#b1c39b','#e3dcb6','#a9be8f','#c5d3ae'][Math.floor(random()*5)]);mesh.setColorAt(n,color);n++;
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.visible=n>0;
 }
 function update(x,z){const cx=Math.floor(x/cell),cz=Math.floor(z/cell),key=cx+','+cz+','+mode;if(last===key)return;last=key;
  const {radius,density}=profiles[mode],wanted=new Map();
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){const dist=Math.max(Math.abs(i),Math.abs(j));const count=dist<=1?density:Math.round(density*(dist===2?.48:.21));wanted.set((cx+i)+','+(cz+j),{cx:cx+i,cz:cz+j,count});}
  for(const [k,slot] of active)if(!wanted.has(k)){slot.key=null;slot.mesh.visible=false;active.delete(k);}
  for(const [k,e] of wanted){let slot=active.get(k);if(!slot){slot=pool.find(s=>s.key===null);if(!slot)continue;slot.key=k;slot.lod=null;active.set(k,slot);}if(slot.lod!==e.count){fill(slot,e.cx,e.cz,e.count);slot.lod=e.count;}}
 }
 return {update,setQuality(q){mode=profiles[q]?q:'medium';last='';}};
}
