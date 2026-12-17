import * as T from 'three';
import {rng,height} from '../world-data.mjs';
import {foliageTexture,canvasTexture} from '../surface-textures.mjs?v=3';
import {batch,combine} from './geometry.mjs';
import {VEGETATION_STYLE} from './vegetation-config.mjs';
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
 const mats=[false,true].map(p=>new T.MeshStandardMaterial({map:foliageTexture(p),alphaTest:.43,side:T.DoubleSide,roughness:.9,emissive:0x222318,emissiveIntensity:.06}));
 for(let species=0;species<2;species++)for(let variant=0;variant<3;variant++){
  const trees=world.trees.filter((t,i)=>(t.kind==='pine'?1:0)===species&&i%3===variant);const shape=treeTemplate(!!species,79+species*41+variant*19);
  const entries=trees.map(t=>({x:t.x,y:height(t.x,t.z),z:t.z,yaw:t.yaw,sx:t.scale,sy:t.scale*VEGETATION_STYLE.treeHeight,sz:t.scale}));
  batch(scene,shape.wood,bark,entries);
  batch(scene,shape.foliage,mats[species],entries.map((e,i)=>({...e,color:VEGETATION_STYLE.treeTints[i%VEGETATION_STYLE.treeTints.length]})));
 }
}
