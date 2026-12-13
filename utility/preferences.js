'use strict';
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./catalogue.js'));
 else root.NexusUtilityPreferences=factory(root.NexusUtilityCatalogue);
})(globalThis,function preferencesFactory(catalogue){
 const key='nexus-utility-launcher-v1',maxRecent=12;
 function normalize(value){
  const p=value?.version===1?value:{};
  const ids=(list,limit)=>Array.isArray(list)?[...new Set(list.filter(id=>typeof id==='string'&&catalogue.get(id)))].slice(0,limit):[];
  return {version:1,category:catalogue.category(p.category)?p.category:'all',view:['all','favourites','recent'].includes(p.view)?p.view:'all',favourites:ids(p.favourites,catalogue.tools.length),recent:ids(p.recent,maxRecent)};
 }
 function read(host){try{return normalize(JSON.parse(host.localStorage.getItem(key)))}catch{return normalize(null)}}
 function save(host,value){const next=normalize(value);try{host.localStorage.setItem(key,JSON.stringify(next));return {value:next,ok:true}}catch{return {value:next,ok:false}}}
 function toggle(value,id){const p=normalize(value);if(!catalogue.get(id))return p;return {...p,favourites:p.favourites.includes(id)?p.favourites.filter(x=>x!==id):[...p.favourites,id]}}
 function opened(value,id){const p=normalize(value);return catalogue.get(id)?{...p,recent:[id,...p.recent.filter(x=>x!==id)].slice(0,maxRecent)}:p}
 return Object.freeze({key,maxRecent,normalize,read,save,toggle,opened});
});
