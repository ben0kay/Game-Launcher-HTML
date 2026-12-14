'use strict';
// Map-owned inspector uses the existing bottom panel lifecycle and cadence.
const ParkGateInspector=(()=>{
 const tabs=['overview','tickets','rating','reviews','finances'];
 function create({$,getContext,onClose,onPrice,onOperatingChange,onLayout=()=>{}}){
  const root=$('gate-panel'),sections=new Map();let active='overview';
  const text=(id,value)=>{const n=$(id),s=String(value);if(n.textContent!==s)n.textContent=s};
  const cash=n=>'$'+(n??0).toLocaleString('en-US');
  function register(id,paint){if(!tabs.includes(id)||sections.has(id)||typeof paint!=='function')throw Error('Invalid gate section');sections.set(id,paint)}
  function paint(force=false){if(root.hidden)return;const ctx=getContext();if(ctx)sections.get(active)?.(ctx,force)}
  function choose(id){if(!tabs.includes(id))return;active=id;for(const t of tabs){$('gate-tab-'+t).setAttribute('aria-pressed',String(t===id));$('gate-section-'+t).hidden=t!==id}paint(true);onLayout()}
  function open(id='overview'){root.hidden=false;choose(id);$('gate-tab-'+active).focus({preventScroll:true})}
  function close(){root.hidden=true}
  for(const t of tabs)$('gate-tab-'+t).addEventListener('click',()=>choose(t));
  $('gate-close').addEventListener('click',onClose);
  $('gate-toggle').addEventListener('click',()=>{
   const context=getContext();
   if(!context)return;
   const {state}=context.gate;
   onOperatingChange(state==='closed'||state==='closing');
   paint(true);
  });
  $('gate-ticket-form').addEventListener('submit',e=>{e.preventDefault();const input=$('gate-price');if(input.value.trim()===''||!input.checkValidity()||!onPrice(Number(input.value))){text('gate-price-status','Enter a whole-dollar price from $0 to $'+input.max);return}text('gate-price-status','Updated for new arrivals');paint(true)});
  register('overview',({name,stats,connected,gate,visitors})=>{text('gate-name',name);text('gate-access',connected?'Entrance connected':'Connect a public path');
   text('gate-operating-state',gate.state[0].toUpperCase()+gate.state.slice(1));
   const remaining=gate.state==='closing'?visitors.remainingVisitors:stats.visitorsInside;
   text('gate-toggle',gate.state==='closed'||gate.state==='closing'?'Open Park':'Close Park');
   $('gate-blocked').hidden=!visitors.blockedDepartures;
   text('gate-blocked',visitors.blockedDepartures+' waiting for a connected exit.');text('gate-inside',remaining);text('gate-admissions',stats.lifetimeAdmissions);text('gate-departures',visitors.departures);text('gate-current-price',cash(gate.price()))});
  register('tickets',({stats,gate},force)=>{if(force){$('gate-price').value=String(gate.price())}text('gate-ticket-current',cash(gate.price()));text('gate-ticket-revenue',cash(stats.ticketRevenue));text('gate-ticket-admissions',stats.lifetimeAdmissions);text('gate-ticket-turnaways',stats.ticketTurnaways)});
  register('rating',({rating})=>{if(!rating)return;text('gate-rating-rank',rating.title);text('gate-rating-stars','★'.repeat(rating.stars)+'☆'.repeat(10-rating.stars));text('gate-rating-score',rating.score===null?'Awaiting visitor feedback':rating.score+'/100');text('gate-rating-evidence',rating.completed+' completed visits · '+rating.evidence+' observations');const score=rating.components.find(c=>c.id==='satisfaction')?.score;text('gate-rating-satisfaction',score==null?'Not enough data':Math.round(score)+'%')});
  register('finances',({stats,state})=>{text('gate-fin-cash',cash(state.cash));text('gate-fin-ticket',cash(stats.ticketRevenue));text('gate-fin-other',cash(stats.grossSales-stats.ticketRevenue));text('gate-fin-refunds',cash(stats.refunds));text('gate-fin-repair',cash(stats.paidRepairs));text('gate-fin-wages',cash(state.payroll?.paid))});
  return {open,close,paint,choose,register,get active(){return !root.hidden},get tab(){return active}};
 }
 return {create,tabs};
})();
if(typeof module!=='undefined')module.exports=ParkGateInspector;
