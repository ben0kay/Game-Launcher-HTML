import * as T from 'three';
// r180 NodeMaterial.setupPosition applies instancing before positionNode.
// All patch meshes are identity transforms; positionLocal is world-aligned.
// positionGeometry.y remains the blade height before instancing.
export function createGrassMaterial(layer){
 const props={color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.95,emissive:0x23281a,emissiveIntensity:.08};
 const fallback=new T.MeshStandardMaterial(props);
 const S=T.TSL;
 if(!S||!T.MeshStandardNodeMaterial)return {material:fallback,fallback,animated:false,setProfile(){}};
 try{
  const material=new T.MeshStandardNodeMaterial(props);
  const start=S.uniform(20),end=S.uniform(50),strength=S.uniform(1);
  const p=S.positionLocal,h=S.positionGeometry.y;
  const distance=p.xz.sub(S.cameraPosition.xz).length();
  const fade=S.float(1).sub(S.smoothstep(start,end,distance));
  // Ground-anchored curvature, coherent waves and finer flutter; no CPU
  // updates to the blade buffers. Collapse the tips below ground at the far
  // edge instead of exposing a chunk seam or drawing translucent billboards.
  const wave=p.x.mul(.15).add(p.z.mul(.11)).add(S.time.mul(1.6)).sin();
  const flutter=p.x.mul(.73).sub(p.z.mul(.49)).add(S.time.mul(2.65)).sin();
  const flex=h.mul(h).mul(fade).mul(strength);
  const shift=wave.mul(.65).add(flutter.mul(.21)).mul(flex);
  const drop=h.mul(fade.sub(1)).sub(S.float(1).sub(fade).mul(.20));
  material.positionNode=p.add(S.vec3(shift,drop,shift.mul(.43)));
  return {material,fallback,animated:true,setProfile(profile){start.value=layer==='near'?profile.nearStart:profile.farStart;end.value=layer==='near'?profile.nearEnd:profile.farEnd;strength.value=profile.wind*(layer==='near'?1:.72);}};
 }catch(error){console.warn('Grass wind unavailable; using static geometry.',error);return {material:fallback,fallback,animated:false,setProfile(){}};}
}
