'use strict';
// Curated manufacturer entry points, keyed by stable category IDs. No fetching or downloads.
// Official Canadian or North American support entry points checked 2026-12-16. Future TECH-04 device records can reuse these IDs.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskResources=api})(globalThis,function(){
 const manufacturers=Object.freeze([
  Object.freeze({"id":"brother","name":"Brother","url":"https://support.brother.com/g/b/countrytop.aspx?c=ca&lang=en"}),
  Object.freeze({"id":"canon","name":"Canon","url":"https://support.canon.ca/"}),
  Object.freeze({"id":"epson","name":"Epson","url":"https://epson.ca/Support/Printers/sh/s1"}),
  Object.freeze({"id":"hp","name":"HP","url":"https://support.hp.com/ca-en/drivers/printers"}),
  Object.freeze({"id":"konica-minolta","name":"Konica Minolta","url":"https://konicaminolta.ca/wps/portal/bca/business/support"}),
  Object.freeze({"id":"kyocera","name":"Kyocera","url":"https://www.kyoceradocumentsolutions.ca/en/support/downloads.html"}),
  Object.freeze({"id":"lexmark","name":"Lexmark","url":"https://support.lexmark.com/en_ca/drivers-downloads.html"}),
  Object.freeze({"id":"oki","name":"OKI","url":"https://www.oki.com/us/printing/support/drivers-and-utilities/","note":"Legacy North American printer support"}),
  Object.freeze({"id":"ricoh","name":"Ricoh","url":"https://www.ricoh.ca/en-CA/support-and-download"}),
  Object.freeze({"id":"samsung","name":"Samsung","url":"https://support.hp.com/ca-en/drivers/printers","note":"Legacy Samsung printer drivers via HP"}),
  Object.freeze({"id":"sharp","name":"Sharp","url":"https://sharp.ca/en/downloads/"}),
  Object.freeze({"id":"xerox","name":"Xerox","url":"https://www.support.xerox.com/en-ca"}),
  Object.freeze({"id":"zebra","name":"Zebra","url":"https://www.zebra.com/us/en/support-downloads/printers.html","note":"Label and specialty printers; North American support"})
 ]);
 const byId=new Map(manufacturers.map(item=>[item.id,item]));
 function forCategory(path){
  for(let i=path.length-1;i>=0;i--){const item=byId.get(path[i].id);if(item)return [item]}
  return path.some(c=>c.id==='printers')?manufacturers.slice():[];
 }
 return Object.freeze({manufacturers,forCategory});
});
