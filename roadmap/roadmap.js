'use strict';
// Shared behavior for every dedicated roadmap. Native details remain usable without JS.
(()=>{for(const root of document.querySelectorAll('[data-roadmap]')){
 const page=root.closest('.nexus-roadmap'),phases=[...root.querySelectorAll('details.road-phase')],index=root.querySelector('[data-road-index]'),aside=root.querySelector('.road-index'),actions=root.querySelector('[data-road-actions]');
 const stats={total:phases.length,implemented:0,partial:0,planned:0};
 function status(phase){const badge=phase.querySelector('.road-status');return ['implemented','partial','planned'].find(s=>badge?.classList.contains(s))||'planned'}
 const make=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el};
 // Titles, IDs and statuses have one authoritative source: phase summaries.
 if(index){index.replaceChildren();for(const p of phases){const s=status(p),a=make('a');a.href='#'+p.id;a.append(make('span','road-index-number',p.querySelector('.road-num').textContent),make('span','',p.querySelector('.road-phase-title strong').textContent));const dot=make('i','status-dot '+s);dot.setAttribute('aria-label',p.querySelector('.road-status').textContent);a.append(dot);index.append(a)}}
 for(const p of phases)stats[status(p)]++;
 for(const [key,n] of Object.entries(stats)){const field=page.querySelector('[data-road-stat="'+key+'"]');if(field)field.textContent=String(n)}
 if(aside)aside.hidden=!phases.length;
 if(actions&&phases.length){actions.hidden=false;const count=actions.querySelector('[data-road-count]');const update=()=>{count.textContent=phases.filter(p=>p.open).length+' / '+phases.length+' expanded'};for(const p of phases)p.addEventListener('toggle',update);for(const [attr,open] of [['expand',true],['collapse',false]])actions.querySelector('[data-road-'+attr+']').addEventListener('click',()=>{for(const p of phases)p.open=open;update()});update()}
 function openPhase(){const phase=phases.find(p=>'#'+p.id===location.hash);if(phase){phase.open=true;phase.scrollIntoView({block:'start'})}}
 root.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(!link)return;const phase=phases.find(p=>'#'+p.id===link.getAttribute('href'));if(phase)phase.open=true});
 const header=document.querySelector('.portal-header');if(header){const resize=()=>page.style.setProperty('--road-header-offset',Math.ceil(header.getBoundingClientRect().height+12)+'px');resize();if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(header);else window.addEventListener('resize',resize)}
 window.addEventListener('hashchange',openPhase);openPhase();
}})();
