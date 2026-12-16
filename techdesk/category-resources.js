'use strict';
// Curated manufacturer entry points, keyed by stable category IDs. No fetching or downloads.
// Canada English pages checked 2026-12-16. Future TECH-04 device records can reuse these IDs.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskResources=api})(globalThis,function(){
 const manufacturers=Object.freeze([
  Object.freeze({id:'brother',name:'Brother',url:'https://support.brother.com/g/b/countrytop.aspx?c=ca&lang=en'}),
  Object.freeze({id:'canon',name:'Canon',url:'https://support.canon.ca/'}),
  Object.freeze({id:'epson',name:'Epson',url:'https://epson.ca/Support/Printers/sh/s1'}),
  Object.freeze({id:'hp',name:'HP',url:'https://support.hp.com/ca-en/drivers/printers'})
 ]);
 const byId=new Map(manufacturers.map(item=>[item.id,item]));
 function forCategory(path){
  for(let i=path.length-1;i>=0;i--){const item=byId.get(path[i].id);if(item)return [item]}
  return path.some(c=>c.id==='printers')?manufacturers.slice():[];
 }
 return Object.freeze({manufacturers,forCategory});
});
