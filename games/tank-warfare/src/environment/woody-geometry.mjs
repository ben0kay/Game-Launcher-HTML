import * as T from 'three';
import {rng} from '../world-data.mjs?v=6';
import {foliageTexture,canvasTexture} from '../surface-textures.mjs?v=3';
function barkTexture(){const r=rng(102);return canvasTexture(128,256,(c,w,h)=>{c.fillStyle='#736554';c.fillRect(0,0,w,h);for(let i=0;i<210;i++){let x=r()*w,y=r()*h;c.strokeStyle=['#3b352c99','#a1947b77','#544737aa'][i%3];c.lineWidth=.5+r()*2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+r()*7,y+35,x-4,y+70,x+r()*3,y+100);c.stroke();}},{repeat:1});}
export function branch(list,a,b,r0,r1){const delta=b.clone().sub(a);const g=new T.CylinderGeometry(r1,r0,delta.length(),7,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);list.push(g);}
export function card(list,center,w,h,angle,tilt){const g=new T.PlaneGeometry(w,h);g.rotateX(tilt);g.rotateY(angle);g.translate(center.x,center.y,center.z);list.push(g);}

let bark=null;const leafMaps=new Map();
export function woodyMaterials(pine=false){
 if(!bark)bark=new T.MeshStandardMaterial({map:barkTexture(),color:0xd4cab5,roughness:.97});
 if(!leafMaps.has(pine))leafMaps.set(pine,new T.MeshStandardMaterial({map:foliageTexture(pine),alphaTest:.43,side:T.DoubleSide,roughness:.9,emissive:0x222318,emissiveIntensity:.06}));
 return {bark,foliage:leafMaps.get(pine)};
}
