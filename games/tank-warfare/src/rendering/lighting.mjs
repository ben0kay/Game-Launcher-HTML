import * as T from 'three';
// The sun disc and directional light use the same world-space direction.
// Quality controls own shadow cost; atmosphere and lighting stay coherent.
export const SUN=Object.freeze({x:-55,y:34,z:42});
export function createLighting(scene){
 const hemi=new T.HemisphereLight(0xd4e4ff,0x77715e,1.13);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe2b9,3.45);scene.add(sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:.5,far:180});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00014;sun.shadow.normalBias=.045;sun.shadow.intensity=.92;sun.shadow.radius=2;
 const direction=new T.Vector3(SUN.x,SUN.y,SUN.z).normalize(),right=new T.Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right).normalize(),target=new T.Vector3(),offset=new T.Vector3(SUN.x,SUN.y,SUN.z);
 let extent=44,shadows=true;
 function follow(x,y,z){
  // Snap light-space lateral motion to shadow texels, reducing crawling edges.
  target.set(x,y,z);const texel=2*extent/sun.shadow.mapSize.x;
  target.addScaledVector(right,Math.round(target.dot(right)/texel)*texel-target.dot(right));
  target.addScaledVector(up,Math.round(target.dot(up)/texel)*texel-target.dot(up));
  sun.target.position.copy(target);sun.position.copy(target).add(offset);sun.target.updateMatrixWorld();
 }
 function setQuality(q){shadows=q!=='low';sun.castShadow=shadows;extent=q==='high'?44:37;
  Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});sun.shadow.camera.updateProjectionMatrix();}
 return {follow,setQuality,shadows:()=>shadows};
}
