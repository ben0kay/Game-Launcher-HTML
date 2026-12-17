import * as T from 'three';
import {rng,height} from '../world-data.mjs?v=6';
import {batch,combine} from './geometry.mjs';
import {branch,card,woodyMaterials} from './woody-geometry.mjs?v=6';
// Shared branch and leaf assets; three low, broad shrub silhouettes.
function template(seed){
 const random=rng(seed),wood=[],leaves=[],v=(x,y,z)=>new T.Vector3(x,y,z);
 for(let j=0;j<9;j++){
  const a=j*2.399+random()*.6,r=.48+random()*.8,h=.65+random()*.75;
  const root=v(Math.cos(a)*.09,0,Math.sin(a)*.09),mid=v(Math.cos(a)*r*.43,h*.5,Math.sin(a)*r*.43),tip=v(Math.cos(a)*r,h,Math.sin(a)*r);
  branch(wood,root,mid,.045,.026);branch(wood,mid,tip,.026,.009);
  for(let k=0;k<3;k++){const angle=a+k*2.05,center=tip.clone().multiplyScalar(.76+random()*.22);center.y+=.2+random()*.26;
   card(leaves,center,1.15+random()*.55,1.15+random()*.45,angle,(k-1)*.65);}
 }
 for(let k=0;k<6;k++)card(leaves,v(Math.cos(k*2.4)*.42,1.32+random()*.38,Math.sin(k*2.4)*.42),1.3,1.4,k*2.4,(k%3-1)*.55);
 return {wood:combine(wood),foliage:combine(leaves)};
}
export function createShrubs(scene,world){
 const mats=woodyMaterials(),tints=['#b8bb97','#c8c0a0','#aeb499','#c1bd9e'];
 for(let i=0;i<3;i++){
  const shrubs=world.shrubs.filter((_,j)=>j%3===i),shape=template(837+i*47);
  const entries=shrubs.map(s=>({x:s.x,y:height(s.x,s.z)-.04,z:s.z,yaw:s.yaw,sx:s.widthScale??s.scale,sy:s.heightScale??s.scale,sz:s.widthScale??s.scale}));
  batch(scene,shape.wood,mats.bark,entries);
  batch(scene,shape.foliage,mats.foliage,entries.map((e,j)=>({...e,color:tints[j%tints.length]})));
 }
}
