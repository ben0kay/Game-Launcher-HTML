import * as T from 'three';
import {combine} from '../environment/geometry.mjs';
import {tankAsset} from '../vehicle/model.mjs';
// Reuse the player's original armor shapes without duplicating individual
// vehicle meshes. Bake source material colours into shared vertex attributes.
function coloured(parts){
 const colors=[],pieces=[];
 for(const part of parts){const g=part.geometry.clone(),n=g.index?g.index.count:g.attributes.position.count,c=part.material.color;
  for(let i=0;i<n;i++)colors.push(c.r,c.g,c.b);pieces.push(g);}
 const g=combine(pieces);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
}
function boxes(list){return combine(list.map(([w,h,l,x,y,z])=>{const g=new T.BoxGeometry(w,h,l);g.translate(x,y,z);return g;}));}
export function createTeamTemplates(){
 const m=(color,vertexColors=false)=>new T.MeshStandardMaterial({color,vertexColors,roughness:.87,metalness:.19});
 const armor=m(0xffffff,true),plain=m(0x7b805c),track=m(0x41453c),gunMat=m(0x656b56),stripeMat=m(0xffffff);
 const asset=tankAsset(),nearHull=coloured(asset.hull),nearTower=coloured(asset.turret),nearGun=coloured(asset.barrel);
 nearTower.translate(0,2.02,.06);nearGun.translate(0,2.47,1.06);
 const wheels=[];
 for(const side of [-1,1]){for(let i=0;i<7;i++){const g=new T.CylinderGeometry(.43,.43,.50,12);g.rotateZ(Math.PI/2);g.translate(side*1.53,.52,-2.25+i*.75);wheels.push(g);}
  for(const y of [.12,.94]){const g=new T.BoxGeometry(.67,.12,4.5);g.translate(side*1.53,y,0);wheels.push(g);}
  for(const z of [-2.35,2.35]){const g=new T.BoxGeometry(.67,.37,.45);g.translate(side*1.53,.52,z);wheels.push(g);}
 }
 const gun=new T.CylinderGeometry(.12,.19,3.6,8);gun.rotateX(Math.PI/2);gun.translate(0,2.32,2.56);
 const stripe=boxes([[1.5,.065,.27,0,3.04,-.23]]);
 return {
  near:[{g:nearHull,m:armor},{g:combine(wheels),m:track},{g:nearTower,m:armor},{g:nearGun,m:armor},{g:stripe,m:stripeMat,team:true}],
  far:[{g:boxes([[2.8,.75,5.5,0,.98,0],[2.35,.45,4.5,0,1.58,-.12]]),m:plain},{g:boxes([[.67,.83,5.35,-1.53,.49,0],[.67,.83,5.35,1.53,.49,0]]),m:track},{g:boxes([[2.05,.8,2.28,0,2.23,-.08],[1.5,.25,1.6,0,2.75,-.2]]),m:plain},{g:gun,m:gunMat},{g:boxes([[1.7,.06,.32,0,2.91,-.25]]),m:stripeMat,team:true}]
 };
}
