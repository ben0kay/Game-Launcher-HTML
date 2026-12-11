'use strict';
(()=>{
 const A=window.NexusAppearance,S=window.NexusSettings;if(!A||!S)return;
 const $=id=>document.getElementById(id),form=$('appearance-form'),status=$('appearance-status');
 function paint(el,id){el.dataset.previewTheme=id}
 function element(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
 for(const [id,name] of Object.entries(A.themes)){
  const label=element('label');label.className='theme-option';const top=element('span'),input=element('input');input.type='radio';input.name='theme';input.value=id;top.append(input,document.createTextNode(name));
  const swatch=element('span');swatch.className='theme-swatch';paint(swatch,id);swatch.append(element('i'),element('b','Aa'));label.append(top,swatch);$('theme-grid').append(label);
 }
 for(const [id,name] of Object.entries(A.widgets)){
  const label=element('label'),input=element('input');input.type='checkbox';input.name='widget';input.value=id;label.append(input,document.createTextNode(name));$('widget-options').append(label);
 }
 function fill(s){
  for(const input of form.querySelectorAll('input[name="theme"]'))input.checked=input.value===s.theme;
  $('home-theme').value=s.homeTheme;$('home-density').value=s.density;$('home-width').value=s.width;
  for(const input of form.querySelectorAll('input[name="widget"]'))input.checked=!s.hidden.includes(input.value);
  preview();
 }
 function collect(){return A.normalize({version:1,theme:form.querySelector('input[name="theme"]:checked')?.value,homeTheme:$('home-theme').value,density:$('home-density').value,width:$('home-width').value,hidden:[...form.querySelectorAll('input[name="widget"]:not(:checked)')].map(i=>i.value)})}
 function preview(){
  const s=collect(),p=$('home-preview');paint(p,A.effective(s,true));p.dataset.density=s.density;p.dataset.width=s.width;
  $('preview-tiles').replaceChildren(...Object.entries(A.widgets).filter(([id])=>!s.hidden.includes(id)).map(([,name])=>element('span',name)));
  if(!$('preview-tiles').children.length)$('preview-tiles').append(element('span','No sections selected'));
 }
 fill(A.read(window));
 form.addEventListener('change',()=>{preview();status.textContent='Unsaved changes. Select Save preferences to apply.'});
 form.addEventListener('submit',e=>{e.preventDefault();const result=A.save(window,collect());if(!result.ok){status.textContent='Could not save. Browser storage may be disabled or full.';return}A.apply(document.documentElement,result.value,false);fill(result.value);status.textContent='Saved in this browser. Other devices are unchanged.'});
 $('reset-appearance').addEventListener('click',()=>{const result=A.reset(window);if(!result.ok){status.textContent='Could not reset browser storage.';return}A.apply(document.documentElement,result.value,false);fill(result.value);status.textContent='Original appearance restored. Application data was not changed.'});
 const groupBox=$('settings-groups'),backup=$('settings-backup'),backupStatus=$('settings-status'),panel=$('settings-panel');
 for(const group of S.groups()){const label=element('label'),input=element('input');input.type='checkbox';input.value=group.id;input.checked=group.id==='appearance';label.append(input,document.createTextNode(group.label));groupBox.append(label)}
 const selected=()=>[...groupBox.querySelectorAll('input:checked')].map(i=>i.value);
 const say=text=>{backupStatus.textContent=text};
 const refresh=()=>{const v=A.read(window);A.apply(document.documentElement,v,false);fill(v);status.textContent=''};
 const report=r=>{if(!r.ok){say(r.error+(r.rollback===false?' Storage rollback was incomplete; review preferences.':''));return}if(r.ids.includes('appearance'))refresh();say('Updated '+r.ids.length+' selected group(s) in this browser. Reload other open app tabs before changing their settings. Saved application data is unchanged.')};
 $('settings-export').onclick=()=>{try{backup.value=S.exportBackup(window,selected());say('Backup ready. Copy the JSON or download it; only selected preferences are included.')}catch(e){say(e.message)}};
 $('settings-download').onclick=()=>{try{const text=S.exportBackup(window,selected());backup.value=text;const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=element('a');a.href=url;a.download='nexus-preferences.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Requested download of selected preferences.')}catch(e){say(e.message)}};
 $('settings-preview').onclick=()=>{try{const values=S.parseBackup(backup.value),names=S.groups().filter(g=>Object.hasOwn(values,g.id));for(const i of groupBox.querySelectorAll('input'))i.checked=Object.hasOwn(values,i.value);say('Valid backup: '+names.map(g=>g.label).join(', ')+'. No changes made. Uncheck groups you do not want to restore.')}catch(e){say(e.message)}};
 $('settings-import').onclick=()=>{try{const values=S.parseBackup(backup.value),ids=selected();if(!ids.length||ids.some(id=>!Object.hasOwn(values,id)))throw Error('Select only groups present in the backup.');if(!window.confirm('Restore the selected preferences? Unsaved appearance edits may be discarded.'))return;report(S.applyBackup(window,backup.value,ids))}catch(e){say(e.message)}};
 $('settings-reset').onclick=()=>{const ids=selected();if(!ids.length){say('Select at least one preference group.');return}if(window.confirm('Reset only the '+ids.length+' selected preference group(s) to their defaults?'))report(S.resetSelected(window,ids))};
  const perf=window.NexusPerformance,perfList=$('performance-samples');
 function showPerformance(){perfList.replaceChildren();const list=perf?.read(window)||[];if(!list.length){const row=element('tr'),cell=element('td','No completed page loads recorded in this tab yet. Visit a Nexus page, then return here.');cell.colSpan=7;row.append(cell);perfList.append(row);return}
 for(const s of list){const row=element('tr');for(const v of [s.page,s.load==null?'—':s.load+' ms',s.domReady==null?'—':s.domReady+' ms',s.resources??'—',s.transfer==null?'—':Math.round(s.transfer/1024)+' KiB',s.nodes??'—',s.longTasks==null?'—':s.longTasks+' / '+s.longTaskMs+' ms'])row.append(element('td',String(v)));perfList.append(row)}}
 $('performance-refresh').onclick=showPerformance;$('performance-clear').onclick=()=>{perf?.clear(window);showPerformance()};
 window.NexusTabs.connect($('dev-tabs'),{onChange:active=>{form.hidden=!form.contains(active);if(active.id==='performance-panel')showPerformance()}});
})();
