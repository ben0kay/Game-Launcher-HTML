'use strict';
const MetroInput=(()=>{
 const arrows=new Map([['ArrowLeft',[-1,0]],['ArrowRight',[1,0]],['ArrowUp',[0,-1]],['ArrowDown',[0,1]]]);
 function connect(canvas,actions){
  const keys=new Set();let pointer=null;
  const local=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
  function clear(){keys.clear();const id=pointer?.id;pointer=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);actions.clearHover();}
  window.addEventListener('keydown',e=>{if(!actions.active()||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.target?.isContentEditable)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(!e.repeat)actions.undo?.();return;}if(e.ctrlKey||e.metaKey)return;if(e.key==='Escape'){e.preventDefault();if(!e.repeat)actions.cancel();return;}if(arrows.has(e.key)){e.preventDefault();if(!keys.has(e.key)){keys.add(e.key);actions.invalidate();}}});
  window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  canvas.addEventListener('contextmenu',e=>{e.preventDefault();});
  canvas.addEventListener('pointerdown',e=>{if(!actions.active()||pointer||!e.isPrimary||e.button>2)return;e.preventDefault();canvas.focus({preventScroll:true});const p=local(e);pointer={id:e.pointerId,start:p,last:p,pan:e.button!==0||!actions.building(),button:e.button,moved:false};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!e.isPrimary||!actions.active())return;const p=local(e);if(pointer&&pointer.id===e.pointerId){const dx=p.x-pointer.last.x,dy=p.y-pointer.last.y;if(Math.hypot(p.x-pointer.start.x,p.y-pointer.start.y)>4)pointer.moved=true;if(pointer.pan&&pointer.moved)actions.pan(-dx,-dy);pointer.last=p;}actions.hover(p);});
  canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const previous=pointer;pointer=null;const end=local(e);if(!previous.moved&&Math.hypot(end.x-previous.start.x,end.y-previous.start.y)<=4){if(previous.button===2)actions.cancel();else if(previous.button===0&&!previous.pan)actions.place(end);}if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);});
  canvas.addEventListener('pointercancel',e=>{if(pointer?.id===e.pointerId)clear();});canvas.addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId)clear();});canvas.addEventListener('pointerleave',()=>{if(!pointer)actions.clearHover();});
  canvas.addEventListener('wheel',e=>{if(!actions.active())return;e.preventDefault();actions.zoom(Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.0025),local(e));},{passive:false});
  return {clear,moving:()=>keys.size>0,step(dt){let x=0,y=0;for(const key of keys){const v=arrows.get(key);x+=v[0];y+=v[1];}const n=Math.hypot(x,y);if(n)actions.pan(x/n*520*dt,y/n*520*dt);}};
 }
 return {connect};
})();
