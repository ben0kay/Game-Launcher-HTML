'use strict';
const MapData=(()=>{
 const BASE='https://raw.githubusercontent.com/ben0kay/Game-Launcher-HTML/news-data/';
 const cache=new Map(),pending=new Map();
 async function load(name,force=false){
  const previous=cache.get(name);
  if(!force&&previous&&Date.now()-previous.at<120000)return previous.value;
  if(pending.has(name))return pending.get(name);
  const promise=(async()=>{try{const res=await fetch(BASE+name+'.json?v='+Math.floor(Date.now()/120000),{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!res.ok)throw Error('HTTP '+res.status);const value=await res.json();cache.set(name,{at:Date.now(),value});return value}catch(e){if(previous)return {...previous.value,clientStale:true};throw e}finally{pending.delete(name)}})();
  pending.set(name,promise);return promise
 }
 return {load}
})();
