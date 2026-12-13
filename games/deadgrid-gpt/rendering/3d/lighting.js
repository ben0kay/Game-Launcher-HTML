"use strict";
// Bounded world-space industrial lighting; independent of combat and collision.
const DeadgridLighting3D=(()=>{
  const maxLights=6;
  const fragment=`precision mediump float;
    varying vec4 vColor;
    varying vec3 vWorld;
    uniform vec4 lamps[6];
    uniform vec3 lampTints[6];
    uniform float unlit;
    void main(){
      vec3 light=vec3(.54,.59,.68);
      for(int i=0;i<6;i++){
        vec4 lamp=lamps[i];
        vec3 delta=(vWorld-lamp.xyz)/max(lamp.w,1.0);
        delta.z*=.8;
        float falloff=max(0.0,1.0-length(delta));
        light+=lampTints[i]*falloff*falloff;
      }
      vec3 rgb=vColor.rgb*mix(min(light,vec3(2.1)),vec3(1.0),unlit);
      gl_FragColor=vec4(rgb,vColor.a);
    }`;
  function intensity(lamp,time,reduced=false){
    if(!lamp.flicker||reduced)return 1;
    // A short, soft power dip, separated by several seconds; no rapid strobe.
    const phase=(time+lamp.phase)%8.3;
    const dip=Math.max(0,1-Math.abs(phase-1.1)/.20);
    const second=Math.max(0,1-Math.abs(phase-1.62)/.13);
    return 1-.77*dip-.38*second;
  }
  function uniforms(map,camera,time,reduced,positions,tints){
    positions.fill(0);tints.fill(0);
    // Inverse isometric projection at camera center; retain nearest six lamps.
    const x=camera.y+camera.x/2,y=camera.y-camera.x/2;
    const lamps=(map.lamps||[]).map(l=>({l,d:(l.x-x)**2+(l.y-y)**2})).sort((a,b)=>a.d-b.d).slice(0,maxLights);
    lamps.forEach(({l},i)=>{
      const k=intensity(l,time,reduced)*2.5;
      positions.set([l.x,l.y,l.z,l.radius],i*4);
      tints.set(l.cool?[.60*k,.85*k,k]:[k,.76*k,.43*k],i*3);
    });
  }
  function fixtures(mesh,map){
    for(const l of map.lamps||[]){
      mesh.box(l.x,l.y,l.z-24,5,5,23,"#39474c");
      mesh.box(l.x,l.y,l.z-3,17,12,5,"#29363d");
      mesh.box(l.x,l.y,l.z+2,19,14,2,"#485054");
    }
  }
  function bulbs(solid,glow,map,time,reduced,camera){
    for(const l of map.lamps||[]){
      const p=camera.toScreen(l.x,l.y,l.z);
      if(p.x<-40||p.y<-40||p.x>camera.width+40||p.y>camera.height+40)continue;
      const k=intensity(l,time,reduced),color=l.cool?"#b4e8ff":"#ffd28a";
      solid.box(l.x,l.y,l.z-5,12,9,2,k>.65?color:"#574c42");
      glow.sphere(l.x,l.y,l.z-4,9,7,4,color,.42*k,true);
      glow.sphere(l.x,l.y,l.z-4,18,14,8,color,.10*k,true);
    }
  }
  return {fragment,intensity,uniforms,fixtures,bulbs,maxLights};
})();
