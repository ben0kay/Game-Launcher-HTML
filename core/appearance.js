'use strict';
// Early, browser-local appearance bootstrap. No network, accounts or app-data writes.
(function(root,factory){
 const settings=typeof module==='object'&&module.exports?require('./settings.js'):root.NexusSettings;
 const api=factory(settings);
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 root.NexusAppearance=api;
 const apply=()=>api.apply(root.document.documentElement,api.read(root),root.document.documentElement.dataset.nexusPage==='home');
 apply();
 root.addEventListener('storage',e=>{if(e.key===api.KEY||e.key===null)apply()});
})(typeof globalThis!=='undefined'?globalThis:this,function(S){
 const KEY='nexus-appearance-v1';
 const {themes,widgets}=S;
 const defaults=()=>S.defaults('appearance');
 const normalize=value=>S.normalize('appearance',value);
 const read=host=>S.read(host,'appearance');
 const save=(host,value)=>S.save(host,'appearance',value);
 const reset=host=>S.reset(host,'appearance');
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
