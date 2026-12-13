'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.StarfallCamera=factory();})(globalThis,function cameraFactory(){
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function create(width,height){
  let w=1,h=1,scale=1,fitScale=1,offsetX=0,offsetY=0;
  const api={resize(vw,vh){w=Math.max(1,vw);h=Math.max(1,vh);api.fit();},fit(){fitScale=Math.min(w/width,h/height)*.94;scale=fitScale;offsetX=(w-width*scale)/2;offsetY=(h-height*scale)/2;},pan(dx,dy){offsetX+=dx;offsetY+=dy;api.limit();},limit(){const margin=Math.min(w,h)*.15;offsetX=clamp(offsetX,margin-width*scale,w-margin);offsetY=clamp(offsetY,margin-height*scale,h-margin);},zoom(factor,x=w/2,y=h/2){const p=api.world(x,y);scale=clamp(scale*factor,fitScale*.65,fitScale*8);offsetX=x-p.x*scale;offsetY=y-p.y*scale;api.limit();},center(x,y){offsetX=w/2-x*scale;offsetY=h/2-y*scale;api.limit();},world(x,y){return{x:(x-offsetX)/scale,y:(y-offsetY)/scale};},screen(x,y){return{x:x*scale+offsetX,y:y*scale+offsetY};},get scale(){return scale;},get ratio(){return scale/fitScale;},get viewport(){return {w,h};}};
  return api;
 }
 return {create};
});
