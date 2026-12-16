'use strict';
// Local, dependency-free line icons. Category IDs, not editable names, select artwork.
// Unknown/custom categories inherit the closest mapped ancestor, or a folder.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskIcons=api})(globalThis,function(){
 const shapes=Object.freeze({
  grid:['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  monitor:['M3 4h18v13H3z M12 17v4 M8 21h8'],
  globe:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2c-6 5-6 15 0 20 M12 2c6 5 6 15 0 20'],
  phone:['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M11 19h2'],
  shield:['M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8 12l3 3 5-6'],
  window:['M3 4h18v16H3z M3 9h18 M6 6.5h.01 M9 6.5h.01'],
  printer:['M6 8V3h12v5 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11h1'],
  scanner:['M4 12l4-9h12l-4 9 M3 12h18v8H3z M6 16h5 M17 16h1'],
  speaker:['M3 9h4l5-5v16l-5-5H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14'],
  drive:['M5 3h14l3 12v5H2v-5z M2 15h20 M6 18h1 M10 18h1'],
  keyboard:['M2 5h20v14H2z M5 8h1 M9 8h1 M13 8h1 M17 8h1 M5 12h1 M9 12h1 M13 12h1 M17 12h1 M7 16h10'],
  mail:['M3 5h18v14H3z M3 6l9 7 9-7'],
  inbox:['M3 4h18v16H3z M3 14h5l2 3h4l2-3h5'],
  send:['M3 11L21 3l-7 18-4-7-7-3z M10 14L21 3'],
  user:['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 21v-3a8 8 0 0 1 16 0v3'],
  office:['M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z'],
  file:['M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6'],
  sheet:['M4 3h16v18H4z M4 8h16 M4 13h16 M4 17h16 M10 8v13 M15 8v13'],
  presentation:['M3 3h18v13H3z M12 16v5 M8 21l4-5 4 5 M7 12l3-4 3 2 4-4'],
  download:['M12 3v12 M8 11l4 4 4-4 M4 16v5h16v-5'],
  refresh:['M20 9a8 8 0 1 0 0 6 M20 3v6h-6'],
  cloud:['M7 19h11a4 4 0 0 0 0-8h-1a6 6 0 0 0-12-1 4.5 4.5 0 0 0 2 9z'],
  wifi:['M2 8a16 16 0 0 1 20 0 M5 12a11 11 0 0 1 14 0 M9 16a5 5 0 0 1 6 0 M12 20h.01'],
  router:['M3 13h18v7H3z M7 13V5 M17 13V5 M6 16.5h1 M10 16.5h1 M15 16.5h3'],
  link:['M10 8l3-3a4 4 0 0 1 6 6l-3 3 M14 16l-3 3a4 4 0 0 1-6-6l3-3 M9 15l6-6'],
  warning:['M12 3L22 21H2z M12 9v5 M12 17h.01'],
  lock:['M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2'],
  bug:['M7 8h10v8a5 5 0 0 1-10 0z M9 8V5l3-2 3 2v3 M12 9v12 M3 10l4 2 M3 17l4-2 M21 10l-4 2 M21 17l-4-2'],
  terminal:['M3 4h18v16H3z M6 8l4 4-4 4 M13 16h5'],
  star:['M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],
  folder:['M3 5h7l2 3h9v12H3z']
 });
 const groups={
  grid:[''],terminal:['@commands'],star:['command-favorite'],monitor:['hardware','displays'],globe:['networking','browsers','edge','chrome','firefox','websites'],phone:['mobile','android','iphone'],shield:['security'],window:['software','windows','macos'],printer:['printers','brother','canon','epson','hp','konica-minolta','kyocera','lexmark','oki','ricoh','samsung','sharp','xerox','zebra','printer-general','printer-offline','printer-queue','printer-jams','printer-quality','printer-ink'],scanner:['scanners'],speaker:['audio'],drive:['storage-devices'],keyboard:['peripherals'],mail:['email','outlook','thunderbird','windows-live-mail','gmail'],inbox:['email-send-receive'],send:['email-accounts'],user:['windows-accounts'],office:['microsoft-office'],file:['word'],sheet:['excel'],presentation:['powerpoint'],download:['office-install','printer-setup'],refresh:['windows-updates','windows-recovery'],cloud:['cloud'],wifi:['wifi','printer-network'],router:['routers'],link:['dns'],warning:['internet-offline'],lock:['vpn','account-security'],bug:['malware']
 };
 const mapping=new Map(Object.entries(groups).flatMap(([name,ids])=>ids.map(id=>[id,name])));
 function resolve(id,ancestors=[]){return mapping.get(id)??ancestors.slice().reverse().map(c=>mapping.get(c.id)).find(Boolean)??'folder'}
 function create(doc,id,ancestors=[]){
  const ns='http://www.w3.org/2000/svg',name=resolve(id,ancestors),svg=doc.createElementNS(ns,'svg');
  for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'codex-category-icon','data-icon':name}))svg.setAttribute(key,value);
  for(const d of shapes[name]){const path=doc.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path)}
  return svg;
 }
 return Object.freeze({resolve,create});
});
