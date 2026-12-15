'use strict';
const ParkSecurityPanel=(()=>{
 const Coverage=typeof ParkSecurityCoverage!=='undefined'?ParkSecurityCoverage:require('../../simulation/security/coverage.js');
 function summarize({workers,builds,items,incidents,offices,cameras,open}){
  const stats=incidents?.statistics()??{created:0,detected:0,warnings:0,expulsions:0,cancelled:0,deterrences:0,incidents:[],recent:[]};
  const responding=new Set(stats.incidents.map(i=>i.guardId).filter(Boolean));
  const guards=workers.filter(w=>w.roleId==='security').map(w=>{
   const onDuty=open&&Coverage.onDuty(w);
   const status=w.pendingDismissal?'Leaving staff':w.payrollPaused?'Payroll paused':w.rest?'Welfare break':w.hidden||w.node===null?'Unavailable':!open?'Park closed':responding.has(w.id)?'Responding':w.routes?'Patrolling':w.record?.patrol?'Patrol disconnected':'Roaming';
   return {id:w.id,name:w.name,stars:w.stars,status,onDuty,locatable:!w.hidden&&Number.isFinite(w.x)&&Number.isFinite(w.z)};
  });
  const office=offices?.snapshot()??{capacity:0,offices:[]};
  const cameraRows=builds.filter(b=>items[b.id]?.securityCamera).map(b=>cameras?.info(b));
  const active=cameraRows.filter(c=>c?.active).length;
  const assigned=cameraRows.filter(c=>c?.office).length;
  const labels=new Map((incidents?.definitions()??[]).map(d=>[d.id,d.label]));
  const event=i=>({id:i.id,label:labels.get(i.type)??i.type,severity:i.severity,detectedBy:i.detectedBy??null,guardId:i.guardId??null,outcome:i.outcome??null});
  const observed=[...stats.incidents,...stats.recent].filter(i=>Number.isFinite(i.detectedAt)&&Number.isFinite(i.createdAt));
  const delay=observed.length?observed.reduce((sum,i)=>sum+Math.max(0,i.detectedAt-i.createdAt),0)/observed.length:null;
  return {open,guards,onDuty:guards.filter(g=>g.onDuty).length,patrolling:guards.filter(g=>g.status==='Patrolling').length,responding:guards.filter(g=>g.status==='Responding').length,
   offices:office.offices.length,operational:office.offices.filter(o=>o.available).length,capacity:office.capacity,cameras:cameraRows.length,active,assigned,
   created:stats.created,detected:stats.detected,warnings:stats.warnings,expulsions:stats.expulsions,cancelled:stats.cancelled,deterrences:stats.deterrences,
   delay,delaySamples:observed.length,incidents:stats.incidents.map(event),recent:stats.recent.slice().reverse().map(event)};
 }
 function create({$,getData,onLocate}){
  const panel=$('security-window'),tabs=Array.from(panel.querySelectorAll('[data-security-tab]')),doc=panel.ownerDocument;
  let tab='overview',lastKey='';
  const sections=['overview','guards','incidents'];
  function element(tag,text,cls){const node=doc.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;}
  function line(parent,label,value){const row=element('div',undefined,'insight-line security-line');row.append(element('span',label),element('b',String(value)));parent.append(row);}
  function group(parent,title){const box=element('section',undefined,'security-group');box.append(element('h3',title));parent.append(box);return box;}
  function select(next){if(!sections.includes(next))return;tab=next;lastKey='';for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.securityTab===tab));for(const name of sections)$('security-'+name).hidden=name!==tab;paint();}
  for(const b of tabs)b.onclick=()=>select(b.dataset.securityTab);
  function paint(){
   if(panel.hidden)return;const input=getData();if(!input)return;const data=summarize(input);
   const key=JSON.stringify([tab,data]);if(key===lastKey)return;lastKey=key;
   const root=$('security-'+tab),focused=doc.activeElement?.dataset?.guardId;root.replaceChildren();
   if(tab==='overview'){
    const guard=group(root,'Guard coverage');line(guard,'Employed guards',data.guards.filter(g=>g.status!=='Leaving staff').length);line(guard,'On duty',data.onDuty);line(guard,'Patrolling',data.patrolling);line(guard,'Responding',data.responding);if(!data.open)guard.append(element('p','Park closed · staff influence inactive.'));
    else {const bands=input.incidents?.coverage?.visualBands??[];if(bands.length)guard.append(element('p','Green zones · '+bands.map(b=>b.radius+' tiles: '+Math.round(b.strength*100)+'%').join(' · ')+' deterrence. Overlaps use the strongest guard.'));}
    const cctv=group(root,'CCTV & offices');line(cctv,'Operational offices',data.operational+' / '+data.offices);line(cctv,'Active cameras',data.active+' / '+data.cameras);line(cctv,'Assigned cameras',data.assigned);line(cctv,'Operational camera slots',data.capacity);cctv.append(element('p','Blue circle: deterrence range. Bright rotating blue sector: incident detection. Only operational cameras contribute.'));
    const totals=group(root,'Session incidents');line(totals,'Active incidents',data.incidents.length);line(totals,'Recorded incidents',data.created);line(totals,'Detected',data.detected);line(totals,'Prevented attempts',data.deterrences);line(totals,'Warnings',data.warnings);line(totals,'Expulsions',data.expulsions);line(totals,'Cancelled / expired',data.cancelled);
   }else if(tab==='guards'){
    const box=group(root,'Security roster');
    if(!data.guards.length)box.append(element('p','No security guards hired. Recruit guards at the Recruitment Centre.'));
    for(const g of data.guards){const row=element('div',undefined,'security-guard-row');const details=element('div');details.append(element('b',g.name??g.id),element('small',(g.stars??'—')+' stars · '+g.status));row.append(details);
     const button=element('button','Locate','security-locate');button.type='button';button.dataset.guardId=g.id;button.disabled=!g.locatable;button.setAttribute('aria-label','Locate '+(g.name??g.id));button.onclick=()=>onLocate(g.id);row.append(button);box.append(row);if(focused===g.id&&!button.disabled)button.focus({preventScroll:true});}
   }else{
    const timing=group(root,'Detection');line(timing,'Mean detection delay',data.delay===null?'—':data.delay.toFixed(1)+' park min');line(timing,'Retained samples',data.delaySamples);
    function events(title,rows){const box=group(root,title);if(!rows.length)box.append(element('p','No incidents to show.'));for(const i of rows){const row=element('div',undefined,'security-event');row.append(element('b',i.label),element('small','Severity '+i.severity+' · '+(i.outcome??(i.guardId?'Guard responding':i.detectedBy?'Awaiting response':'Not detected'))));box.append(row);}}
    events('Active incidents',data.incidents);events('Recent outcomes',data.recent);
   }
  }
  return {paint};
 }
 return {create,summarize};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityPanel;
