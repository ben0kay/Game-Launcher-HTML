'use strict';
(()=>{
 const apps=window.NexusApps;
 if(!apps)return;
 const key='nexus-recent-pages-v1';
 const entry=apps.byLocation?.(location.href);
 let path=entry?.recent?entry.historyPath:null;
 // A cached pre-ORG-03 registry knows only root files.
 if(!apps.byLocation){
  try{
   const base=new URL('./',document.currentScript.src),url=new URL(location.href);
   const relative=url.origin===base.origin&&url.pathname.startsWith(base.pathname)?url.pathname.slice(base.pathname.length):null;
   if(relative&&!relative.includes('/')&&apps.recentLabel(relative))path=relative;
  }catch{}
 }
 if(!path)return;
 function legacyEntries(current,saved){
  const recent=new Map([[current.path,current]]);
  for(const entry of saved){
   if(!entry||!apps.recentLabel(entry.path)||!Number.isFinite(entry.time)||entry.time<0||entry.time>8640000000000000)continue;
   if(entry.time>(recent.get(entry.path)?.time??-1))recent.set(entry.path,{path:entry.path,time:entry.time});
  }
  return [...recent.values()].sort((a,b)=>b.time-a.time).slice(0,12);
 }
 function record(){
  try{
   const raw=JSON.parse(localStorage.getItem(key)||'[]');
   const saved=Array.isArray(raw)?raw:[];
   const current={path,time:Date.now()};
   const list=apps.recentEntries
    ?apps.recentEntries([current,...saved],12).map(({path,time})=>({path,time}))
    :legacyEntries(current,saved);
   localStorage.setItem(key,JSON.stringify(list));
  }catch{}
 }
 record();
 window.addEventListener('pageshow',event=>{if(event.persisted)record()});
})();
