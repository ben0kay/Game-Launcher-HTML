'use strict';
// Reusable guide panel; only local display state, no device actions or customer data.
(function(root){
function connect(panel,{model:M,guides:G,ui:U,icons:I,document:doc=document}){
 const e=(tag,text,cls)=>U.element(tag,text,cls,doc),btn=(text,fn)=>U.button(text,fn,undefined,doc);
 let active=null,s=null,available=[];
 function open(g){active=g;s=G.session(g);render();panel.querySelector('.guide-title')?.focus({preventScroll:true});panel.scrollIntoView({block:'start'})}
 function close(){active=null;s=null;render();panel.querySelector('button')?.focus({preventScroll:true})}
 function control(text,fn,disabled=false){const b=btn(text,fn);b.disabled=disabled;return b}
 function render(){
  panel.replaceChildren();panel.hidden=!available.length;if(!available.length)return;
  if(!active){panel.append(e('h4','Visual walkthroughs'));for(const g of available){const b=btn('',()=>open(g));b.className='guide-card';const content=e('span',undefined,'guide-card-text');content.append(e('strong',g.title),e('small',g.subtitle));b.append(I.create(doc,'windows-recovery'),content,e('span','Open →'));panel.append(b)}return}
  const g=active,path=G.steps(g,s.methodId),step=path[s.index],head=e('div',undefined,'guide-head'),title=e('h4',g.title,'guide-title');title.tabIndex=-1;head.append(title,control('Close guide',close));panel.append(head,e('p',g.intro));
  const methods=e('fieldset',undefined,'guide-methods');methods.append(e('legend','How are you entering recovery?'));for(const m of g.methods){const b=control(m.label,()=>{s=G.session(g,m.id);render();panel.querySelector('[data-method="'+m.id+'"]')?.focus({preventScroll:true})});b.title=m.detail;b.dataset.method=m.id;b.setAttribute('aria-pressed',String(s.methodId===m.id));methods.append(b)}panel.append(methods,e('p',g.methods.find(m=>m.id===s.methodId).detail,'guide-muted'));
  const checks=e('details',undefined,'guide-checklist');checks.open=!G.ready(g,s);checks.append(e('summary','Before resetting · '+s.checks.length+' / '+g.checklist.length));g.checklist.forEach((text,i)=>{const label=e('label',undefined,'codex-check'),check=e('input');check.type='checkbox';check.checked=s.checks.includes(i);check.dataset.check=String(i);check.onchange=()=>{s={...s,checks:check.checked?[...new Set([...s.checks,i])]:s.checks.filter(x=>x!==i)};render();panel.querySelector('[data-check="'+i+'"]')?.focus({preventScroll:true})};label.append(check,e('span',text));checks.append(label)});panel.append(checks);
  const progress=e('div',undefined,'guide-progress'),meter=e('progress');meter.max=path.length;meter.value=s.index+1;meter.setAttribute('aria-label','Walkthrough progress');progress.append(e('strong','Step '+(s.index+1)+' of '+path.length),meter);panel.append(progress);
  const body=e('div',undefined,'guide-step'),figure=e('figure',undefined,'guide-figure'),screen=e('div',undefined,'guide-screen');screen.dataset.theme=step.screen.theme||'recovery';screen.append(e('div',step.screen.title,'guide-screen-title'));
  if(step.screen.hint)screen.append(e('div',step.screen.hint,'guide-screen-hint'));
  step.screen.items.forEach(([label,detail],i)=>{const item=e('div',undefined,'guide-screen-option');if(step.screen.highlight.includes(i))item.dataset.highlight='true';item.append(e('strong',label));if(detail)item.append(e('small',detail));screen.append(item)});figure.append(screen,e('figcaption','Illustrative screen recreation — exact wording/layout may vary. Not interactive.'));body.append(figure);
  const instructions=e('div',undefined,'guide-instructions');instructions.append(e('h3',step.title),e('h4','Say to the customer'),e('p',step.say,'guide-say'),e('h4','Technician notes'),e('p',step.note));
  if(step.choices){const choices=e('div',undefined,'guide-choices');for(const c of step.choices){const b=control(c.label,()=>{s={...s,choices:{...s.choices,[s.index]:c.id}};render();panel.querySelector('[data-choice="'+c.id+'"]')?.focus({preventScroll:true})});b.dataset.choice=c.id;b.setAttribute('aria-pressed',String(s.choices[s.index]===c.id));choices.append(b,e('small',c.note))}instructions.append(e('h4','Record the agreed choice for this session'),choices)}
  if(step.gate){for(const [index,id] of Object.entries(s.choices)){const picked=path[Number(index)]?.choices?.find(c=>c.id===id);if(picked)instructions.append(e('p','Selected: '+picked.label))}instructions.append(e('p',G.ready(g,s)?'Checklist complete. Confirm the actual PC summary before proceeding.':'Complete the safety checklist before continuing past this step.','guide-warning'))}
  body.append(instructions);panel.append(body);
  const nav=e('div',undefined,'guide-nav');nav.append(control('← Previous',()=>{s=G.move(g,s,-1);render();panel.querySelector('.guide-title')?.focus({preventScroll:true})},s.index===0),control('Restart guide',()=>{s=G.session(g,s.methodId);render();panel.querySelector('.guide-title')?.focus({preventScroll:true})}),control('Next →',()=>{s=G.move(g,s,1);render();panel.querySelector('.guide-title')?.focus({preventScroll:true})},!G.canAdvance(g,s)));panel.append(nav);
  const refs=e('details',undefined,'guide-refs');refs.append(e('summary','Official Microsoft references'));for(const r of g.references){const a=e('a',r.label);a.href=M.safeLink(r.url);a.target='_blank';a.rel='noopener noreferrer';refs.append(a)}panel.append(refs,e('p','Reference only · No reset is performed by TechDesk. Checklist and choices are temporary and are not saved.','guide-muted'));
 }
 return Object.freeze({update(state,categoryId,query,archived){available=archived?[]:G.filter(state,categoryId,query,M);if(active&&!available.includes(active)){active=null;s=null}render()}});
}
root.TechDeskGuideUI=Object.freeze({connect});
})(globalThis);
