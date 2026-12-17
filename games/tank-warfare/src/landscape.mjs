import * as T from 'three';
import {WORLD,height,rng,roadDistance,roadX,clamp} from './world-data.mjs?v=9';
import {canvasTexture,noise,groundTexture,edgeTexture,upgradePhotoMaterial} from './surface-textures.mjs?v=3';
import {batch,createTrees,createGrass,createShrubs} from './vegetation.mjs?v=9';
import {meadowTone,meadowCoverageTexture} from './environment/terrain-detail.mjs?v=8';
import {meadowPattern} from './environment/meadow-pattern.mjs';
import {SUN} from './rendering/lighting.mjs';
import {createBuildings} from './environment/buildings.mjs';
function ground(scene){
 // Terrain tiles retain common world-space UVs and surface material while
 // allowing frustum culling on the larger map.
 const half=WORLD.size/2,tile=160,segments=96,repeat=WORLD.size/5;
 const texture=groundTexture('grass');texture.repeat.set(repeat,repeat);
 const coverage=meadowCoverageTexture();coverage.channel=1;
 const grassMat=new T.MeshStandardMaterial({vertexColors:true,map:texture,aoMap:coverage,aoMapIntensity:.65,roughness:.96});
 const c=new T.Color();
 for(let z0=-half;z0<half;z0+=tile)for(let x0=-half;x0<half;x0+=tile){
  const g=new T.PlaneGeometry(tile,tile,segments,segments);g.rotateX(-Math.PI/2);g.translate(x0+tile/2,0,z0+tile/2);
  const p=g.attributes.position,uv=g.attributes.uv,colors=new Float32Array(p.count*3),macro=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),pattern=meadowPattern(x,z);p.setY(i,height(x,z));uv.setXY(i,(pattern.u+half)/WORLD.size,(half-pattern.v)/WORLD.size);macro[i*2]=(x+half)/WORLD.size;macro[i*2+1]=(half-z)/WORLD.size;meadowTone(x,z,c);c.toArray(colors,i*3);}
  g.setAttribute('uv1',new T.BufferAttribute(macro,2));g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
  // Match normals across adjacent tile edges using the common heightfield.
  const normal=g.attributes.normal,n=new T.Vector3(),stride=segments+1;
  for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
   if(ix!==0&&ix!==segments&&iz!==0&&iz!==segments)continue;
   const i=iz*stride+ix,x=p.getX(i),z=p.getZ(i),eps=.5;
   n.set(height(x-eps,z)-height(x+eps,z),2*eps,height(x,z-eps)-height(x,z+eps)).normalize();normal.setXYZ(i,n.x,n.y,n.z);
  }
  g.computeBoundingSphere();
  const mesh=new T.Mesh(g,grassMat);mesh.receiveShadow=true;scene.add(mesh);
 }
 // A feathered road ribbon follows the same terrain equation, with independent
 // UVs for edge coverage and repeated dirt detail. No straight polygon borders.
 const pos=[],uv=[],idx=[],steps=WORLD.size,across=16;
 for(let j=0;j<=steps;j++){const z=-WORLD.size/2+j,center=roadX(z);for(let i=0;i<=across;i++){const u=i/across,x=center+(u-.5)*11.6;pos.push(x,height(x,z)+.085,z);uv.push(u,j/steps);if(i<across&&j<steps){const a=j*(across+1)+i,b=a+across+1;idx.push(a,b,a+1,a+1,b,b+1);}}}
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(pos,3));rg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));rg.setIndex(idx);rg.computeVertexNormals();
 const dirt=groundTexture('road');dirt.wrapS=dirt.wrapT=T.RepeatWrapping;dirt.repeat.set(2,WORLD.size/640*120);
 const roadMat=new T.MeshStandardMaterial({map:dirt,alphaMap:edgeTexture(),transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.98,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const road=new T.Mesh(rg,roadMat);road.receiveShadow=true;road.renderOrder=-2;scene.add(road);
 // Road texture repeats in the long axis; preserve that transform after optional load.
 const textureStatus=Promise.all([upgradePhotoMaterial(grassMat,'leafy_grass',repeat),upgradePhotoMaterial(roadMat,'grass_path_2',2,true).then(ok=>{if(ok){roadMat.map.repeat.set(2,WORLD.size/640*120);if(roadMat.normalMap)roadMat.normalMap.repeat.set(2,WORLD.size/640*120);}return ok;})]);
 return textureStatus;
}
function sky(scene){
 const n=noise(176),n2=noise(338);
 const tex=canvasTexture(1024,512,(c,w,h)=>{
  const image=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const v=y/h,u=x/w,horizon=Math.exp(-Math.pow((v-.49)*5.3,2)),i=(y*w+x)*4;
   const zen=[63,114,163],mist=[200,207,204];const cloudBand=Math.exp(-Math.pow((v-.28)*4.6,2));
   // Periodic equirectangular samples avoid a cloud seam.
   const a=u*Math.PI*2,X=Math.cos(a)*4,Y=Math.sin(a)*4;
   const f=n(X+v*8,Y+v*10)*.48+n2(X*2.2+v*18,Y*2.2+v*23)*.29+n(X*4.8+v*36,Y*4.8+v*43)*.15+n2(X*9+v*68,Y*9+v*75)*.08;
   const cover=clamp((f-.48)*5.7,0,1)*cloudBand;
   const cloud=[224+f*22,225+f*20,223+f*17];for(let k=0;k<3;k++)image.data[i+k]=(zen[k]*(1-horizon)+mist[k]*horizon)*(1-cover)+cloud[k]*cover;image.data[i+3]=255;
  }c.putImageData(image,0,0);
 });
 const dome=new T.Mesh(new T.SphereGeometry(1600,48,28),new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;scene.add(dome);
 const glow=canvasTexture(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff7df');g.addColorStop(.13,'#fff0d5');g.addColorStop(.17,'#fff0d5b0');g.addColorStop(.4,'#ffdf9b28');g.addColorStop(1,'#ffdf9b00');c.fillStyle=g;c.fillRect(0,0,w,h);});
 const sun=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,fog:false,toneMapped:false}));sun.position.set(SUN.x,SUN.y,SUN.z).normalize().multiplyScalar(1450);sun.scale.set(160,160,1);sun.material.color.setRGB(2.8,2.55,2.15);scene.add(sun);
}
function rocks(scene,world){
 const random=rng(777),n=noise(541),shape=new T.IcosahedronGeometry(1,3),a=shape.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=.77+.42*n(x*2.3+y*3,z*2.4-y*1.7);a.setXYZ(i,x*f,y*f,z*f);}
 shape.computeVertexNormals();const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,map:canvasTexture(256,256,(c,w,h)=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=n(x/15,y/15)*.65+n(x/3,y/3)*.35,i=(y*w+x)*4;im.data[i]=100+f*78;im.data[i+1]=98+f*78;im.data[i+2]=91+f*75;im.data[i+3]=255;}c.putImageData(im,0,0);})});
 const entries=world.rocks.map(r=>({...r,y:height(r.x,r.z)+r.scale*.25,sx:r.scale,sy:r.scale*(.48+random()*.35),sz:r.scale*(.7+random()*.45),rx:random()*.55,color:['#dfd7c6','#bbc0b5','#c9c6b5'][Math.floor(random()*3)]}));
 batch(scene,shape,mat,entries);
}
function distantTerrain(scene){
 const n=noise(816),g=new T.PlaneGeometry(WORLD.size+1100,WORLD.size+1100,128,128);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=new Float32Array(p.count*3),c=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),dist=Math.max(Math.abs(x),Math.abs(z)),blend=clamp((dist-WORLD.size/2)/175,0,1),f=n(x*.008,z*.008),f2=n(x*.019,z*.019);const h=-10+blend*(18+f*95+f2*24);p.setY(i,h);c.set('#697765').lerp(new T.Color('#84918a'),clamp((h-20)/90,0,1));c.toArray(colors,i*3);}
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
}
export function createLandscape(scene,world){
 const photoStatus=ground(scene);sky(scene);distantTerrain(scene);rocks(scene,world);createBuildings(scene,world);createTrees(scene,world);createShrubs(scene,world);const grass=createGrass(scene);
 return {photoStatus,update(x,z,prime=false){grass.update(x,z,prime);},setQuality(q){grass.setQuality(q);},useStaticGrass(){grass.useStaticFallback();},animatedGrass:()=>grass.animated(),grassStats:()=>grass.stats()};
}
