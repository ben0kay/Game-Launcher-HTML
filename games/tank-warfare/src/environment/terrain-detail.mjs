import * as T from 'three';
import {WORLD,clamp} from '../world-data.mjs?v=6';
import {noise,canvasTexture} from '../surface-textures.mjs?v=3';
// A second, world-scale coverage layer survives texture mipmapping on remote
// hills. Subtle, multi-scale variation rather than conspicuous colour blobs.
import {meadowHabitat} from './habitat.mjs';
const n=noise(815),m=noise(228);
export function meadowTone(x,z,target){
 const broad=n(x*.011,z*.011),medium=m(x*.055,z*.055),fine=n(x*.19,z*.19);
 const shade=.82+.15*broad+.055*medium+.022*fine;
 const dry=clamp(.15+.24*medium+.39*meadowHabitat(x,z).dryness,0,1);
 target.setRGB(shade*(.97+.07*dry),shade*(1-.035*dry),shade*(.92+.065*dry));
 return target;
}
export function meadowCoverageTexture(){
 return canvasTexture(1024,1024,(ctx,w,h)=>{
  const im=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const wx=(x/w-.5)*WORLD.size,wz=(.5-y/h)*WORLD.size;
   const a=n(wx*.11,wz*.11),b=m(wx*.31,wz*.31),c=n(wx*.021,wz*.021);
   const v=222+15*a+10*b+8*c,i=(y*w+x)*4;
   im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v;im.data[i+3]=255;
  }ctx.putImageData(im,0,0);
 },{color:false});
}
