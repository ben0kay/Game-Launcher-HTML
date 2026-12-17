import * as T from 'three';
// Use the native r180 postprocessing chain. Optional dynamic import means
// loss of the effects CDN cannot prevent direct rendering of the game.
export async function createCinematic(renderer,scene,camera){
 let post=null,glow=null,enabled=false,failed=false,requested=true,quality='high';
 const profiles={low:0,medium:.16,high:.27};
 try{
  const {bloom}=await Promise.race([import('three/addons/tsl/display/BloomNode.js'),new Promise((_,reject)=>setTimeout(()=>reject(Error('Bloom module timeout')),7000))]);
  const scenePass=T.TSL.pass(scene,camera),color=scenePass.getTextureNode('output');
  glow=bloom(color,.27,.48,1.05);glow.smoothWidth.value=.22;
  post=new T.PostProcessing(renderer);post.outputNode=color.add(glow);
 }catch(error){failed=true;console.warn('Cinematic bloom unavailable',error);}
 function configure(q,wanted){quality=q;requested=wanted;enabled=!!post&&!failed&&requested&&(profiles[q]||0)>0;if(glow){glow.strength.value=profiles[q]||0;glow.radius.value=q==='high'?.48:.35;}}
 function render(){
  if(!enabled){renderer.render(scene,camera);return;}
  const tone=renderer.toneMapping,space=renderer.outputColorSpace,xr=renderer.xr.enabled;
  try{post.render();}catch(error){
   console.warn('Bloom failed; continuing with direct rendering',error);failed=true;enabled=false;
   renderer.toneMapping=tone;renderer.outputColorSpace=space;renderer.xr.enabled=xr;renderer.setRenderTarget(null);renderer.render(scene,camera);
  }
 }
 configure(quality,requested);
 return {configure,render,status:()=>enabled?'Bloom on':failed?'Bloom unavailable':'Bloom off'};
}
