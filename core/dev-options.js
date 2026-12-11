'use strict';
(()=>{
 const A=window.NexusAppearance;if(!A)return;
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
 fill(A.read(window));form.hidden=false;
 form.addEventListener('change',()=>{preview();status.textContent='Unsaved changes. Select Save preferences to apply.'});
 form.addEventListener('submit',e=>{e.preventDefault();const result=A.save(window,collect());if(!result.ok){status.textContent='Could not save. Browser storage may be disabled or full.';return}A.apply(document.documentElement,result.value,false);fill(result.value);status.textContent='Saved in this browser. Other devices are unchanged.'});
 $('reset-appearance').addEventListener('click',()=>{const result=A.reset(window);if(!result.ok){status.textContent='Could not reset browser storage.';return}A.apply(document.documentElement,result.value,false);fill(result.value);status.textContent='Original appearance restored. Application data was not changed.'});
})();
