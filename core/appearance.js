'use strict';
// Early, browser-local appearance bootstrap. No network, accounts or app-data writes.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 root.NexusAppearance=api;
 const apply=()=>api.apply(root.document.documentElement,api.read(root),root.document.documentElement.dataset.nexusPage==='home');
 apply();
 root.addEventListener('storage',e=>{if(e.key===api.KEY||e.key===null)apply()});
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const KEY='nexus-appearance-v1';
 const themes=Object.freeze({classic:'Nexus Classic',midnight:'Midnight',tactical:'Tactical',light:'Light'});
 const widgets=Object.freeze({quick:'Quick launch',updates:"What's New",agenda:'Coming up',news:'Latest headlines',ai:'AI Intelligence',watch:'Watchlist',grocery:'Grocery list',recent:'Recently visited'});
 const defaults=()=>({version:1,theme:'classic',homeTheme:'inherit',density:'standard',width:'standard',hidden:[]});
 const has=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k);
 function normalize(value){
  const d=defaults();if(!value||typeof value!=='object'||value.version!==1)return d;
  if(has(themes,value.theme))d.theme=value.theme;
  if(value.homeTheme==='inherit'||has(themes,value.homeTheme))d.homeTheme=value.homeTheme;
  if(['standard','compact','comfortable'].includes(value.density))d.density=value.density;
  if(['standard','wide','narrow'].includes(value.width))d.width=value.width;
  if(Array.isArray(value.hidden))d.hidden=Object.keys(widgets).filter(k=>value.hidden.includes(k));
  return d;
 }
 function read(host){
  try{return normalize(JSON.parse(host.localStorage.getItem(KEY)))}catch{return defaults()}
 }
 function save(host,value){
  const next=normalize(value);try{host.localStorage.setItem(KEY,JSON.stringify(next));return {ok:true,value:next}}catch{return {ok:false,value:next}}
 }
 function reset(host){try{host.localStorage.removeItem(KEY);return {ok:true,value:defaults()}}catch{return {ok:false,value:defaults()}}}
 function effective(value,home=false){const s=normalize(value);return home&&s.homeTheme!=='inherit'?s.homeTheme:s.theme}
 function apply(element,value,home=false){
  const s=normalize(value),theme=effective(s,home);
  if(theme==='classic')delete element.dataset.nexusTheme;else element.dataset.nexusTheme=theme;
  if(home&&s.density!=='standard')element.dataset.nexusHomeDensity=s.density;else delete element.dataset.nexusHomeDensity;
  if(home&&s.width!=='standard')element.dataset.nexusHomeWidth=s.width;else delete element.dataset.nexusHomeWidth;
  for(const k of Object.keys(widgets)){
   const attr='data-nexus-hide-'+k;if(home&&s.hidden.includes(k))element.setAttribute(attr,'');else element.removeAttribute(attr);
  }
  if(home&&['agenda','news','ai','watch','grocery','recent'].every(k=>s.hidden.includes(k)))element.setAttribute('data-nexus-hide-glance','');else element.removeAttribute('data-nexus-hide-glance');
  return s;
 }
 return Object.freeze({KEY,themes,widgets,defaults,normalize,read,save,reset,effective,apply});
});
