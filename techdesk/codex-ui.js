'use strict';
// Local-only, plain text rendering. No remote requests or execution of commands.
(function(){
 const M=globalThis.TechDeskCodex,S=globalThis.TechDeskStorage,U=globalThis.NexusUI,$=id=>document.getElementById(id);
 const form=$('codex-form'),catForm=$('codex-category-form'),view=$('codex-view'),message=$('codex-message'),list=$('codex-list'),f=form.elements;
 const labels={symptoms:'Symptoms',causes:'Possible causes',steps:'Troubleshooting steps',alternatives:'Alternative solutions',observations:'Personal observations',commands:'Commands (reference only)'},status={untested:'Untested',tested:'Personally tested',review:'Needs review'},kind={fix:'Fix','known-issue':'Known issue',reference:'Reference'};
 const e=(tag,text,cls)=>U.element(tag,text,cls),btn=(text,action)=>U.button(text,action),now=()=>new Date().toISOString(),uuid=p=>p+'-'+(globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
 let store,state,selected=null,editing=null,dirty=false,busy=false;
 function notice(text,error=false){message.textContent=text;message.dataset.error=String(error)}
 function catName(id){return state.categories.find(c=>c.id===id)?.name??'Unknown'}
 function opt(select,value,label){const o=e('option',label);o.value=value;select.append(o)}
 function fill(select,empty){const old=select.value;select.replaceChildren();if(empty!==undefined)opt(select,'',empty);for(const c of M.sortedCategories(state))opt(select,c.id,c.name);if([...select.options].some(o=>o.value===old))select.value=old}
 function refreshCategories(){fill($('codex-category'),'All categories');fill($('codex-category-edit'),'New category');fill(f.categoryId)}
 function persist(next){try{state=store.save(next);return true}catch(err){notice('Not saved: '+err.message,true);return false}}
 function leave(){if(busy||editing!==null&&dirty&&!window.confirm('Discard unsaved changes?'))return false;editing=null;dirty=false;form.hidden=true;view.hidden=false;return true}
 function renderList(){
  const matches=M.filter(state,{query:$('codex-query').value,categoryId:$('codex-category').value,status:$('codex-status').value,kind:$('codex-kind').value,archived:$('codex-archived').checked});
  list.replaceChildren();if(!matches.length)list.append(e('p','No matching articles.'));
  for(const a of matches){const b=btn(a.title,()=>openArticle(a.id));b.className='codex-item';b.setAttribute('aria-current',String(selected===a.id));b.append(e('small',catName(a.categoryId)+' · '+status[a.status]+' · '+kind[a.kind]));list.append(b)}
 }
 function openArticle(id){if(!leave())return;selected=id;renderList();renderView()}
 function resetFilters(archived){for(const id of ['codex-query','codex-category','codex-status','codex-kind'])$(id).value='';$('codex-archived').checked=archived}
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
  if(!leave())return;editing=a?.id??uuid('article');form.reset();refreshCategories();$('codex-editor-title').textContent=a?'Edit article':'New article';
  if(a)for(const key of ['title','categoryId','status','kind',...M.fields])f[key].value=a[key];
  if(!a&&$('codex-category').value)f.categoryId.value=$('codex-category').value;
  f.tags.value=a?.tags.join(', ')??'';f.links.value=a?.links.join('\n')??'';f.relatedIds.replaceChildren();
  for(const other of state.articles.filter(x=>x.id!==editing)){opt(f.relatedIds,other.id,other.title+(other.archived?' (archived)':''));f.relatedIds.options[f.relatedIds.options.length-1].selected=!!a?.relatedIds.includes(other.id)}
  $('codex-image-state').textContent=a?.screenshot?'Existing image retained unless removed or replaced.':'No screenshot attached.';view.hidden=true;form.hidden=false;dirty=false;f.title.focus();
 }
 function readImage(file){if(file.size>200*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))return Promise.reject(Error('Choose PNG/JPEG/WebP under 200 KiB'));return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{try{resolve(M.screenshot(reader.result))}catch(err){reject(err)}};reader.onerror=()=>reject(Error('Unable to read image'));reader.readAsDataURL(file)})}
 const split=(text,sep)=>[...new Set(text.split(sep).map(x=>x.trim()).filter(Boolean))];
 form.addEventListener('input',()=>{dirty=true});form.addEventListener('change',()=>{dirty=true});
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(busy||editing===null)return;busy=true;const submit=form.querySelector('[type=submit]');submit.disabled=true;
  try{const input={},old=state.articles.find(a=>a.id===editing);for(const key of ['title','categoryId','status','kind',...M.fields])input[key]=f[key].value;input.tags=split(f.tags.value,',');input.links=split(f.links.value,/\r?\n/);input.relatedIds=[...f.relatedIds.selectedOptions].map(o=>o.value);input.screenshot=f.removeScreenshot.checked?null:old?.screenshot??null;
   if(f.screenshot.files.length){if(!f.sanitized.checked)throw Error('Confirm the image is sanitized before saving');input.screenshot=await readImage(f.screenshot.files[0])}
   const id=editing;if(!persist(M.upsert(state,input,id,now())))return;selected=id;editing=null;dirty=false;form.hidden=true;view.hidden=false;resetFilters(state.articles.find(a=>a.id===id).archived);renderList();renderView();notice('Article saved in this browser.');
  }catch(err){notice(err.message,true)}finally{busy=false;submit.disabled=false}
 });
 $('codex-cancel').addEventListener('click',()=>{if(leave())renderView()});$('codex-new').addEventListener('click',()=>startEditor(null));
 $('codex-export').addEventListener('click',()=>{try{const url=URL.createObjectURL(new Blob([store.export()],{type:'application/json'})),a=e('a');a.href=url;a.download='techdesk-codex-'+now().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('Export requested. Keep the file secure.')}catch(err){notice('Export failed: '+err.message,true)}});
 for(const id of ['codex-query','codex-category','codex-status','codex-kind','codex-archived'])$(id).addEventListener(id==='codex-query'?'input':'change',renderList);
 $('codex-category-edit').addEventListener('change',()=>{catForm.elements.name.value=state.categories.find(c=>c.id===$('codex-category-edit').value)?.name??''});
 catForm.addEventListener('submit',ev=>{ev.preventDefault();if(busy)return;try{const id=$('codex-category-edit').value||uuid('category');if(!persist(M.saveCategory(state,id,catForm.elements.name.value)))return;refreshCategories();$('codex-category-edit').value=id;renderList();if(editing===null)renderView();notice('Category saved.')}catch(err){notice(err.message,true)}});
 window.addEventListener('beforeunload',ev=>{if(dirty){ev.preventDefault();ev.returnValue=''}});window.addEventListener('storage',ev=>{if(ev.key===S.KEY)notice('Library changed in another tab. Reload before saving.',true)});
 try{store=S.open(window.localStorage);state=store.state;refreshCategories();selected=state.articles.find(a=>!a.archived)?.id??null;renderList();renderView();$('codex-layout').hidden=false;$('codex-new').disabled=false;$('codex-export').disabled=false;notice('Local library ready · export regular backups.')}catch(err){notice('Unable to open local TechDesk data: '+err.message+'. Existing data has not been overwritten.',true)}
})();
