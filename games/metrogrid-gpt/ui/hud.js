'use strict';
const MetroUI=(()=>{
 const $=id=>document.getElementById(id);
 function bind(actions){
  const categories=$('categories'),tools=$('tools');let category=null;
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;};
  const choose=id=>{actions.select(id);for(const b of tools.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));$('pan').setAttribute('aria-pressed',String(!id));};
  function open(id){category=id;for(const b of categories.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));tools.replaceChildren();for(const t of MetroConfig.roadTypes.filter(t=>t.category===category&&t.buildable)){const b=button(t.label,()=>choose(t.id));b.dataset.id=t.id;b.title=t.lanesForward+' forward / '+t.lanesBackward+' reverse · '+t.speedKph+' km/h';b.setAttribute('aria-pressed','false');tools.append(b);}choose(null);}
  for(const c of MetroConfig.categories.filter(c=>MetroConfig.roadTypes.some(t=>t.category===c.id&&t.buildable))){const b=button(c.label,()=>open(c.id));b.dataset.id=c.id;b.setAttribute('aria-pressed','false');categories.append(b);}
  $('pan').addEventListener('click',()=>choose(null));$('menu-button').addEventListener('click',actions.menu);$('start').addEventListener('click',actions.start);$('zoom-in').addEventListener('click',()=>actions.zoom(1.25));$('zoom-out').addEventListener('click',()=>actions.zoom(.8));
  $('version').textContent=MetroReleases[0].version;$('release-note').textContent=MetroReleases[0].notes;
  return {screen(active){$('menu').hidden=active;$('game').hidden=!active;if(active){$('canvas').focus();}else{$('start').focus();}},reset(){choose(null);},status(text){if($('status').textContent!==text)$('status').textContent=text;},count(n){$('count').textContent=(n*MetroConfig.map.cellMetres/1000).toFixed(2)+' km of road';},error(message){$('error').textContent=message;}};
 }
 return {bind};
})();
