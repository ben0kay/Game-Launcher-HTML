import * as T from 'three';
// Use the native r180 postprocessing chain. Optional dynamic import means
// loss of the effects CDN cannot prevent direct rendering of the game.
export async function createCinematic(renderer,scene,camera){
 let post=null,glow=null,scenePass=null,enabled=false,failed=false,requested=true,quality='high';
 const profiles={low:0,medium:.16,high:.27},savedState={};
 try{
  const {bloom}=await Promise.race([import('three/addons/tsl/display/BloomNode.js'),new Promise((_,reject)=>setTimeout(()=>reject(Error('Bloom module timeout')),7000))]);
  scenePass=T.TSL.pass(scene,camera);const color=scenePass.getTextureNode('output');
  glow=bloom(color,.27,.48,1.05);glow.smoothWidth.value=.22;
  post=new T.PostProcessing(renderer);post.outputNode=color.add(glow);
 }catch(error){failed=true;console.warn('Cinematic bloom unavailable',error);}
 function configure(q,wanted){quality=q;requested=wanted;enabled=!!post&&!failed&&requested&&(profiles[q]||0)>0;if(glow){glow.strength.value=profiles[q]||0;glow.radius.value=q==='high'?.48:.35;}}
 function render(){
  if(!enabled){renderer.render(scene,camera);return;}
  const tone=renderer.toneMapping,space=renderer.outputColorSpace,xr=renderer.xr.enabled;
  const state=T.RendererUtils.saveRendererState(renderer,savedState);
  try{post.render();}catch(error){
   console.warn('Bloom failed; continuing with direct rendering',error);failed=true;enabled=false;
   T.RendererUtils.restoreRendererState(renderer,state);renderer.toneMapping=tone;renderer.outputColorSpace=space;renderer.xr.enabled=xr;renderer.setRenderTarget(null);
   try{post?.dispose();glow?.dispose();scenePass?.dispose();}catch(disposeError){console.warn('Bloom cleanup failed',disposeError);}
   post=null;glow=null;scenePass=null;renderer.render(scene,camera);
  }
 }
 configure(quality,requested);
 return {configure,render,available:()=>!!post&&!failed,active:()=>enabled,status:()=>enabled?'Bloom on':failed?'Bloom unavailable':quality==='low'?'Bloom off (Low)':'Bloom off'};
}
