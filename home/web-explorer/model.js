'use strict';
(function(root){
 const categories=Object.freeze([['live-maps','Live Maps'],['science','Science & Space'],['github','GitHub Projects'],['websites','Interesting Websites'],['ai','AI & Technology'],['games','Game Development'],['utilities','Utilities'],['other','Uncategorized']].map(([id,label])=>Object.freeze({id,label})));
 function safeURL(value,source=false){
  if(typeof value!=='string'||value.length>2048||!/^https?:\/\//i.test(value)||/[\x00-\x20\x7f]/.test(value))return '';
  try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol)||u.username||u.password||!u.hostname)return '';
   if(source&&(u.protocol!=='https:'||u.hostname!=='github.com'||u.port||u.pathname.split('/').filter(Boolean).length<2))return '';
   return value;
  }catch{return ''}
 }
 const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
 function normalize(x){
  if(!x||typeof x!=='object'||!/^[a-z0-9][a-z0-9-]{0,100}$/.test(x.id||''))return null;
  const name=clean(x.name,100),url=safeURL(x.url),source=x.source?safeURL(x.source,true):'';
  if(!name||!url||(x.source&&!source)||!categories.some(c=>c.id===x.category))return null;
  return {id:x.id,name,url,source,category:x.category,description:clean(x.description,300),tags:[...new Set((Array.isArray(x.tags)?x.tags:[]).map(v=>clean(v,30)).filter(Boolean))].slice(0,12)};
 }
 function state(raw,curated){
  const data=raw&&typeof raw==='object'?raw:{},used=new Set(curated.map(x=>x.id)),personal=[];
  for(const x of Array.isArray(data.personal)?data.personal.slice(0,500):[]){const row=normalize(x);if(row&&row.id.startsWith('local-')&&!used.has(row.id)){used.add(row.id);personal.push(row)}}
  const ids=values=>[...new Set((Array.isArray(values)?values:[]).filter(id=>used.has(id)))];
  return {personal,favorites:ids(data.favorites),recent:ids(data.recent).slice(0,30),layout:data.layout==='compact'?'compact':'cards'};
 }
 function filter(items,selection,query,s){
  const words=String(query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
  let rows=items.filter(x=>{
   if(selection==='favorites'&&!s.favorites.includes(x.id)||selection==='recent'&&!s.recent.includes(x.id))return false;
   if(selection==='github'&&!x.source&&x.category!=='github')return false;
   if(!['all','favorites','recent','github'].includes(selection)&&x.category!==selection)return false;
   const hay=[x.name,x.description,x.url,x.source,categories.find(c=>c.id===x.category)?.label,...x.tags].join(' ').toLowerCase();
   return words.every(word=>hay.includes(word));
  });
  if(selection==='recent')rows.sort((a,b)=>s.recent.indexOf(a.id)-s.recent.indexOf(b.id));
  return rows;
 }
 const api=Object.freeze({categories,safeURL,normalize,state,filter});if(typeof module==='object'&&module.exports)module.exports=api;else root.WebExplorerModel=api;
})(globalThis);
