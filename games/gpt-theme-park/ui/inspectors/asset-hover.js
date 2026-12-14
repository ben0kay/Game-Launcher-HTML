'use strict';
// Pointer dwell is independent of park time, selection and the simulation.
const ParkAssetHover=(()=>{
 const DELAY=500,SLOP=6;
 function create({resolve,allowed,overWorld=()=>true,change=()=>{},highlightChange=()=>{},schedule=setTimeout,cancel=clearTimeout}){
  let point=null,origin=null,target=null,highlight=null,timer=null;
  function stopTimer(){if(timer!==null){cancel(timer);timer=null}}
  function setTarget(next){if(target!==next){target=next;change(target)}}
  function setHighlight(next){if(highlight!==next){highlight=next;highlightChange(highlight)}}
  // A potential click retains the mesh tint but cancels the independent tooltip dwell.
  function hold(){stopTimer();point=origin=null;setTarget(null)}
  function clear(){hold();setHighlight(null)}
  function move(p){
   if(!allowed()||!overWorld(p)){clear();return}
   point=p;
   if(origin&&Math.hypot(p.x-origin.x,p.y-origin.y)<=SLOP)return;
   origin=p;
   const next=resolve(p)||null;setHighlight(next);
   if(target&&next===target)return;
   setTarget(null);stopTimer();
   if(next)timer=schedule(()=>{timer=null;if(!point||!allowed()||!overWorld(point)){clear();return}const resolved=resolve(point)||null;setHighlight(resolved);setTarget(resolved)},DELAY);
  }
  function validate(){if((point||target||highlight)&&!allowed())clear()}
  return {move,hold,clear,validate,get target(){return target},get highlight(){return highlight}};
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
