'use strict';
// One CPU-rendered thumbnail cache shared by codex and catalogue, independent of park state.
const ParkAssetThumbnails=(()=>{
 function create({model,preview,document:doc,limit=96,view=doc.defaultView}){
  const cache=new Map(),counts=new Map(),observers=new WeakMap();
  const capacity=Math.max(1,Math.floor(limit)||96);
  function getEntry(id){
   if(!model.items[id])return {src:null,triangles:null};
   if(model.items[id].capabilities?.placement==='landPurchase')return {src:null,triangles:0};
   if(typeof preview!=='function')return {src:null,triangles:null};
   if(cache.has(id)){const entry=cache.get(id);cache.delete(id);cache.set(id,entry);return entry;}
   let src=null,triangles=counts.get(id)??null;
   try{
    const canvas=doc.createElement('canvas');canvas.width=256;canvas.height=160;
    if(preview({id,x:0,z:0,rot:0},canvas,n=>{if(Number.isSafeInteger(n)&&n>=0)triangles=n;})===true){
     const data=canvas.toDataURL();if(data.startsWith('data:image/'))src=data;
    }
   }catch{/* Keep the catalogue icon on unavailable or failed models. */}
   if(Number.isSafeInteger(triangles)&&triangles>=0)counts.set(id,triangles);
   const entry={src,triangles};
   cache.set(id,entry);if(cache.size>capacity)cache.delete(cache.keys().next().value);
   return entry;
  }
  function get(id){return getEntry(id).src;}
  function triangleCount(id){
   if(!model.items[id])return null;
   if(model.items[id].capabilities?.placement==='landPurchase')return 0;
   if(counts.has(id))return counts.get(id);
   if(typeof preview?.triangleCount!=='function')return null;
   try{const n=preview.triangleCount({id,x:0,z:0,rot:0});if(Number.isSafeInteger(n)&&n>=0){counts.set(id,n);return n;}}catch{}
   return null;
  }
  function observe(root,entries){
   observers.get(root)?.();
   // Without visibility observation, keep the original icons rather than eagerly drawing every model.
   if(!view?.IntersectionObserver||!view.requestAnimationFrame)return;
   const pending=new Map(),byTarget=new Map(entries.map(e=>[e.target,e]));
   let frame=null,stopped=false;
   const observer=new view.IntersectionObserver(changes=>{
    if(stopped)return;
    for(const change of changes){
     if(change.isIntersecting&&byTarget.has(change.target))pending.set(change.target,byTarget.get(change.target));
     else pending.delete(change.target);
    }
    schedule();
   },{root:root.closest('.park-dialog-content')});
   function schedule(){if(!stopped&&frame===null&&pending.size)frame=view.requestAnimationFrame(step);}
   function step(){
    frame=null;if(stopped)return;
    const [target,entry]=pending.entries().next().value??[];
    if(!target)return;
    pending.delete(target);
    // Closed dialogs, collapsed groups and removed cards must not trigger work.
    if(target.isConnected&&target.getClientRects().length&&root.closest('dialog')?.open!==false&&!root.closest('[hidden]')){
     const {src,triangles}=getEntry(entry.id);if(src)entry.apply(src);
     entry.applyTriangles?.(counts.get(entry.id)??triangles);
     observer.unobserve(target);byTarget.delete(target);
    }
    schedule();
   }
   observers.set(root,()=>{stopped=true;observer.disconnect();pending.clear();if(frame!==null)view.cancelAnimationFrame(frame);});
   for(const entry of entries)observer.observe(entry.target);
  }
  return {get,observe,triangleCount};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkAssetThumbnails;
