'use strict';
// Local-only, plain text rendering. No remote requests or execution of commands.
(function(){
 const M=globalThis.TechDeskCodex,S=globalThis.TechDeskStorage,U=globalThis.NexusUI,I=globalThis.TechDeskIcons,R=globalThis.TechDeskResources,$=id=>document.getElementById(id);
 const form=$('codex-form'),catForm=$('codex-category-form'),view=$('codex-view'),message=$('codex-message'),list=$('codex-list'),f=form.elements;
 const labels={symptoms:'Issue / symptoms',causes:'Possible causes',steps:'Fix / troubleshooting steps',alternatives:'Alternative solutions',observations:'Personal observations',commands:'Commands (reference only)'},status={untested:'Untested',tested:'Personally tested',review:'Needs review'},kind={fix:'Fix','known-issue':'Known issue',reference:'Reference'};
 const e=(tag,text,cls)=>U.element(tag,text,cls),btn=(text,action)=>U.button(text,action),now=()=>new Date().toISOString(),uuid=p=>p+'-'+(globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
 let store,state,selected=null,editing=null,dirty=false,busy=false,categoryId='',commandMode=false;
 const commandPanel=globalThis.TechDeskCommandUI.connect($('command-layout'),{ui:U,icons:I,notice,document,window});
 const guidePanel=globalThis.TechDeskGuideUI.connect($('codex-visual-guides'),{model:M,guides:globalThis.TechDeskGuides,ui:U,icons:I,document});
 const header=document.querySelector('.portal-header'),shell=document.querySelector('.tech-shell');
 const updateHeader=()=>shell.style.setProperty('--tech-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');updateHeader();if(window.ResizeObserver)new ResizeObserver(updateHeader).observe(header);else window.addEventListener('resize',updateHeader,{passive:true});
 function notice(text,error=false){message.textContent=text;message.dataset.error=String(error)}
 function catName(id){return M.categoryPath(state,id).map(c=>c.name).join(' / ')||'Unknown'}
 function opt(select,value,label){const o=e('option',label);o.value=value;select.append(o)}
 function fill(select,empty,excluded=new Set()){const old=select.value;select.replaceChildren();if(empty!==undefined)opt(select,'',empty);for(const c of M.categoryTree(state))if(!excluded.has(c.id))opt(select,c.id,catName(c.id));if([...select.options].some(o=>o.value===old))select.value=old}
 function refreshCategories(){fill($('codex-category-edit'),'New category');fill(f.categoryId,'Choose a category');syncCategoryEditor();renderNavigation()}
 function syncCategoryEditor(){const c=state.categories.find(c=>c.id===$('codex-category-edit').value);catForm.elements.name.value=c?.name??'';fill(catForm.elements.parentId,'Main category (no parent)',c?M.descendants(state,c.id):new Set());catForm.elements.parentId.value=c?(c.parentId??''):categoryId;if(![...catForm.elements.parentId.options].some(o=>o.value===catForm.elements.parentId.value))catForm.elements.parentId.value=''}
 function renderNavigation(focusId=null,focusGroup=''){
  const bar=$('codex-main-categories'),tree=$('codex-tree'),root=M.categoryPath(state,categoryId)[0]?.id??'';
  const make=(c,group,active)=>{const b=btn(c.name,()=>{if(c.id==='@commands'){if(commandMode)return;if(!leave())return;commandMode=true;$('codex-layout').hidden=true;$('codex-new').textContent='+ New command';$('codex-new').title='Add a personal command';$('codex-export').title='Export personal commands and favourites';commandPanel.show();renderNavigation(c.id,'main');return}if(commandMode){if(!commandPanel.hide())return;commandMode=false;$('codex-layout').hidden=false;$('codex-new').textContent='+ New article';$('codex-export').title='Export article library';renderView()}categoryId=c.id;if(editing===null&&selected&&categoryId&&!M.descendants(state,categoryId).has(state.articles.find(a=>a.id===selected)?.categoryId)){selected=null;renderView()}renderNavigation(c.id,group);renderList()});b.dataset.categoryId=c.id;b.setAttribute('aria-pressed',String(active));b.className='codex-category-button';b.title=c.name;b.replaceChildren(I.create(document,c.id,M.categoryPath(state,c.id)),e('span',c.name,'codex-category-label'));return b};
  bar.replaceChildren(make({id:'',name:'All'},'main',!commandMode&&!root),...([...M.children(state),{id:'@commands',name:'Commands'}].sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'}))).map(c=>make(c,'main',c.id==='@commands'?commandMode:!commandMode&&c.id===root)));
  tree.replaceChildren();const rows=root?M.categoryTree(state,root):[];
  for(const c of rows){const b=make(c,'tree',categoryId===c.id);b.style.setProperty('--codex-depth',String(Math.min(c.depth??0,5)));tree.append(b)}
  if(!rows.length)tree.append(e('p',root?'No subcategories yet.':'Choose a main category above to browse its subcategories.','codex-tree-hint'));
  if(focusId!==null){const panel=focusGroup==='main'?bar:tree;[...panel.querySelectorAll('button')].find(b=>b.dataset.categoryId===focusId)?.focus({preventScroll:true})}
 }
 function persist(next){try{state=store.save(next);return true}catch(err){notice('Not saved: '+err.message,true);return false}}
 function leave(){if(busy||editing!==null&&dirty&&!window.confirm('Discard unsaved changes?'))return false;editing=null;dirty=false;form.hidden=true;view.hidden=false;return true}
 function renderResources(){
  const panel=$('codex-category-resources'),links=R.forCategory(M.categoryPath(state,categoryId));panel.replaceChildren();panel.hidden=!links.length;if(!links.length)return;
  const heading=e('h4','Official drivers & support'),row=e('div',undefined,'codex-resource-links');
  for(const item of links){const a=e('a');a.href=M.safeLink(item.url);a.target='_blank';a.rel='noopener noreferrer';if(item.note)a.title=item.note;a.append(I.create(document,'printer-setup'),e('span',item.name+' drivers & support'),e('span','↗','codex-resource-external'));row.append(a)}
  panel.append(heading,row,e('p','Choose the exact printer model and operating system on the manufacturer’s site. Opens in a new tab.'));
 }
 function renderList(){
  const name=categoryId?catName(categoryId):'';
  $('codex-new').title=name?'New article in '+name:'New article — choose a category';
  renderResources();
  guidePanel.update(state,categoryId,$('codex-query').value,$('codex-archived').checked);
  const matches=M.filter(state,{query:$('codex-query').value,categoryId,status:$('codex-status').value,kind:$('codex-kind').value,archived:$('codex-archived').checked});
  list.replaceChildren();$('codex-results-heading').textContent=(categoryId?catName(categoryId):'All issues')+' · '+matches.length;
  if(!matches.length){list.append(e('p','No matching articles. Add a new article to build this section.'));return}
  const table=e('table',undefined,'codex-table'),head=e('thead'),hr=e('tr'),body=e('tbody');
  for(const name of ['Issue / symptoms','Fix / steps','References']){const th=e('th',name);th.scope='col';hr.append(th)}head.append(hr);
  const short=(s,max=200)=>s.length>max?s.slice(0,max).trimEnd()+'…':s;
  for(const a of matches){const tr=e('tr'),issue=e('td'),fix=e('td'),refs=e('td'),b=btn(a.title,()=>openArticle(a.id));b.className='codex-item';b.setAttribute('aria-current',String(selected===a.id));issue.append(b,e('small',status[a.status]+' · '+kind[a.kind]),e('p',short(a.symptoms,150)||'—'));fix.append(e('p',short(a.steps)||'—'));if(a.links.length){const link=e('a','Open reference');link.href=M.safeLink(a.links[0]);link.target='_blank';link.rel='noopener noreferrer';refs.append(link);if(a.links.length>1)refs.append(e('small',' +'+(a.links.length-1)+' more'))}else refs.append(e('span','—'));tr.append(issue,fix,refs);body.append(tr)}
  table.append(head,body);list.append(table);
 }
 function openArticle(id){if(!leave())return;selected=id;renderList();renderView();view.scrollIntoView({block:'start'})}
 function resetFilters(archived){for(const id of ['codex-query','codex-status','codex-kind'])$(id).value='';$('codex-archived').checked=archived;categoryId='';renderNavigation()}
 function renderView(){
  view.replaceChildren();const a=state.articles.find(x=>x.id===selected);
  if(!a){view.append(e('h3','Select an article'),e('p','Choose an entry or create your own. The starter article is an untested example.'));return}
  view.append(e('h3',a.title),e('p',catName(a.categoryId)+' · '+kind[a.kind]+' · '+status[a.status]+(a.archived?' · Archived':''),'codex-meta'));
  const actions=e('div',undefined,'codex-actions');actions.append(btn('Edit',()=>startEditor(a)),btn(a.archived?'Restore':'Archive',()=>{try{if(!persist(M.archive(state,a.id,!a.archived,now())))return;resetFilters(!a.archived);renderList();renderView();notice(a.archived?'Article restored.':'Article archived.')}catch(err){notice(err.message,true)}}));view.append(actions);
  for(const key of M.fields){if(!a[key])continue;view.append(e('h4',labels[key]),e(key==='commands'?'pre':'p',a[key],'codex-content'));if(key==='commands')view.append(btn('Copy commands',async()=>{try{await navigator.clipboard.writeText(a.commands);notice('Copied. Review commands before running on an authorized device.')}catch{notice('Clipboard unavailable. Select and copy manually.',true)}}))}
  if(a.tags.length)view.append(e('h4','Tags'),e('p',a.tags.join(' · '),'codex-content'));
  if(a.links.length){view.append(e('h4','Useful links'));const ul=e('ul');for(const url of a.links){const li=e('li'),link=e('a',url);link.href=M.safeLink(url);link.target='_blank';link.rel='noopener noreferrer';li.append(link);ul.append(li)}view.append(ul)}
  if(a.relatedIds.length){view.append(e('h4','Related articles'));for(const id of a.relatedIds){const target=state.articles.find(x=>x.id===id);if(target)view.append(btn(target.title+(target.archived?' (archived)':''),()=>{resetFilters(target.archived);openArticle(id)}))}}
  if(a.screenshot){view.append(e('h4','Sanitized screenshot'));const img=e('img');img.alt='User-provided technical reference screenshot';img.src=a.screenshot;img.loading='lazy';view.append(img)}
  view.append(e('p','Created '+new Date(a.createdAt).toLocaleDateString()+' · Updated '+new Date(a.updatedAt).toLocaleDateString(),'codex-meta'));
 }
 function startEditor(a){
  if(!leave())return;editing=a?.id??uuid('article');form.reset();refreshCategories();$('codex-editor-title').textContent=a?'Edit article':categoryId?'New article · '+catName(categoryId):'New article';
  if(a)for(const key of ['title','categoryId','status','kind',...M.fields])f[key].value=a[key];
  if(!a)f.categoryId.value=M.newArticleCategory(state,categoryId);
  f.tags.value=a?.tags.join(', ')??'';f.links.value=a?.links.join('\n')??'';f.relatedIds.replaceChildren();
  for(const other of state.articles.filter(x=>x.id!==editing)){opt(f.relatedIds,other.id,other.title+(other.archived?' (archived)':''));f.relatedIds.options[f.relatedIds.options.length-1].selected=!!a?.relatedIds.includes(other.id)}
  $('codex-image-state').textContent=a?.screenshot?'Existing image retained unless removed or replaced.':'No screenshot attached.';view.hidden=true;form.hidden=false;dirty=false;form.scrollIntoView({block:'start'});f.title.focus({preventScroll:true});
 }
 function readImage(file){if(file.size>200*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))return Promise.reject(Error('Choose PNG/JPEG/WebP under 200 KiB'));return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{try{resolve(M.screenshot(reader.result))}catch(err){reject(err)}};reader.onerror=()=>reject(Error('Unable to read image'));reader.readAsDataURL(file)})}
 const split=(text,sep)=>[...new Set(text.split(sep).map(x=>x.trim()).filter(Boolean))];
 form.addEventListener('input',()=>{dirty=true});form.addEventListener('change',()=>{dirty=true});
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(busy||editing===null)return;busy=true;const submit=form.querySelector('[type=submit]');submit.disabled=true;
  try{const input={},old=state.articles.find(a=>a.id===editing);for(const key of ['title','categoryId','status','kind',...M.fields])input[key]=f[key].value;input.tags=split(f.tags.value,',');input.links=split(f.links.value,/\r?\n/);input.relatedIds=[...f.relatedIds.selectedOptions].map(o=>o.value);input.screenshot=f.removeScreenshot.checked?null:old?.screenshot??null;
   if(f.screenshot.files.length){if(!f.sanitized.checked)throw Error('Confirm the image is sanitized before saving');input.screenshot=await readImage(f.screenshot.files[0])}
   const id=editing;if(!persist(M.upsert(state,input,id,now())))return;selected=id;editing=null;dirty=false;form.hidden=true;view.hidden=false;const saved=state.articles.find(a=>a.id===id);resetFilters(saved.archived);categoryId=saved.categoryId;renderNavigation();renderList();renderView();notice('Article saved in this browser.');
  }catch(err){notice(err.message,true)}finally{busy=false;submit.disabled=false}
 });
 $('codex-cancel').addEventListener('click',()=>{if(leave())renderView()});$('codex-new').addEventListener('click',()=>commandMode?commandPanel.newCommand():startEditor(null));
 $('codex-export').addEventListener('click',()=>{try{const url=URL.createObjectURL(new Blob([commandMode?commandPanel.export():store.export()],{type:'application/json'})),a=e('a');a.href=url;a.download=(commandMode?'techdesk-commands-':'techdesk-codex-')+now().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('Export requested. Keep the file secure.')}catch(err){notice('Export failed: '+err.message,true)}});
 for(const id of ['codex-query','codex-status','codex-kind','codex-archived'])$(id).addEventListener(id==='codex-query'?'input':'change',renderList);
 $('codex-category-edit').addEventListener('change',syncCategoryEditor);
 catForm.addEventListener('submit',ev=>{ev.preventDefault();if(busy)return;try{const id=$('codex-category-edit').value||uuid('category');if(!persist(M.saveCategory(state,id,catForm.elements.name.value,catForm.elements.parentId.value)))return;refreshCategories();$('codex-category-edit').value=id;syncCategoryEditor();renderList();if(editing===null)renderView();notice('Category saved.')}catch(err){notice(err.message,true)}});
 window.addEventListener('beforeunload',ev=>{if(dirty){ev.preventDefault();ev.returnValue=''}});window.addEventListener('storage',ev=>{if(ev.key===S.KEY)notice('Library changed in another tab. Reload before saving.',true)});
 try{store=S.open(window.localStorage);state=store.state;refreshCategories();selected=state.articles.find(a=>!a.archived)?.id??null;renderList();renderView();$('codex-layout').hidden=false;$('codex-new').disabled=false;$('codex-export').disabled=false;notice('Local library ready · export regular backups.')}catch(err){notice('Unable to open local TechDesk data: '+err.message+'. Existing data has not been overwritten.',true)}
})();
