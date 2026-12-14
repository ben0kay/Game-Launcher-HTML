'use strict';
(function(B){
const $=id=>document.getElementById(id);
function create(){
 const menu=$('menu'),hud=$('hud'),start=$('start'),invert=$('invert'),flicker=$('flicker'),quality=$('quality'),ammo=$('ammo'),fps=$('fps'),hint=$('hint'),error=$('error'),health=$('health'),status=$('enemy-status'),damage=$('damage-flash'),defeat=$('defeat-note');let lastAmmo=-1,lastReload=false,lastHealth=-1,lastEnemy='',lastHurt=-1;
 try{const saved=JSON.parse(localStorage.getItem('blacksite-settings-v1')||'{}');if(typeof saved.flicker==='boolean')flicker.checked=saved.flicker;if(typeof saved.invert==='boolean')invert.checked=saved.invert;if(['.7','1','1.25'].includes(saved.quality))quality.value=saved.quality;}catch{}
 function save(){try{localStorage.setItem('blacksite-settings-v1',JSON.stringify({invert:invert.checked,flicker:flicker.checked,quality:quality.value}));}catch{}}
 invert.addEventListener('change',save);flicker.addEventListener('change',save);quality.addEventListener('change',save);
 function tab(news){$('play-tab').setAttribute('aria-pressed',String(!news));$('news-tab').setAttribute('aria-pressed',String(news));$('play-panel').hidden=news;$('news-panel').hidden=!news;}
 $('play-tab').onclick=()=>tab(false);$('news-tab').onclick=()=>tab(true);
 for(const release of B.releases){const h=document.createElement('h2');h.textContent='v'+release.version+' — '+release.title;const date=document.createElement('p');date.className='eyebrow';date.textContent=release.date;const ul=document.createElement('ul');for(const note of release.notes){const li=document.createElement('li');li.textContent=note;ul.append(li);}$('releases').append(h,date,ul);}
 return {start,qualityControl:quality,flickerControl:flicker,flicker:()=>flicker.checked,pause:$('pause'),invert:()=>invert.checked,quality:()=>Number(quality.value),show(active){menu.hidden=active;hud.hidden=!active;if(!active){tab(false);start.textContent='Resume facility';}},hint(locked){hint.textContent=locked?'':'Drag to look · Click to fire / capture mouse';},error(s){error.textContent=s;},defeated(on){defeat.hidden=!on;if(on)start.textContent='Retry facility';},update(p,e){if(p.health!==lastHealth){health.textContent=p.health;lastHealth=p.health;}const label=e.health>0?'HOSTILE GUARD':'SECTOR CLEAR';if(label!==lastEnemy){status.textContent=label;lastEnemy=label;}if(p.hurt!==lastHurt){damage.style.opacity=String(p.hurt/.24*.52);lastHurt=p.hurt;}const reloading=p.reload>0;if(p.ammo!==lastAmmo||reloading!==lastReload){ammo.textContent=reloading?'RELOADING':p.ammo+' / ∞';lastAmmo=p.ammo;lastReload=reloading;}},fps(n,t){fps.textContent=Math.round(n)+' FPS · '+t+' tris';},idle(){if(fps.textContent!=='IDLE · scene cached')fps.textContent='IDLE · scene cached';}};
}
B.ui={create};
})(Blacksite);
