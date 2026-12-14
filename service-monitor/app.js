'use strict';
(function(){
 const M=NexusStatusModel,P=NexusStatusProviders,E=NexusStatusEngine.create(P),UI=NexusUI,$=id=>document.getElementById(id);
 const reasons={'not-connected':'Not connected',unavailable:'Provider unavailable',stale:'Reading is stale',unrecognized:'Unrecognized provider status',fresh:'Provider reported'};
 let category='all';
 const groups=[{id:'all',label:'All'},...P.categories],buttons=groups.map(g=>{
  const b=UI.button(g.label,()=>{category=g.id;UI.setPressed(buttons,b);render()});return b
 });
 $('status-categories').append(...buttons);UI.setPressed(buttons,buttons[0]);
 function card(row){
  const node=UI.element('article',undefined,'status-card'),name=UI.element('h2',row.name),state=UI.element('div',M.labels[row.status],'status-state');
  state.dataset.state=row.status;
  const cat=P.categories.find(c=>c.id===row.category)?.label??row.category;
  const source=UI.element('a','Official status page →');source.href=row.url;source.target='_blank';source.rel='noopener noreferrer';
  const detail=row.lastKnown?'Last received '+new Date(row.lastKnown.observedAt).toLocaleString():'No reading collected';
  node.append(name,UI.element('small',cat),state,UI.element('p',reasons[row.reason]+' · '+detail),UI.element('p',row.scope),source);
  return node
 }
 function render(){
  const snap=E.snapshot(),q=$('status-search').value.trim().toLowerCase(),filter=$('status-filter').value;
  for(const node of document.querySelectorAll('[data-count]')){
   const k=node.dataset.count;node.textContent=String(k==='degraded'?snap.counts.degraded+snap.counts['partial-outage']:snap.counts[k]);
  }
  const visible=snap.rows.filter(r=>(category==='all'||r.category===category)&&(filter==='all'||r.status===filter)&&[r.name,r.scope,P.categories.find(c=>c.id===r.category)?.label].join(' ').toLowerCase().includes(q));
  $('status-results').textContent=visible.length+' of '+snap.rows.length+' registered services';
  $('status-grid').replaceChildren(...(visible.length?visible.map(card):[UI.element('p','No services match these filters.')]));
  $('monitor-notice').textContent='Live collection is not enabled. Unknown means no confirmed current reading, not an outage. Open an official status page for current information.';
 }
 $('status-search').addEventListener('input',render);$('status-filter').addEventListener('change',render);render();
})();
