import * as T from 'three';
import {rng,height} from '../world-data.mjs?v=6';
import {branch,card,woodyMaterials} from './woody-geometry.mjs?v=6';
import {batch,combine} from './geometry.mjs';
import {VEGETATION_STYLE} from './vegetation-config.mjs';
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
 const {bark}=woodyMaterials();
 const mats=[false,true].map(p=>woodyMaterials(p).foliage);
 for(let species=0;species<2;species++)for(let variant=0;variant<3;variant++){
  const trees=world.trees.filter((t,i)=>(t.kind==='pine'?1:0)===species&&i%3===variant);const shape=treeTemplate(!!species,79+species*41+variant*19);
  const entries=trees.map(t=>({x:t.x,y:height(t.x,t.z),z:t.z,yaw:t.yaw,sx:t.scale,sy:t.scale*VEGETATION_STYLE.treeHeight,sz:t.scale}));
  batch(scene,shape.wood,bark,entries);
  batch(scene,shape.foliage,mats[species],entries.map((e,i)=>({...e,color:VEGETATION_STYLE.treeTints[i%VEGETATION_STYLE.treeTints.length]})));
 }
}
