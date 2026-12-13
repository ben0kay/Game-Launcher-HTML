'use strict';
(function(R){
 function create(actions){
  const el=id=>document.getElementById(id),menu=el('menu'),notes=el('release-notes'),start=el('start'),load=el('loading'),hud=el('hud');
  el('menu-version').textContent='v'+R.config.version;
  for(const item of R.releases){
   const article=document.createElement('article'),heading=document.createElement('h3'),date=document.createElement('small'),list=document.createElement('ul');
   heading.textContent='v'+item.version+' — '+item.title;date.textContent=item.date;
   for(const line of item.notes){const li=document.createElement('li');li.textContent=line;list.append(li);}
   article.append(heading,date,list);notes.append(article);
  }
  start.addEventListener('click',actions.start);
  el('return-menu').addEventListener('click',actions.menu);
  el('cancel-loading').addEventListener('click',actions.menu);
  el('show-notes').addEventListener('click',()=>{notes.hidden=!notes.hidden;el('show-notes').setAttribute('aria-expanded',String(!notes.hidden));});
  let lastProgress='';
  function progress(done,total){
   const value=total?Math.round(done/total*100):0,key=done+'/'+total;
   if(key===lastProgress)return;lastProgress=key;
   el('load-progress').value=value;el('load-text').textContent=total?'Loading terrain · '+done+' / '+total+' chunks ('+value+'%)':'Preparing graphics…';
  }
  function mode(state,message=''){
   menu.hidden=state!=='menu';load.hidden=state!=='loading';hud.hidden=state!=='playing';
   el('menu-error').hidden=!message;el('menu-error').textContent=message;
   if(state==='menu'){start.focus();lastProgress='';}
   if(state==='loading'){progress(0,0);el('cancel-loading').focus();}
   if(state==='playing')el('view').focus();
  }
  return {mode,progress,disable(message){start.disabled=true;mode('menu',message);}};
 }
 R.menu={create};
})(globalThis.Rail);
