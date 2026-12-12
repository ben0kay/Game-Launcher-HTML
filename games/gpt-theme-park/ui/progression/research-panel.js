'use strict';

const ParkResearchPanel=(()=>{
 const statusLabels={
  blocked:'Prerequisites unmet',eligible:'Eligible for discovery',researching:'Researching',
  discovered:'Discovered · blueprint not acquired','acquired-blocked':'Blueprint acquired · requirements unmet',
  available:'Available'
 };
 const tabIds=['tree','discoveries','upgrades','milestones'];
 const money=value=>Number.isFinite(value)?'$'+value.toLocaleString('en-US'):'To be set';

 function create({dialog,model,view,thumbnails,tabs,getPark,readWork=()=>undefined,showMilestones,onChange,fundingOptions,setFunding}){
  const doc=dialog.ownerDocument,find=id=>dialog.querySelector('#research-'+id);
  const body=find('body'),detail=find('detail'),filter=find('filter'),field=find('field'),layout=find('layout');
  const panes=new Map(tabIds.slice(0,3).map(id=>[id,find(id+'-nodes')]));
  let selected=null,list=false;
  const node=(tag,text,css)=>{
   const el=doc.createElement(tag);
   if(text!==undefined)el.textContent=text;
   if(css)el.className=css;
   return el;
  };
  function button(text,css,action){
   const el=node('button',text,css);el.type='button';el.onclick=action;return el;
  }
  function option(text,value){
   const el=node('option',text);el.value=value;return el;
  }
  function requirementLinks(rule){
   const wrap=node('div',undefined,'research-links');
   function visit(r){
    if(typeof r==='string')wrap.append(button(view.label(r),'research-link',()=>navigate(r)));
    else if(r)for(const rules of Array.isArray(r)?[r]:Object.values(r))for(const child of rules)visit(child);
   }
   visit(rule);
   return wrap;
  }
  function paintDetails(rows){
   detail.hidden=!selected;detail.replaceChildren();
   if(!selected)return;
   const id=selected.id,item=selected.kind==='asset'?model.items[id]:null,row=rows.find(entry=>entry.id===id);
   if(!item&&!row){detail.hidden=true;return;}
   const content=node('div',undefined,'guide-card-body');
   content.append(node('strong',item?.name??row.title));
   const desc=item?.description??row.description;
   if(desc)content.append(node('p',desc));
   const requirements=item?model.assetAvailability(getPark(),id).unmetRequirements:row.unmetRequirements??row.prerequisites;
   if(item)content.append(node('p',item.w+' × '+item.h+' tiles · Construction '+money(item.cost)));
   else {
    content.append(node('p',statusLabels[row.status]));
    content.append(node('p','Blueprint acquisition '+money(row.acquisitionFee)));
    if(Number.isFinite(row.installationCost))content.append(node('p','Installation '+money(row.installationCost)));
    for(const assetId of row.assets){
     const asset=model.items[assetId];
     content.append(node('p',asset.name+' · Construction '+money(asset.cost)));
    }
    if(row.status==='discovered'){
     const purchase=model.blueprintAvailability(getPark(),id);
     const acquire=button('Acquire blueprint · '+money(purchase.fee),'research-link',()=>{
      const result=model.acquireBlueprint(getPark(),id);
      if(result.ok)onChange(result);
      refresh();detail.focus({preventScroll:true});
     });
     acquire.disabled=!purchase.ok;
     content.append(acquire);
     content.append(node('small',purchase.ok?'One-time payment per park. Construction costs are separate.':purchase.reason));
     if(purchase.unmetRequirements)content.append(node('p','Purchase requires '+view.describe(purchase.unmetRequirements)),requirementLinks(purchase.unmetRequirements));
    }else if(row.acquired)content.append(node('p','Blueprint owned · no repeat acquisition fee.'));
    for(const lock of row.assetLocks)if(row.acquired)content.append(node('small',model.items[lock.id].name+' requires '+view.describe(lock.unmetRequirements)));
    if(row.acquired&&row.upgradeRequirements)content.append(node('small','Still needed · '+view.describe(row.upgradeRequirements)));
   }
   const label=view.describe(requirements);
   if(label)content.append(node('p','Requires '+label),requirementLinks(requirements));
   const previewId=item?.id??row?.previewAssetId??row?.assets[0];
   const src=previewId&&thumbnails.get(previewId);
   if(src){const img=node('img');img.alt='';img.src=src;detail.append(img);}
   content.append(button('Close details','research-link',()=>{
    const activeId=selected?.kind==='research'?selected.id:null;
    selected=null;paintDetails(rows);
    const previous=[...dialog.querySelectorAll('[data-research-id]')].find(el=>el.dataset.researchId===activeId&&!el.closest('[hidden]'));
    (previous??dialog.querySelector('[role=tab][aria-selected=true]')).focus({preventScroll:true});
   }));
   detail.append(content);
  }
  function cards(root,rows,empty){
   const branches=node('div',undefined,'research-branches'),byDepth=new Map();
   for(const row of [...rows].sort((a,b)=>a.depth-b.depth)){
    if(!byDepth.has(row.depth)){
     const tier=node('section',undefined,'research-tier');
     if(root===panes.get('tree'))tier.append(node('h3',row.depth===0?'Starting research':'Research tier '+(row.depth+1)));
     byDepth.set(row.depth,tier);branches.append(tier);
    }
    const el=button(row.title,'research-node',()=>{
     selected={kind:'research',id:row.id};
     paintDetails(rowsForDetails);
     detail.focus({preventScroll:true});
    });
    el.dataset.researchId=row.id;
    el.append(node('small',statusLabels[row.status]));
    if(row.dependencies.length)el.append(node('small','Requires '+view.describe(row.prerequisites)));
    byDepth.get(row.depth).append(el);
   }
   root.replaceChildren(rows.length?branches:node('p',empty));
  }
  let rowsForDetails=[];
  function refresh(){
   const park=getPark(),{rows,fields,work,selectedField}=view.snapshot(park,readWork());
   rowsForDetails=rows;
   if(fundingOptions)find('funding').value=work.fundingId;
   const savedFilter=filter.value;
   filter.replaceChildren(option('All fields',''));
   field.replaceChildren(option('Choose a field',''));
   const fieldStatus=find('field-status');
   fieldStatus.replaceChildren();
   for(const group of fields){
    filter.append(option(group.title,group.id));
    const choice=option(group.available?group.title:group.title+' · no technologies available',group.id);
    choice.disabled=!group.available;field.append(choice);
    if(!group.available)fieldStatus.append(node('small',group.title+' · no technologies available'));
   }
   field.disabled=!fields.some(group=>group.available);
   filter.value=fields.some(group=>group.id===savedFilter)?savedFilter:'';
   field.value=selectedField??'';
   const waiting=work.waitingReason??'Research work begins when Research Centres and lab work are available.';
   find('waiting').textContent=waiting;
   const metrics=find('metrics');
   metrics.replaceChildren();
   for(const [label,value] of [['Funding',work.funding],['Team capacity',work.capacity],
    ['Effective output',work.output],['Progress',work.progress],['Breakthrough chance',work.breakthroughChance]]){
    const pair=node('div');pair.append(node('dt',label),node('dd',value??'—'));metrics.append(pair);
   }
   const shown=rows.filter(row=>!filter.value||row.field===filter.value);
   cards(panes.get('tree'),shown,filter.value?'No technologies are registered in this field.':'No research technologies are registered yet.');
   cards(panes.get('discoveries'),rows.filter(row=>row.discovered&&!row.acquired),'No blueprints awaiting acquisition.');
   cards(panes.get('upgrades'),rows.filter(row=>row.kind==='upgrade'),'No upgrade designs are registered yet.');
   paintDetails(rows);
   showMilestones(find('milestones'));
  }
  function navigate(ref){
   const [kind,id]=ref.replace(/^blueprint:/,'research:').split(':');
   if(kind==='milestone'){
    selected=null;tabs.select(3);refresh();
    const heading=[...find('milestones').querySelectorAll('[data-milestone-id]')].find(el=>el.dataset.milestoneId===id);
    heading?.focus();
   }else{
    selected={kind,id};tabs.select(0);refresh();detail.focus({preventScroll:true});body.scrollTop=0;
   }
  }
  function open(ref){
   if(!dialog.open){selected=null;tabs.select(0);dialog.showModal();}
   if(ref)navigate(ref);
   else refresh();
  }
  function openAsset(id){
   open();
   const dependencies=view.dependencies(id);
   if(dependencies.length===1&&!dependencies[0].startsWith('milestone:')){navigate(dependencies[0].replace(/^blueprint:/,'research:'));return;}
   selected={kind:'asset',id};tabs.select(0);paintDetails(rowsForDetails);detail.focus({preventScroll:true});body.scrollTop=0;
  }
  if(fundingOptions){
   const funding=find('funding');
   for(const [id,tier] of Object.entries(fundingOptions)){
    funding.append(option(tier.label+' · $'+tier.daily+'/day',id));
   }
   funding.onchange=()=>{setFunding(funding.value);refresh();};
  }
  filter.onchange=refresh;
  field.onchange=()=>{
   if(model.selectResearchField(getPark(),field.value)){filter.value=field.value;onChange();}
   refresh();
  };
  layout.onclick=()=>{list=!list;layout.setAttribute('aria-pressed',String(list));body.classList.toggle('research-list',list);};
  return {open,openAsset,refresh:()=>{if(dialog.open)refresh();}};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkResearchPanel;
