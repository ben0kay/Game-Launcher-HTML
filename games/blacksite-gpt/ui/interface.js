'use strict';
(function(B){
const $=id=>document.getElementById(id);
function create(){
 const menu=$('menu'),hud=$('hud'),start=$('start'),invert=$('invert'),quality=$('quality'),ammo=$('ammo'),fps=$('fps'),hint=$('hint'),error=$('error');let lastAmmo='';
 try{const saved=JSON.parse(localStorage.getItem('blacksite-settings-v1')||'{}');if(typeof saved.invert==='boolean')invert.checked=saved.invert;if(['.7','1','1.25'].includes(saved.quality))quality.value=saved.quality;}catch{}
 function save(){try{localStorage.setItem('blacksite-settings-v1',JSON.stringify({invert:invert.checked,quality:quality.value}));}catch{}}
 invert.addEventListener('change',save);quality.addEventListener('change',save);
 function tab(news){$('play-tab').setAttribute('aria-pressed',String(!news));$('news-tab').setAttribute('aria-pressed',String(news));$('play-panel').hidden=news;$('news-panel').hidden=!news;}
 $('play-tab').onclick=()=>tab(false);$('news-tab').onclick=()=>tab(true);
 for(const release of B.releases){const h=document.createElement('h2');h.textContent='v'+release.version+' — '+release.title;const date=document.createElement('p');date.className='eyebrow';date.textContent=release.date;const ul=document.createElement('ul');for(const note of release.notes){const li=document.createElement('li');li.textContent=note;ul.append(li);}$('releases').append(h,date,ul);}
 return {start,pause:$('pause'),invert:()=>invert.checked,quality:()=>Number(quality.value),show(active){menu.hidden=active;hud.hidden=!active;if(!active){tab(false);start.textContent='Resume facility';}},hint(locked){hint.textContent=locked?'':'Drag to look · Click to fire / capture mouse';},error(s){error.textContent=s;},update(p){const s=p.reload>0?'RELOADING':p.ammo+' / ∞';if(s!==lastAmmo){ammo.textContent=s;lastAmmo=s;}},fps(n,t){fps.textContent=Math.round(n)+' FPS · '+t+' tris';}};
}
B.ui={create};
})(Blacksite);
