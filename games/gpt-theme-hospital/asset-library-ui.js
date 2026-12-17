'use strict';
(()=>{
 const A=HospitalAssets,L=HospitalAssetLibrary,S=HospitalScene,$=id=>document.getElementById(id);
 const dialog=$('asset-library'),grid=$('asset-library-grid'),query=$('asset-library-search'),filter=$('asset-library-filter'),rotate=$('asset-library-rotate'),prev=$('asset-library-prev'),next=$('asset-library-next'),status=$('asset-library-status');
 const pageSize=12,cacheLimit=24,cache=new Map();let page=0,rot=0,items=[],opener=null;
 function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
 function thumb(a){
  const key=a.id+'|'+rot;
  if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
  const c=element('canvas');c.width=240;c.height=144;c.setAttribute('role','img');c.setAttribute('aria-label',a.name+' model preview');
  S.preview(c,a,rot);cache.set(key,c);
  if(cache.size>cacheLimit){const first=cache.keys().next().value;cache.delete(first);}
  return c;
 }
 function card(a){
  const e=element('article',undefined,'asset-card'),isRoom=a.family==='room',isComponent=a.family==='component';
  const w=rot?a.h:a.w,h=rot?a.w:a.h,refs=L.references(a);
  e.append(thumb(a),element('strong',a.name),element('code',a.id),element('span',a.category+' · '+w+' × '+h+' tiles','asset-meta'));
  if(!isComponent)e.append(element('span',isRoom?'Base cost $'+a.cost.toLocaleString('en-CA'):'$'+a.cost.toLocaleString('en-CA'),'asset-cost'));
  if(isRoom)e.append(element('span','Min. '+(a.minArea||4)+' tiles'+(a.limit?' · Limit '+a.limit:''),'asset-meta'),element('span','Empty room preview · '+a.parts.length+' legacy parts','asset-meta'));
  else e.append(element('span',a.parts.length+' model parts','asset-meta'));
  if(a.family==='prop')e.append(element('span',a.rooms?'Rooms: '+a.rooms.map(id=>A.types[id]?.name||id).join(', '):'Rooms: unrestricted','asset-meta'));
  if(refs.recipes.length)e.append(element('span',(isRoom?'Legacy recipes: ':'Recipes: ')+refs.recipes.join(', '),'asset-meta'));
  if(refs.primitives.length)e.append(element('span','Primitives: '+refs.primitives.join(', '),'asset-meta'));
  return e;
 }
 function render(){
  const matches=L.search(items,filter.value,query.value),pages=Math.max(1,Math.ceil(matches.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));grid.replaceChildren();
  for(const a of matches.slice(page*pageSize,(page+1)*pageSize))grid.append(card(a));
  if(!matches.length)grid.append(element('p','No assets match your search.','asset-meta'));
  prev.disabled=page===0;next.disabled=page>=pages-1;
  status.textContent=matches.length+' results · Page '+(page+1)+' / '+pages;
  rotate.setAttribute('aria-pressed',String(!!rot));rotate.textContent=rot?'↻ Rotation: 90°':'↻ Rotation: 0°';
 }
 function open(){if(dialog.open)return;opener=$('asset-library-open');$('options').close();items=L.entries();page=0;rot=0;query.value='';filter.value='all';render();dialog.showModal();query.focus();}
 $('asset-library-open').addEventListener('click',open);
 $('asset-library-close').addEventListener('click',()=>dialog.close());
 query.addEventListener('input',()=>{page=0;render()});
 filter.addEventListener('change',()=>{page=0;render()});
 rotate.addEventListener('click',()=>{rot=1-rot;render()});
 prev.addEventListener('click',()=>{page--;render()});next.addEventListener('click',()=>{page++;render()});
 dialog.addEventListener('close',()=>{grid.replaceChildren();cache.clear();items=[];if(opener){$('options').showModal();opener.focus();opener=null;}});
})();
