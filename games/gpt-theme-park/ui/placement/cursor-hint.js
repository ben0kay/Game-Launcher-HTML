'use strict';
// Pointer-only UI. No world projection, simulation or input interception.
const ParkPlacementCursorHint=(()=>{
 function position(x,y,width,height,viewportWidth,viewportHeight){
  const gap=16,edge=6;
  return {x:Math.max(edge,Math.min(viewportWidth-width-edge,x+gap+width<=viewportWidth-edge?x+gap:x-gap-width)),y:Math.max(edge,Math.min(viewportHeight-height-edge,y+gap+height<=viewportHeight-edge?y+gap:y-gap-height))};
 }
 function connect({canvas,label,action,allowed,actionText,counter=null,counterValue=()=>null,window,document}){
  let point=null;
  function hide(){label.hidden=true;}
  function clear(){point=null;hide();}
  function refresh(){
   if(!point||!allowed()){hide();return;}
   const text=actionText();if(action.textContent!==text)action.textContent=text;
   if(counter){const value=counterValue();counter.hidden=!value;if(value){const count=value.proposed+' / '+value.maximum;if(counter.textContent!==count)counter.textContent=count;counter.classList.toggle('over-limit',!!value.over)}}
   label.hidden=false;
   const p=position(point.x,point.y,label.offsetWidth,label.offsetHeight,window.innerWidth,window.innerHeight);
   label.style.transform='translate('+p.x+'px,'+p.y+'px)';
  }
  function move(e){
   if(e.pointerType!=='mouse'||e.buttons||document.elementFromPoint(e.clientX,e.clientY)!==canvas||!allowed()){clear();return;}
   point={x:e.clientX,y:e.clientY};refresh();
  }
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',move);
  canvas.addEventListener('pointerdown',clear);
  canvas.addEventListener('pointerleave',clear);
  canvas.addEventListener('pointercancel',clear);
  window.addEventListener('blur',clear);
  window.addEventListener('resize',clear);
  document.addEventListener('visibilitychange',clear);
  // Opening a modal or clicking a toolbar must not leave a hint over other UI.
  document.addEventListener('pointerdown',e=>{if(e.target!==canvas)clear();},{capture:true,passive:true});
  return {refresh,clear};
 }
 function pathPlacementHint(queue,anchored,touch){
  const click=touch?'Tap':'Click';
  if(!anchored)return queue?click+' the blue entrance or free queue end to start':click+' the starting tile, then '+click.toLowerCase()+' the next end tile to build';
  if(queue)return (touch?'Tap the next end tile to extend the queue':'Move the mouse, then click the end tile to extend the queue')+' · Done to finish';
  return (touch?'Tap the next end tile to extend the path':'Move the mouse to preview, then click the next end tile to extend the path')+' · Done to finish';
 }
 return {pathPlacementHint,position,connect};
})();
if(typeof module!=='undefined')module.exports=ParkPlacementCursorHint;
