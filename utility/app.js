'use strict';
(function(){
 const catalog=NexusUtilityCatalogue,prefs=NexusUtilityPreferences,ui=NexusUI;
 const modules=NexusUtilityLoader.create(path=>NexusUtilityLoader.browserRequest(document,path));
 window.NexusUtilityModules=modules;
 const $=id=>document.getElementById(id);
 const launcher=$('utility-launcher'),grid=$('utility-grid'),search=$('utility-search'),category=$('utility-category'),views=$('utility-views'),count=$('utility-count'),notice=$('utility-notice');
 const workspace=$('utility-workspace'),title=$('utility-workspace-title'),meta=$('utility-workspace-meta'),body=$('utility-workspace-body'),close=$('utility-close');
 let state=prefs.read(window),active=null,generation=0,dispose=null;
 function save(next){const result=prefs.save(window,next);state=result.value;notice.textContent=result.ok?'':'Device storage is unavailable; changes will last for this page only.'}
 function render(focus){
  const tools=catalog.select({...state,query:search.value});
  category.value=state.category;
  ui.setPressed([...views.querySelectorAll('button')],views.querySelector('[data-view="'+state.view+'"]'));
  grid.replaceChildren();
  for(const tool of tools){
   const c=catalog.category(tool.category),card=ui.element('article',undefined,'utility-card');
   const open=ui.button('',()=>openTool(tool.id),undefined);open.className='utility-open';open.dataset.open=tool.id;
   const icon=ui.element('span',c.icon,'utility-icon');icon.setAttribute('aria-hidden','true');
   open.append(icon,ui.element('strong',tool.name),ui.element('small',tool.status==='planned'?'Planned · '+c.name:c.name));
   const description=ui.element('p',tool.description);card.append(open,description);
   const favourite=state.favourites.includes(tool.id);
   const star=ui.button(favourite?'★':'☆',()=>{save(prefs.toggle(state,tool.id));render({kind:'favourite',id:tool.id})},'Favourite '+tool.name);star.className='utility-star';star.dataset.favourite=tool.id;star.setAttribute('aria-pressed',String(favourite));star.title=favourite?'Remove from favourites':'Add to favourites';card.append(star);grid.append(card);
  }
  count.textContent=tools.length+' '+(tools.length===1?'tool':'tools')+(state.view==='recent'?' · recently opened':'');
  if(!tools.length)grid.append(ui.element('p',state.view==='favourites'&&!state.favourites.length?'Star a tool to add it to your favourites.':state.view==='recent'&&!state.recent.length?'Open a tool to see it here.':'No matching tools. Try another search or category.','utility-empty'));
  if(focus){const target=grid.querySelector('[data-'+focus.kind+'="'+focus.id+'"]');(target||search).focus()}
 }
 function cleanup(){if(dispose){const fn=dispose;dispose=null;try{fn()}catch(error){console.error('Utility cleanup failed',error)}}body.replaceChildren()}
 async function openTool(id){
  const tool=catalog.get(id);if(!tool)return;
  const token=++generation;cleanup();active=id;
  save(prefs.opened(state,id));render();launcher.hidden=true;workspace.hidden=false;
  title.textContent=tool.name;meta.textContent=catalog.category(tool.category).name+' · '+(tool.status==='planned'?'Planned':'Available');
  body.append(ui.element('p',tool.description),ui.element('p','Loading workspace…'));body.setAttribute('aria-busy','true');title.focus();
  try{
   const module=tool.module||{id:'planned',path:'utility/tools/planned.js?v=1'};
   const mount=await modules.load(module.id,module.path);if(token!==generation)return;
   body.replaceChildren();body.append(ui.element('p',tool.description));
   const result=mount(body,tool);if(typeof result==='function')dispose=result;
  }catch(error){if(token!==generation)return;body.replaceChildren(ui.element('p','The workspace could not load. Check your connection and retry.'),ui.button('Retry',()=>openTool(id)));console.error(error)}
  finally{if(token===generation)body.removeAttribute('aria-busy')}
 }
 function back(){const id=active;++generation;active=null;cleanup();body.removeAttribute('aria-busy');workspace.hidden=true;launcher.hidden=false;render(id?{kind:'open',id}:null)}
 for(const c of catalog.categories){const option=ui.element('option',c.name);option.value=c.id;category.append(option)}
 category.addEventListener('change',()=>{save({...state,category:category.value});render()});
 search.addEventListener('input',()=>render());
 views.addEventListener('click',event=>{const button=event.target.closest('button[data-view]');if(button){save({...state,view:button.dataset.view});render()}});
 $('utility-clear').addEventListener('click',()=>{search.value='';save({...state,category:'all',view:'all'});render();search.focus()});
 close.addEventListener('click',back);
 workspace.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented){event.preventDefault();back()}});
 grid.addEventListener('keydown',event=>{
  if(!event.target.matches('[data-open]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
  const buttons=[...grid.querySelectorAll('[data-open]')],index=buttons.indexOf(event.target);
  const columns=Math.max(1,getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns};
  const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,index+offsets[event.key]));
  event.preventDefault();buttons[next]?.focus();
 });
 render();launcher.hidden=false;$('utility-fallback').hidden=true;
})();
