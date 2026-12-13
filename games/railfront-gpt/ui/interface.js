'use strict';
(function(R){
 function create(wake){
  const el=id=>document.getElementById(id),settings={invert:true,quality:1};
  try{const p=JSON.parse(localStorage.getItem('railfront-settings-v1')||'{}');if(typeof p.invert==='boolean')settings.invert=p.invert;if([.65,.82,1].includes(p.quality))settings.quality=p.quality;}catch{}
  el('invert').checked=settings.invert;el('quality').value=String(settings.quality);
  function change(){settings.invert=el('invert').checked;settings.quality=Number(el('quality').value);try{localStorage.setItem('railfront-settings-v1',JSON.stringify(settings));}catch{}wake();}
  el('invert').addEventListener('change',change);el('quality').addEventListener('change',change);
  el('fullscreen').addEventListener('click',()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>{});}catch{}});
  el('version').textContent='v'+R.config.version;
  let previous='';
  return {settings,status:s=>el('hint').textContent=s,error:s=>{el('error').hidden=false;el('error').textContent=s;},clear:()=>{el('error').hidden=true;},stats(s){const next=s.loaded+'/'+s.target+' chunks · '+s.triangles.toLocaleString()+' tris · '+s.drawCalls+' draws · '+(s.bytes/1048576).toFixed(1)+' MiB · LOD '+s.lods.join('/')+' · v'+R.config.version;if(next!==previous){previous=next;el('stats').textContent=next;}}};
 }
 R.ui={create};
})(globalThis.Rail);
