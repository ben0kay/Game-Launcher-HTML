'use strict';
// The existing insight rail owns opening/closing and the staff patrol overlay.
const ParkOperationsPanel=(()=>{
 const groups={construction:'Construction',maintenance:'Repairs & servicing',retrofits:'Upgrades',cleaning:'Cleaning & waste',posts:'Stationary posts',other:'Other work'};
 function create({$,doc,getData,onLocate,onCleanliness,onTab}){
  const tabs=[...$('staff-dashboard-tabs').querySelectorAll('button')],panels=['overview','employees','work'];
  let tab='overview',filter='all',lastSignature='',targets=new Map();
  const set=(id,value)=>{const node=$(id),text=String(value);if(node.textContent!==text)node.textContent=text};
  const el=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
  function select(next,notify=true){
   if(!panels.includes(next))return;
   tab=next;lastSignature='';
   for(const button of tabs)button.setAttribute('aria-pressed',String(button.dataset.staffTab===tab));
   for(const id of panels)$('staff-tab-'+id).hidden=id!==tab;
   if(notify)onTab();
  }
  for(const button of tabs)button.onclick=()=>select(button.dataset.staffTab);
  $('staff-work-filter').onchange=()=>{filter=$('staff-work-filter').value;lastSignature='';onTab()};
  $('staff-cleaning-link').onclick=onCleanliness;
  function reset(){filter='all';$('staff-work-filter').value='all';targets.clear();lastSignature='';select('overview',false);}
  function button(key,label){
   const b=el('button','staff-dashboard-locate','Locate');b.type='button';b.title='Locate '+label;b.setAttribute('aria-label',b.title);
   b.onclick=()=>{const target=targets.get(key);if(target)onLocate(target)};return b;
  }
  function displayRows(id,rows,make){const root=$(id);root.replaceChildren(...rows.map(make));}
  function paint(){
   if(tab==='employees')return;
   const d=getData();if(!d)return;
   const money=ParkOperations.money;
   set('staff-overview-total',d.total);set('staff-overview-mood',d.mood===null?'—':d.mood+'%');set('staff-overview-wages',money(d.payroll.daily));
   set('staff-overview-boredom',d.boredom===null?'—':d.boredom+'%');set('staff-overview-training',d.training);set('staff-overview-risk',d.risk);
   const alerts=[];
   if(d.payroll.suspended)alerts.push('Payroll paused — insufficient funds');
   if(d.low)alerts.push(d.low+' with low happiness');
   if(d.risk)alerts.push(d.risk+' resignation warning(s)');
   if(d.leaving)alerts.push(d.leaving+' leaving employment');
   if(d.welfareDemand)alerts.push(d.welfareDemand+' reporting welfare problems');
   if(d.disconnected)alerts.push(d.disconnected+' disconnected patrol(s)');
   if(d.longWait)alerts.push(d.longWait+' long-waiting or due task(s)');
   set('staff-overview-alerts',alerts.join(' · ')||'No current staff alerts');
   set('staff-cleaning-counts',d.cleaning.ground+' ground mess · '+d.cleaning.fullBins+' full bins · '+d.cleaning.closedToilets+' closed toilets');
   targets=new Map();
   const visible=d.rows.filter(r=>filter==='all'||r.category===filter),limited=visible.slice(0,ParkOperations.ROW_LIMIT),sites=d.welfare.slice(0,ParkOperations.ROW_LIMIT);
   for(const site of sites)targets.set('w:'+site.key,{build:site.build});
   for(const row of limited)targets.set(row.id,row);
   set('staff-work-count',visible.length+' task(s)'+(visible.length>limited.length?' · showing '+limited.length:'')+' · '+d.longWait+' long-waiting or due');
   set('staff-welfare-count',d.welfare.length+' facilities'+(d.welfare.length>sites.length?' · showing '+sites.length:''));
   const signature=JSON.stringify({tab,filter,roles:d.roles,sites:sites.map(s=>[s.key,s.name,s.available,s.connected,s.capacity,s.occupied,s.reserved]),rows:limited.map(r=>[r.id,r.name,r.label,r.status,r.longWait,r.worker?.name,!!r.build,r.entry]),groups:d.groups});
   if(signature===lastSignature)return;lastSignature=signature;
   if(tab==='overview'){
    displayRows('staff-role-coverage',d.roles,role=>{
     const card=el('div','staff-dashboard-role'),head=el('div','staff-dashboard-line'),bar=el('div','staff-dashboard-bar');
     head.append(el('strong','',role.name+' · '+role.total),el('span','',money(role.wages)+'/day'));
     const assigned=el('span','staff-dashboard-assigned'),roaming=el('span','staff-dashboard-roaming'),breaks=el('span','staff-dashboard-breaks');
     for(const [node,n] of [[assigned,role.assigned],[roaming,role.roaming],[breaks,role.breaks]])node.style.width=(100*n/role.total)+'%';
     bar.append(assigned,roaming,breaks);card.append(head,bar,el('small','',role.assigned+' assigned · '+role.roaming+' roaming · '+role.breaks+' welfare/travel · '+role.unavailable+' unavailable'));return card;
    });
    displayRows('staff-welfare-list',sites,site=>{
     const row=el('div','staff-dashboard-row'),body=el('div','');
     body.append(el('strong','',site.name),el('small','',site.occupied+' / '+site.capacity+' occupied · '+site.reserved+' reserved · '+(!site.connected?'Disconnected':!site.available?'Unavailable':site.occupied+site.reserved>=site.capacity?'Full':'Open')));
     row.append(body,button('w:'+site.key,site.name));return row;
    });
   }else{
    set('staff-work-groups',d.groups.map(g=>(groups[g.id]??g.id)+': '+g.total).join(' · ')||'No outstanding registered work');
    displayRows('staff-work-list',limited,row=>{
     const card=el('div','staff-dashboard-row'),body=el('div','');
     body.append(el('strong','',row.name),el('small','',row.label+' · '+row.status+(row.longWait?' · Long wait/due':'')+(row.worker?' · '+row.worker.name:'')));
     if(row.longWait||row.status==='Access unavailable')card.dataset.warning='true';
     card.append(body);if(row.build||row.worker||Number.isInteger(row.entry))card.append(button(row.id,row.name));return card;
    });
   }
  }
  select('overview',false);
  return {paint,select,reset,get tab(){return tab}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkOperationsPanel;
