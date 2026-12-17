import * as T from 'three';
import {combine,batch} from './geometry.mjs';
import {BUILDING_TYPES} from './building-data.mjs';
// Shared material groups and reusable templates for repeated rural buildings.
export function createBuildings(scene,world){
 const mats={wall:new T.MeshStandardMaterial({color:0xaaa38a,roughness:.93}),wood:new T.MeshStandardMaterial({color:0x65513b,roughness:.97}),roof:new T.MeshStandardMaterial({color:0x635b50,roughness:.86}),stone:new T.MeshStandardMaterial({color:0x827c70,roughness:1}),window:new T.MeshStandardMaterial({color:0x33413e,roughness:.5})};
 for(const [kind,spec] of Object.entries(BUILDING_TYPES)){
  const entries=world.buildings.filter(b=>b.kind===kind);if(!entries.length)continue;
  const {width:w,depth:d,height:h,roof:r}=spec,groups=new Map();
  function box(key,x,y,z,sx,sy,sz,rot=0){const g=new T.BoxGeometry(sx,sy,sz);g.rotateZ(rot);g.translate(x,y,z);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(g);}
  box('wall',0,h/2,0,w,h,d);const angle=Math.atan2(r,w/2),len=Math.hypot(w/2+.38,r);
  for(const side of [-1,1])box('roof',side*w/4,h+r/2,0,len,.23,d+.7,-side*angle);
  // Triangular end gables close the pitched roof.
  for(const side of [-1,1]){
   const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,r);shape.closePath();
   const g=new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false});g.translate(0,h,side*d/2-.09);groups.get('wall').push(g);
  }
  const doorW=kind==='barn'?4.2:1.5,doorH=kind==='barn'?3.7:2.4;
  box('wood',0,doorH/2,d/2+.07,doorW,doorH,.15);box('stone',0,doorH+.08,d/2+.09,doorW+.25,.18,.24);
  for(const side of [-1,1])for(const z of [-d*.24,d*.24]){box('wood',side*(w/2+.06),h*.56,z,.13,1.45,1.6);box('window',side*(w/2+.14),h*.56,z,.04,1.17,1.29);}
  if(kind==='cottage'){box('stone',w*.27,h+r*.65,-d*.27,.72,1.8,.75);box('stone',w*.27,h+r*.65+.95,-d*.27,.9,.20,.9);}
  for(const [key,parts] of groups)batch(scene,combine(parts),mats[key],entries.map(b=>({x:b.x,y:b.base,z:b.z})));
  for(const b of entries){const g=new T.BoxGeometry(w+.08,b.foundation,d+.08),mesh=new T.Mesh(g,mats.stone);mesh.position.set(b.x,b.base-b.foundation/2,b.z);mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);}
 }
}
