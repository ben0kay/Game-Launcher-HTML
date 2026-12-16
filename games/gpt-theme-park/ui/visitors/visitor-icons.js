'use strict';
// Shared vector artwork. Every consumer uses the same 24-unit SVG, created
// only when a displayed thought or memory changes. No per-guest SVG storage.
const ParkVisitorIcons=(()=>{
 const T=typeof ParkVisitorThoughts!=='undefined'?ParkVisitorThoughts:require('../../simulation/visitors/thought-definitions.js');
 const ns='http://www.w3.org/2000/svg';
 const art=Object.freeze({
  'sick-face':['M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20','M6.5 8l3 2m8-2-3 2M8 16q2-3 4 0t4 0'],
  'staff-first-aid':['M3 7h18v14H3zM8 7V4h8v3','M12 10v8m-4-4h8'],
  'staff-stretcher':['M2 15h20M4 15v4m16-4v4M3 19h18','M6 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 12h8l3 3'],
  'staff-mop':['M17 2L9 15m-2 0h5l4 6H3l4-6zm0 3-1 3m5-3 1 3'],
  'staff-broom':['M16 2l-6 12M7 12l6 3-2 6-9-4z','M6 16l-2 3m5-2-2 3'],
  'staff-bin':['M4 6h16M9 3h6l1 3M6 6l1 15h10l1-15M10 10v7m4-7v7'],
  'staff-waste':['M9 3h6l-2 4c4 4 7 7 7 11 0 2-2 3-8 3s-8-1-8-3c0-4 3-7 7-11z','M9 7h6'],
  'staff-radio':['M8 7h8v14H8zM10 7V2m0 9h4m-4 3h4m-4 4h4','M18 4q4 3 0 6'],
  'staff-shield':['M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z'],
  'staff-shield-check':['M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z','M8 12l3 3 5-6'],
  'medical-cross':['M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
  // Generic injured leg with a bandage/cast, shared by all medical severities.
  'injured-leg':['M8 2h6l-1 7 2 5-1 4 5 1a2 2 0 0 1 1 3H10l-2-3 1-5-3-5z','M7 8l6-1m-5 4 6-2m-5 5 6-2m-6 5 5-2'],
  'price-high':['M3 4h8l10 10-7 7L3 10V4zM7 7h.1','M13 9v4m0 3h.1'],
  'price-good':['M3 4h8l10 10-7 7L3 10V4zM7 7h.1','M10 13l3 3 4-5'],
  coaster:['M2 19h20M4 19V9m7 10v-6m7 6v-9M2 9c4 0 5 5 9 5s5-8 11-8','M4 6h4l2 3-3 2-3-3z','M17 3v4m-2-2h4'],
  meal:['M4 3v6a3 3 0 0 0 6 0V3M7 3v18M15 3v9h4V3c-3 2-4 5-4 9m4 0v9','M11 16l2 2 3-3'],
  'burger-check':['M3 10h18c0-5-4-7-9-7s-9 2-9 7zm-1 4h20M3 18h9m-9-4v4m18-4v2','M14 19l2 2 5-5'],
  burger:['M3 10h18c0-5-4-7-9-7s-9 2-9 7zM2 14h20M3 18h18v-4H3z','M8 6h.1m4-1h.1m4 1h.1'],
  'cup-check':['M4 7h15l-2 14H6L4 7zM2 7h19M11 7l2-5h5','M9 13l2 2 5-5'],
  drop:['M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z','M8 15c0 2 1 3 3 4'],
  toilet:['M3 3h6v9H3zM3 12h17v2c0 3-3 6-7 6H9l-2-3M10 20v2h7','M10 10h10'],
  'toilet-check':['M3 3h6v9H3zM3 12h17v2c0 3-3 6-7 6H9l-2-3M10 20v2h7','M13 5l2 2 5-5'],
  bag:['M5 7h14l2 14H3L5 7zM9 8V6a3 3 0 0 1 6 0v2','M8 14l3 3 5-5'],
  trophy:['M7 3h10v7a5 5 0 0 1-10 0V3zM7 5H3v2c0 3 2 5 5 5m9-7h4v2c0 3-2 5-5 5M12 15v5m-5 1h10'],
  bench:['M3 5h18v6H3zM2 15h20M5 11v10m14-10v10M4 15v-2m16 2v-2','M8 3v2m8-2v2'],
  game:['M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0','M12 12l7-9m-3 0h3v3'],
  battery:['M3 7h17v10H3zM22 10v4','M6 10v4'],
  bored:['M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 9h.1m8 0h.1M8 15h8'],
  sad:['M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 9h.1m8 0h.1M8 17q4-5 8 0'],
  'store-off':['M3 10h18l-2-6H5l-2 6zm2 0v10h14V10M9 20v-5h6v5','M3 3l18 18'],
  'ride-off':['M3 19h18M5 19V8m7 11v-7m7 7V8M3 8q4 0 8 4t10-4','M3 3l18 18'],
  'queue-full':['M5 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m10 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 16v-2a4 4 0 0 1 8 0v2m2 0v-2a4 4 0 0 1 8 0v2M3 20h18'],
  'queue-left':['M5 4h10M10 2v2M10 7a7 7 0 1 0 7 7M10 9v5l3 2','M20 3l-5 5m0-5l5 5'],
  'need-miss':['M12 3l10 18H2L12 3zM12 9v5m0 3h.1'],
  'service-check':['M4 6h16v12H4zM7 3v3m10-3v3','M8 12l3 3 5-5']
 });
 const memoryOnly=Object.freeze({
  queueAbandoned:Object.freeze({art:'queue-left',tone:'negative',label:'Abandoned a queue',icon:'☹'}),
  rest:Object.freeze({art:'bench',tone:'positive',label:'Completed a rest',icon:'☺'}),
  carnival:Object.freeze({art:'game',tone:'positive',label:'Played a carnival game',icon:'☺'}),
  needMiss:Object.freeze({art:'need-miss',tone:'negative',label:'Unmet need',icon:'☹'}),
  service:Object.freeze({art:'service-check',tone:'positive',label:'Completed a service',icon:'☺'})
 });
 const memoryThoughts={tooExpensive:'tooExpensive',goodValue:'goodValue',ride:'enjoyed',queueFull:'queueFull',toilet:'toiletRelieved',carnivalWin:'carnivalWin',serviceUnavailable:'shopBusy'};
 function experienceInfo(entry){return T.thoughts[entry.thoughtId]??T.thoughts[memoryThoughts[entry.kind]]??memoryOnly[entry.kind]??{art:entry.emotion==='negative'?'sad':'service-check',tone:entry.emotion,icon:entry.emotion==='negative'?'☹':'☺'}}
 const overhead=info=>!!info&&info.overhead!==false;
 function paint(node,info,doc){
  const key=(info?.art??info?.icon??'')+'|'+(info?.tone??info?.color??'');
  if(node.dataset.iconKey===key)return;
  node.dataset.iconKey=key;node.dataset.tone=info?.tone??'';
  if(info?.art&&Object.hasOwn(art,info.art)&&doc.createElementNS){
   const svg=doc.createElementNS(ns,'svg');svg.setAttribute('class','visitor-icon-svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2.1');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
   for(const d of art[info.art]){const path=doc.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path)}
   node.replaceChildren(svg);return true;
  }else node.textContent=info?.icon??'';
 }
 function thoughtLabel(node,info,doc){
  const key=(info?.label??'')+'|'+(info?.art??info?.icon??'')+'|'+(info?.tone??'');
  if(node.dataset.labelKey===key)return;
  node.dataset.labelKey=key;
  const label=doc.createElement('span');label.textContent=info?.label??'';
  if(info?.overhead===false){node.replaceChildren(label);return}
  const glyph=doc.createElement('span');glyph.className='visitor-icon-inline';glyph.setAttribute('aria-hidden','true');paint(glyph,info,doc);node.replaceChildren(glyph,label);
 }
 return {art,memoryOnly,experienceInfo,overhead,paint,thoughtLabel};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorIcons;
