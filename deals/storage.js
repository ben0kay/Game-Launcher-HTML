'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./model.js'):root.NexusDealsModel);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusDealsStorage=api})(globalThis,function(M){
 const key='nexus-deals-personal-v1';
 function normalize(v){const coupons=Array.isArray(v?.coupons)?v.coupons.slice(0,200).map(M.coupon).filter(Boolean):[],sources=Array.isArray(v?.sources)?v.sources.filter(x=>typeof x==='string').slice(0,100):[],deals=Array.isArray(v?.deals)?v.deals.slice(0,200).map(M.normalize).filter(Boolean):[];return {version:1,coupons:[...new Map(coupons.map(c=>[c.id,c])).values()],sources:[...new Set(sources)],deals:[...new Map(deals.map(d=>[d.id,d])).values()]}}
 function read(host){try{const raw=JSON.parse(host.localStorage.getItem(key));return normalize(raw?.version===1?raw:null)}catch{return normalize(null)}}
 function save(host,data){try{host.localStorage.setItem(key,JSON.stringify(normalize(data)));return true}catch{return false}}
 return Object.freeze({key,read,save,normalize})
});
