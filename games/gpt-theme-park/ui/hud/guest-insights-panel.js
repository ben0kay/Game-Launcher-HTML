'use strict';
const ParkGuestInsightsPanel=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../../simulation/time-climate/calendar.js');
 function create({$,onTab,onDemand,onRating}){
  const names=['happiness','demographics','activities','departures'],tabs=$('guest-insight-tabs'),filter=$('guest-activity-age');
  let tab='happiness',latest=null,demand=[],lastKey='';
  function select(next,notify=true){
   if(!names.includes(next))return;
   tab=next;lastKey='';
   for(const name of names){
    $('guest-insight-'+name).hidden=name!==tab;
    $('guest-insight-tab-'+name).setAttribute('aria-pressed',String(name===tab));
   }
   if(notify)onTab();
  }
  for(const name of names)$('guest-insight-tab-'+name).onclick=()=>select(name);
  $('guest-insight-demand').onclick=onDemand;
  $('guest-insight-rating').onclick=onRating;
  filter.onchange=()=>{lastKey='';render()};
  const pct=(n,total)=>total?Math.round(n*100/total)+'%':'—';
  function render(){
   if(!latest||tab==='happiness')return;
   const data=latest.insights;
   if(!data)return;
   const key=JSON.stringify([tab,filter.value,tab==='departures'?[latest.arrivals,latest.departures,latest.departureReasons,latest.meanVisitSeconds,latest.visitDurationSamples]:tab==='activities'?[data,demand]:data]);
   if(key===lastKey)return;lastKey=key;
   const doc=tabs.ownerDocument;
   const line=(parent,label,value)=>{
    const row=doc.createElement('div'),left=doc.createElement('span'),right=doc.createElement('b');
    row.className='insight-line guest-insight-row';left.textContent=label;right.textContent=value;row.append(left,right);parent.append(row);
   };
   if(tab==='demographics'){
    const ages=$('guest-insight-ages'),access=$('guest-insight-access');ages.replaceChildren();access.replaceChildren();
    for(const a of data.ages)line(ages,a.label,a.count+' · '+pct(a.count,data.count)+' · '+(a.mood===null?'—':a.mood+'%'));
    for(const a of data.access)line(access,a.label,a.count+' · '+pct(a.count,data.count));
    if(!data.count)line(access,'No guests inside','—');
   }else if(tab==='activities'){
    const labels=['All ages',...data.ages.map(a=>a.label)];
    const current=filter.value;
    if(Array.from(filter.options,o=>o.value).join('|')!==labels.join('|')){
     filter.replaceChildren(...labels.map(label=>{const o=doc.createElement('option');o.value=o.textContent=label;return o}));
     filter.value=labels.includes(current)?current:'All ages';
    }
    const age=data.ages.find(a=>a.label===filter.value),rows=$('guest-insight-activity-rows'),notes=$('guest-insight-feedback');
    const total=age?age.count:data.count;
    rows.replaceChildren();notes.replaceChildren();
    for(const a of (age?age.activities:data.activities).slice().sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label)))line(rows,a.label,a.count+' · '+pct(a.count,total));
    if(!total)line(rows,'No guests in this group','—');
    const messages=ParkGuestInsights.feedback(data,demand);
    for(const message of messages.length?messages:['No repeated missed-service or low-stamina alerts in the available data.']){
     const p=doc.createElement('p');p.textContent=message;notes.append(p);
    }
   }else{
    const rows=$('guest-insight-departure-rows');rows.replaceChildren();
    line(rows,'Admissions this session',String(latest.arrivals));
    line(rows,'Recorded departures',String(latest.departures));
    const seconds=latest.meanVisitSeconds;
    line(rows,'Mean completed visit',seconds===null?'—':Math.round(Calendar.toParkMinutes(seconds))+' park min');
    if(seconds!==null)line(rows,'Duration samples',String(latest.visitDurationSamples));
    for(const [reason,count] of Object.entries(latest.departureReasons))line(rows,latest.departureLabels[reason]??reason,count+' · '+pct(count,latest.departures));
   }
  }
  function paint(stats,rows=[]){latest=stats;demand=rows;render()}
  function reset(){latest=null;demand=[];filter.value='All ages';select('happiness',false)}
  return {get tab(){return tab},paint,reset};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGuestInsightsPanel;
