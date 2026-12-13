'use strict';
(function(R){
 function create(wake,selectCamera){
  const el=id=>document.getElementById(id),settings={invert:true,quality:1};
  try{const p=JSON.parse(localStorage.getItem('railfront-settings-v1')||'{}');if(typeof p.invert==='boolean')settings.invert=p.invert;if([.65,.82,1].includes(p.quality))settings.quality=p.quality;}catch{}
  el('invert').checked=settings.invert;el('quality').value=String(settings.quality);
  function change(){settings.invert=el('invert').checked;settings.quality=Number(el('quality').value);try{localStorage.setItem('railfront-settings-v1',JSON.stringify(settings));}catch{}wake();}
  el('invert').addEventListener('change',change);el('quality').addEventListener('change',change);
  el('fullscreen').addEventListener('click',()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>{});}catch{}});
  el('version').textContent='v'+R.config.version;
  const cameraButtons=[...document.querySelectorAll('[data-camera]')];
  for(const b of cameraButtons)b.addEventListener('click',()=>selectCamera(b.dataset.camera));
  function camera(mode){for(const b of cameraButtons)b.setAttribute('aria-pressed',String(b.dataset.camera===mode));}
  let previous='',trainPrevious='';
  return {settings,camera,status(s){if(el('hint').textContent!==s)el('hint').textContent=s;},train(t){const speed=Math.round(t.speed*3.6),engine=t.engine==='off'?'STEAM CLOSED':t.engine==='starting'?'OPENING STEAM':'STEAM READY';const detail='Regulator '+t.throttle+'/8 · Brake '+Math.round(t.brake*100)+'% · '+Math.round(t.distance)+' m · Grade '+(R.train.pose(t).grade*100).toFixed(2)+'%';const next=engine+speed+detail+t.endProtection;if(next===trainPrevious)return;trainPrevious=next;el('train-mode').textContent='MAIN LINE · '+engine+(t.endProtection?' · END PROTECTION':'');el('speed-value').textContent=speed;el('train-controls').textContent=detail;},error:s=>{el('error').hidden=false;el('error').textContent=s;},clear:()=>{el('error').hidden=true;},stats(s){const next=s.loaded+'/'+s.target+' chunks · '+s.triangles.toLocaleString()+' tris · '+s.drawCalls+' draws · '+(s.bytes/1048576).toFixed(1)+' MiB · LOD '+s.lods.join('/')+' · v'+R.config.version;if(next!==previous){previous=next;el('stats').textContent=next;}}};
 }
 R.ui={create};
})(globalThis.Rail);
