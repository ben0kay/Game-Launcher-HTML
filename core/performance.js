'use strict';
// CORE-08: local-only diagnostics and visibility-aware nonessential tasks.
(function(root,factory){
 const script=root.document?.currentScript;
 const api=factory(script);
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 root.NexusPerformance=api;
 api.observe(root);
})(typeof globalThis!=='undefined'?globalThis:this,function(script){
 const KEY='nexus-performance-session-v1',MAX=24;
 const number=v=>Number.isFinite(v)&&v>=0?Math.round(v):null;
 const validPage=page=>typeof page==='string'&&/^(?:[a-z][a-z0-9-]*\/)*[a-z][a-z0-9-]*\.html$/.test(page);
 function pageName(host){
  if(script?.dataset?.nexusPage!==undefined){
   const page=script.dataset.nexusPage;
   return validPage(page)?page:null;
  }
  // Old cached shells have no metadata. Accept only root files under this script's deployment base.
  try{
   const base=new URL('../',script.src),url=new URL(host.location.href);
   if(url.protocol!==base.protocol||url.host!==base.host||!url.pathname.startsWith(base.pathname))return null;
   const page=url.pathname.slice(base.pathname.length)||'index.html';
   return !page.includes('/')&&validPage(page)?page:null;
  }catch{return null}
 }
 // No interval or task is scheduled in hidden documents. At most one async
 // invocation is active. Resume only when due (or explicitly requested).
 function visibleTask(host,task,period,{immediate=true,resume=false}={}){
  const doc=host.document,now=()=>host.Date?.now?.()??Date.now();
  let timer=null,running=false,stopped=false,last=null;
  function clear(){if(timer!==null){host.clearTimeout(timer);timer=null}}
  function schedule(delay){clear();if(!stopped&&!doc.hidden&&!running)timer=host.setTimeout(run,Math.max(0,delay))}
  async function run(){timer=null;if(stopped||doc.hidden||running)return;running=true;last=now();
   try{await task()}catch(e){host.console?.warn?.('Nexus background task failed',e)}finally{running=false;schedule(period-(now()-last))}
  }
  function visibility(){clear();if(doc.hidden||stopped||running)return;schedule(resume||last===null?0:Math.max(0,period-(now()-last)))}
  doc.addEventListener('visibilitychange',visibility);
  if(!doc.hidden)schedule(immediate?0:period);
  return {stop(){stopped=true;clear();doc.removeEventListener('visibilitychange',visibility)}};
 }
 function read(host){try{const v=JSON.parse(host.sessionStorage.getItem(KEY));return Array.isArray(v)?v.filter(x=>x&&validPage(x.page)&&Number.isFinite(x.at)).slice(0,MAX):[]}catch{return []}}
 function capture(host,extra={}){
  const perf=host.performance,page=pageName(host);if(!page||!perf?.getEntriesByType)return null;
  const nav=perf.getEntriesByType('navigation')[0];if(!nav||!(nav.loadEventEnd>0))return null;
  const resources=perf.getEntriesByType('resource'),sizes=[nav,...resources].map(x=>x.transferSize);
  return {page,at:Date.now(),load:number(nav.loadEventEnd),domReady:number(nav.domContentLoadedEventEnd),resources:resources.length,transfer:number(sizes.reduce((sum,v)=>sum+(Number.isFinite(v)&&v>0?v:0),0)),nodes:number(host.document.getElementsByTagName('*').length),longTasks:extra.supported?number(extra.count):null,longTaskMs:extra.supported?number(extra.duration):null};
 }
 function store(host,sample){if(!validPage(sample?.page))return false;try{const list=read(host);host.sessionStorage.setItem(KEY,JSON.stringify([sample,...list.filter(x=>x.page!==sample.page)].slice(0,MAX)));return true}catch{return false}}
 function observe(host){if(!host.document)return;const stats={supported:false,count:0,duration:0};let observer=null;
  try{if(host.PerformanceObserver?.supportedEntryTypes?.includes('longtask')){observer=new host.PerformanceObserver(list=>{for(const e of list.getEntries()){stats.count++;stats.duration+=e.duration}});observer.observe({type:'longtask',buffered:true});stats.supported=true}}catch{}
  const sample=()=>{if(observer)for(const e of observer.takeRecords()){stats.count++;stats.duration+=e.duration}store(host,capture(host,stats))};
  const afterLoad=()=>host.setTimeout(sample,0);
  if(host.document.readyState==='complete')afterLoad();else host.addEventListener('load',afterLoad,{once:true});
  host.addEventListener('pagehide',sample);
 }
 function clear(host){try{host.sessionStorage.removeItem(KEY);return true}catch{return false}}
 return Object.freeze({visibleTask,capture,read,clear,observe});
});
