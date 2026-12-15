'use strict';
// Capture-local asynchronous WebGL 1 elapsed-time queries. No live-play polling,
// waits, readPixels, flush or finish; only retrieve results marked available.
const ParkGpuTimer=(()=>{
 const MAX_PENDING=16,extension='EXT_disjoint_timer_query';
 function create(gl,{maxPending=MAX_PENDING}={}){
  if(!Number.isSafeInteger(maxPending)||maxPending<1||maxPending>MAX_PENDING)throw Error('Invalid GPU timer queue limit');
  let ext=null,status='unsupported',supported=false,closed=false,active=null,attempted=0,submitted=0,skippedBackpressure=0,invalidSamples=0,discardedPending=0;
  const pending=[],values=[];
  const scope='Main park WebGL render commands only; excludes separate CCTV passes, browser compositor and presentation. GPU and CPU times may overlap.';
  function deleteQuery(q){try{ext?.deleteQueryEXT(q)}catch{}}
  function clear(){
   if(active){try{ext?.endQueryEXT(ext.TIME_ELAPSED_EXT)}catch{}deleteQuery(active);active=null;}
   while(pending.length)deleteQuery(pending.shift());
  }
  function invalidate(reason){
   status=reason;invalidSamples+=values.length;values.length=0;
   discardedPending+=pending.length+(active?1:0);clear();
  }
  function healthy(){
   if(status!=='measuring'||closed)return false;
   try{
    if(gl.isContextLost()){invalidate('context-lost');return false;}
    if(gl.getParameter(ext.GPU_DISJOINT_EXT)){invalidate('disjoint');return false;}
    return true;
   }catch{invalidate('error');return false;}
  }
  try{
   if(gl&&!gl.isContextLost()){
    ext=gl.getExtension(extension);
    if(ext&&typeof ext.createQueryEXT==='function'&&typeof ext.getQueryObjectEXT==='function'&&
       ext.getQueryEXT(ext.TIME_ELAPSED_EXT,ext.QUERY_COUNTER_BITS_EXT)>0){
     supported=true;status='measuring';
     // Disjoint is a sticky indicator; clear events from before this capture.
     gl.getParameter(ext.GPU_DISJOINT_EXT);
    }
   }else if(gl)status='context-lost';
  }catch{status='error';}
  function poll(){
   if(!healthy())return;
   try{
    // In-order GPU commands: if the oldest query is not ready, don't read it or spin.
    while(pending.length){
     const q=pending[0];
     if(!ext.getQueryObjectEXT(q,ext.QUERY_RESULT_AVAILABLE_EXT))break;
     const ns=ext.getQueryObjectEXT(q,ext.QUERY_RESULT_EXT);
     pending.shift();deleteQuery(q);
     if(Number.isFinite(ns)&&ns>=0)values.push(ns/1e6);else invalidSamples++;
    }
    // A disjoint occurring during retrieval invalidates the whole capture.
    healthy();
   }catch{invalidate('error');}
  }
  function begin(){
   if(closed)return false;
   attempted++;
   if(active){invalidate('error');return false;}
   poll();
   if(status!=='measuring')return false;
   if(pending.length>=maxPending){skippedBackpressure++;return false;}
   let q=null;
   try{
    q=ext.createQueryEXT();if(!q){invalidate('error');return false;}
    ext.beginQueryEXT(ext.TIME_ELAPSED_EXT,q);active=q;return true;
   }catch{if(q)deleteQuery(q);invalidate('error');return false;}
  }
  function end(){
   if(!active)return;
   const q=active;active=null;
   try{ext.endQueryEXT(ext.TIME_ELAPSED_EXT);pending.push(q);submitted++;}
   catch{deleteQuery(q);invalidate('error');}
  }
  function finish(){
   if(closed)return null;
   if(active)end();
   poll();
   const pendingAtEnd=pending.length,sorted=values.slice().sort((a,b)=>a-b),n=sorted.length;
   const round=v=>+v.toFixed(4),averageMs=n?round(sorted.reduce((sum,v)=>sum+v,0)/n):null;
   const result={version:1,scope,extension,supported,status:status==='measuring'?(n?(n===attempted?'valid':'partial'):'no-samples'):status,
    attempted,submitted,validSamples:n,invalidSamples,discardedPending,skippedBackpressure,pendingAtEnd,
    coveragePercent:attempted?round(100*n/attempted):0,averageMs,p95Ms:n?round(sorted[Math.ceil(n*.95)-1]):null,peakMs:n?round(sorted[n-1]):null};
   cancel();return result;
  }
  function cancel(){if(closed)return;clear();values.length=0;closed=true;}
  return {begin,end,poll,finish,cancel};
 }
 return {create,MAX_PENDING};
})();
if(typeof module!=='undefined')module.exports=ParkGpuTimer;
