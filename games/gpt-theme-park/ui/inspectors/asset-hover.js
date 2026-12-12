'use strict';
// Pointer dwell is independent of park time, selection and the simulation.
const ParkAssetHover=(()=>{
 const DELAY=500,SLOP=6;
 function create({resolve,allowed,overWorld=()=>true,change=()=>{},schedule=setTimeout,cancel=clearTimeout}){
  let point=null,origin=null,target=null,timer=null;
  function stopTimer(){if(timer!==null){cancel(timer);timer=null}}
  function setTarget(next){if(target!==next){target=next;change(target)}}
  function clear(){stopTimer();point=origin=null;setTarget(null)}
  function move(p){
   if(!allowed()){clear();return}
   point=p;
   if(origin&&Math.hypot(p.x-origin.x,p.y-origin.y)<=SLOP)return;
   origin=p;
   if(target&&resolve(p)===target)return;
   setTarget(null);stopTimer();
   timer=schedule(()=>{timer=null;if(!point||!allowed()||!overWorld(point)){clear();return}setTarget(resolve(point)||null)},DELAY);
  }
  function validate(){if((point||target)&&!allowed())clear()}
  return {move,clear,validate,get target(){return target}};
 }
 function paint(node,build,model,scene,bounds){
  const item=build&&model.items[build.id],f=item&&model.footprint(build.id,build.x,build.z,build.rot);
  const p=f&&scene.project((f.x+f.w/2)*model.TILE,ParkCamera.assetHeight(item,build.id)+.3,(f.z+f.h/2)*model.TILE);
  if(!p||p.x<bounds.left||p.x>bounds.right||p.y<bounds.top||p.y>bounds.bottom){node.hidden=true;return}
  if(node.textContent!==item.name)node.textContent=item.name;
  node.hidden=false;
  const half=node.offsetWidth/2+6;
  const x=Math.max(bounds.left+half,Math.min(bounds.right-half,p.x)),y=Math.max(bounds.top+node.offsetHeight+9,p.y);
  const transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';
  if(node.style.transform!==transform)node.style.transform=transform;
 }
 return {create,paint,DELAY,SLOP};
})();
if(typeof module!=='undefined')module.exports=ParkAssetHover;
