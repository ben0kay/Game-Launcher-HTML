'use strict';

const ParkResearchPanel=(()=>{
 const statusLabels={
  blocked:'Prerequisites unmet',eligible:'Eligible for discovery',researching:'Researching',
  discovered:'Discovered · blueprint not acquired','acquired-blocked':'Blueprint acquired · requirements unmet',
  available:'Available','research-complete-blocked':'Research complete · requirements unmet'
 };
 const Tree=typeof ParkResearchTree!=='undefined'?ParkResearchTree:require('./research-tree.js');
 const tabIds=['overview','tree','discoveries','milestones'];
 const money=value=>Number.isFinite(value)?'$'+value.toLocaleString('en-US'):'To be set';

 function create({dialog,model,view,thumbnails,tabs,getPark,readWork=()=>undefined,showMilestones,onChange,fundingOptions,setFunding,onOpen=()=>{},motion=()=>true}){
  const doc=dialog.ownerDocument,find=id=>dialog.querySelector('#research-'+id);
  const body=find('body'),detail=find('detail'),filter=find('filter'),kindFilter=find('kind-filter'),field=find('field'),layout=find('layout');
  const panes=new Map(tabIds.slice(1,3).map(id=>[id,find(id+'-nodes')]));
  let selected=null,list=!!doc.defaultView?.matchMedia?.('(max-width: 600px)').matches,lastActive,lastMetrics='',lastStatus='',activeTab=0,lastProgress=null,lastProject=null,lastSetbacks=null,lastFunding='',fundingPreview=false;
  const tabIndex=id=>tabIds.indexOf(id);
  function selectTab(id){activeTab=tabIndex(id);tabs.select(activeTab);body.scrollTop=0;}
  function syncTab(){const index=tabIds.findIndex(id=>find('tab-'+id)?.getAttribute?.('aria-selected')==='true');if(index<0||index===activeTab)return;activeTab=index;selected=null;paintDetails(rowsForDetails);body.scrollTop=0;}
  const tabBar=dialog.querySelector('[role="tablist"]');tabBar?.addEventListener?.('click',syncTab);tabBar?.addEventListener?.('keydown',syncTab);
  const fundingTiers=Object.entries(fundingOptions??{}),fundingSelect=find('funding'),fundingSlider=find('funding-slider'),fundingButtons=[];
  const fieldIcons={all:'🔀',rides:'🎡',attractions:'🎭',commercial:'🛍',scenery:'🌳',facilities:'🏛',engineering:'⚙'};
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
  const describe=rule=>view.describe(rule,getPark());
  function secretArt(){const emblem=node('span',undefined,'asset-secret-emblem');emblem.setAttribute('aria-hidden','true');emblem.append(node('span',undefined,'asset-lock-padlock'));return emblem;}
  function requirementLinks(rule){
   const wrap=node('div',undefined,'research-links');
   function visit(r){
    if(typeof r==='string')wrap.append(button(view.label(r,getPark()),'research-link',()=>navigate(r)));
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
   if(item?view.assetHidden(getPark(),id):!row.discovered){
    detail.append(secretArt(),content);
    content.append(node('strong','Unknown research'),node('p','Fund the appropriate research field to discover this design.'),button('Close details','research-link',()=>{selected=null;paintDetails(rows);}));
    return;
   }
   content.append(node('strong',item?.name??row.title));
   const desc=item?.description??row.description;
   if(desc)content.append(node('p',desc));
   const requirements=item?model.assetAvailability(getPark(),id).unmetRequirements:row.unmetRequirements??row.prerequisites;
   if(item)content.append(node('p',item.w+' × '+item.h+' tiles · Construction '+money(item.cost)));
   else {
    content.append(node('p',statusLabels[row.status]));
    if(row.requiresBlueprint)content.append(node('p','Blueprint acquisition '+money(row.acquisitionFee)));
    else content.append(node('p','Research complete · no blueprint required.'));
    if(Number.isFinite(row.installationCost))content.append(node('p','Installation '+money(row.installationCost)));
    for(const upgrade of row.upgrades??[])content.append(node('p',upgrade.name+' · Installation '+money(upgrade.installationCost)+' · '+upgrade.duration+' game min'));
    for(const addon of row.addons??[]){
     const parents=addon.parents.map(id=>model.items[id]?.name??id).join(', ');
     content.append(node('p',addon.name+' · '+addon.w+' × '+addon.h+' tiles · Construction '+money(addon.cost)+' · Compatible with '+parents));
    }
    for(const assetId of row.assets){
     const asset=model.items[assetId];
     if(!view.assetHidden(getPark(),assetId))content.append(node('p',asset.name+' · Construction '+money(asset.cost)));
    }
    if(row.requiresBlueprint&&row.status==='discovered'&&activeTab!==tabIndex('discoveries')){
     content.append(button('Review discovery & blueprint','research-link',()=>{selectTab('discoveries');paintDetails(rowsForDetails);detail.focus({preventScroll:true});}));
    }else if(row.requiresBlueprint&&row.status==='discovered'){
     const purchase=model.blueprintAvailability(getPark(),id);
     const acquire=button('Acquire blueprint · '+money(purchase.fee),'research-link',()=>{
      const result=model.acquireBlueprint(getPark(),id);
      if(result.ok)onChange(result);
      refresh();detail.focus({preventScroll:true});
     });
     acquire.disabled=!purchase.ok;
     content.append(acquire);
     content.append(node('small',purchase.ok?'One-time payment per park. '+(row.kind==='upgrade'?'Installation costs are separate.':'Construction costs are separate.'):purchase.reason));
     if(purchase.unmetRequirements)content.append(node('p','Purchase requires '+describe(purchase.unmetRequirements)),requirementLinks(purchase.unmetRequirements));
    }else if(row.acquired)content.append(node('p','Blueprint owned · no repeat acquisition fee.'));
    for(const lock of row.assetLocks)if(row.acquired||!row.requiresBlueprint&&row.discovered)content.append(node('small',(view.assetHidden(getPark(),lock.id)?'Unknown asset':model.items[lock.id].name)+' requires '+describe(lock.unmetRequirements)));
    if((row.acquired||!row.requiresBlueprint&&row.discovered)&&row.upgradeRequirements)content.append(node('small','Still needed · '+describe(row.upgradeRequirements)));
   }
   const label=describe(requirements);
   if(label)content.append(node('p','Requires '+label),requirementLinks(requirements));
   const previewId=item?.id??row?.previewAssetId??row?.assets[0];
   const src=previewId&&thumbnails.get(previewId);
   if(src){const img=node('img');img.alt='';img.src=src;detail.append(img);}
   content.append(button('Close details','research-link',()=>{
    const activeId=selected?.kind==='research'?selected.id:null;
    selected=null;paintDetails(rows);
    const previous=[...dialog.querySelectorAll('[data-research-id]')].find(el=>el.dataset.researchId===activeId&&!el.closest('[hidden]'));
    (previous??dialog.querySelector('[role=tab][aria-selected=true]'))?.focus({preventScroll:true});
   }));
   detail.append(content);
  }
  function cards(root,rows,empty){
   const previews=[];
   const branches=node('div',undefined,'research-branches'),byDepth=new Map();
   for(const row of [...rows].sort((a,b)=>a.depth-b.depth)){
    if(!byDepth.has(row.depth)){
     const tier=node('section',undefined,'research-tier');
     if(root===panes.get('tree'))tier.append(node('h3',row.depth===0?'Starting research':'Research tier '+(row.depth+1)));
     byDepth.set(row.depth,tier);branches.append(tier);
    }
    const el=button('', 'research-node',()=>{
     selectTab('discoveries');selected={kind:'research',id:row.id};
     paintDetails(rowsForDetails);
     detail.focus({preventScroll:true});
    });
    if(!row.discovered){
     el.className='research-node research-secret';el.dataset.status=row.status;
     el.setAttribute('aria-label','Unknown research · '+statusLabels[row.status]);
     const copy=node('span',undefined,'research-node-copy');copy.append(node('strong','Unknown research'),node('small',statusLabels[row.status]));
     el.append(secretArt(),copy);byDepth.get(row.depth).append(el);continue;
    }
    el.dataset.researchId=row.id;
    el.dataset.status=row.status;
    const art=node('span',fieldIcons[row.field]??'✦','research-node-art');
    const assetId=row.previewAssetId??row.assets[0];
    if(assetId)previews.push({target:art,id:assetId,apply(src){const img=node('img');img.src=src;img.alt='';art.replaceChildren(img);}});
    const copy=node('span',undefined,'research-node-copy');
    copy.append(node('strong',row.title),node('small',statusLabels[row.status]));
    if(root===panes.get('discoveries')){
     if(row.description)copy.append(node('small',row.description));
     copy.append(node('small',row.requiresBlueprint?(row.acquired?'Blueprint owned':'Blueprint · '+money(row.acquisitionFee)):'Research complete · no blueprint required','research-discovery-price'));
    }
    el.append(art,copy);
    if(row.dependencies.length)copy.append(node('small','Requires '+describe(row.prerequisites)));
    if(root===panes.get('discoveries')){
     const card=node('article',undefined,'research-discovery-card');card.append(el);
     if(row.requiresBlueprint&&!row.acquired&&row.status==='discovered'){
      const purchase=model.blueprintAvailability(getPark(),row.id);
      const buy=button('Acquire blueprint · '+money(purchase.fee),'research-link',()=>{
       const result=model.acquireBlueprint(getPark(),row.id);
       if(result.ok)onChange(result);
       selected={kind:'research',id:row.id};refresh();detail.focus({preventScroll:true});
      });
      buy.disabled=!purchase.ok;
      card.append(buy);
      if(!purchase.ok&&purchase.reason)card.append(node('small',purchase.reason));
     }
     byDepth.get(row.depth).append(card);
    }else byDepth.get(row.depth).append(el);
   }
   root.replaceChildren(rows.length?branches:node('p',empty,'research-empty'));
   thumbnails.observe?.(root,previews);
  }
  let rowsForDetails=[],fieldTitles=new Map();
  function refresh(){
   const park=getPark(),{rows,fields,work,selectedField}=view.snapshot(park,readWork());
   rowsForDetails=rows;
   fieldTitles=new Map(fields.map(group=>[group.id,group.title]));
   if(fundingOptions)syncFunding(work.fundingId);
   const savedFilter=filter.value;
   filter.replaceChildren(option('All fields',''));
   field.replaceChildren(option('Choose a field',''));
   const fieldStatus=find('field-status');
   fieldStatus.replaceChildren();
   const modes=[{id:'all',title:'All Fields — Random',available:fields.some(group=>group.available)},...fields];
   for(const group of modes){
    if(group.id!=='all')filter.append(option(group.title,group.id));
    const choice=option(group.available?group.title:group.title+' · no technologies available',group.id);
    choice.disabled=!group.available;field.append(choice);
    const tile=button('', 'research-field-card',()=>{
     field.value=group.id;field.onchange();
    });
    tile.disabled=!group.available;
    if(group.id==='all')tile.className+=' research-field-random';
    tile.setAttribute('aria-pressed',String(group.id===selectedField));
    tile.append(node('span',fieldIcons[group.id]??'✦','research-field-icon'),node('strong',group.title),node('small',group.available?(group.id==='all'?'Automatic selection':group.id===selectedField?'Selected':'Available'):'Coming later'));
    fieldStatus.append(tile);
   }
   field.disabled=!fields.some(group=>group.available);
   filter.value=fields.some(group=>group.id===savedFilter)?savedFilter:'';
   field.value=selectedField??'';
   lastActive=work.activeId;
   paintLive(work);
   const counts=find('overview-counts');if(counts){const discovered=rows.filter(r=>r.discovered).length,owned=rows.filter(r=>r.acquired).length;counts.textContent=discovered+' / '+rows.length+' designs discovered · '+owned+' blueprints owned';}
   Tree.render({root:panes.get('tree'),rows,fields,filter:filter.value,kind:kindFilter.value,node,button,secretArt,fieldIcons,statusLabels,describe,thumbnails,onSelect(row){selectTab('tree');selected={kind:'research',id:row.id};paintDetails(rowsForDetails);detail.focus({preventScroll:true});}});
   cards(panes.get('discoveries'),rows.filter(row=>row.discovered),'No discoveries yet. Fund a research field to begin.');
   paintDetails(rows);
   showMilestones(find('milestones'));
  }
  function showFunding(index){
   const [id,tier]=fundingTiers[index]??fundingTiers[0]??[];
   if(!tier)return;
   fundingSlider.value=String(index);fundingSlider.setAttribute('aria-valuetext',tier.label+', '+money(tier.daily)+' per working day, '+Math.round(tier.multiplier*100)+'% research output');
   find('funding-level').textContent=tier.label;
   find('funding-amount').textContent=money(tier.daily);
   find('funding-multiplier').textContent=Math.round(tier.multiplier*100)+'% research output';
   find('funding-visual').style.width=(index/Math.max(1,fundingTiers.length-1)*100)+'%';
   fundingButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  function syncFunding(id){
   const index=fundingTiers.findIndex(([key])=>key===id);
   if(index<0)return;
   if(lastFunding!==id){lastFunding=id;fundingSelect.value=id;}
   if(!fundingPreview)showFunding(index);
  }
  function commitFunding(index){
   const id=fundingTiers[index]?.[0];if(!id)return;
   fundingPreview=false;fundingSelect.value=id;
   if(lastFunding!==id)setFunding(id);
   syncFunding(id);live();
  }
  function paintLive(work){
   const waiting=work.waitingReason??'Build a Research Centre and hire scientists to begin.';
   if(waiting!==lastStatus){find('waiting').textContent=waiting;lastStatus=waiting;}
   const progress=Math.max(0,Math.min(100,Number.parseFloat(work.progress)||0));
   const bar=find('progress-bar'),card=find('live-card'),running=!!work.activeId&&work.running===true;
   card.dataset.motion=motion()?'on':'off';
   card.dataset.running=running?'yes':'no';
   const changedProject=lastProject!==work.activeId,setbacks=Number.parseInt(work.setbacks,10)||0;
   if(changedProject||lastProgress===null||setbacks<lastSetbacks)card.dataset.effect='none';
   else if(setbacks>lastSetbacks)card.dataset.effect='setback';
   else if(progress>lastProgress)card.dataset.effect='none';
   lastProject=work.activeId;lastProgress=progress;lastSetbacks=setbacks;
   bar.value=progress;find('progress-fill').style.width=progress+'%';
   find('progress-number').textContent=progress+'%';
   const active=rowsForDetails.find(r=>r.id===work.activeId);
   const category=field.value!=='all'&&active&&fieldTitles.get(active.field);
   find('current-title').textContent=active?(active.discovered?active.title:category?'Unknown '+category+' research':'Unknown research'):'Awaiting research';
   find('project-symbol').textContent=active?'?':'·';
   find('project-status').textContent=running?'Research in progress':active?'Research on hold':'Awaiting project';
   if(fundingOptions&&work.fundingId!==lastFunding)syncFunding(work.fundingId);
   const key=JSON.stringify([work.capacity,work.output,work.teamCounts,work.postCapacity,work.breakthroughChance,work.ordinaryChance,work.setbackChance,!!work.probabilities,work.latestOutcome,work.latestOutcomeKind,work.setbacks]);
   if(key===lastMetrics)return;
   lastMetrics=key;
   const metrics=find('metrics');metrics.replaceChildren();
   const pair=(label,value,cls)=>{const item=node('div',undefined,cls);item.append(node('dt',label),node('dd',value??'—'));metrics.append(item);return item;};
   const staff=pair('Working scientists',work.capacity,'research-stat research-stat-staff');
   const staffArt=node('span',undefined,'research-scientist-icons');staffArt.setAttribute('aria-hidden','true');
   const counts=work.teamCounts??[],limit=12,occupied=counts.reduce((sum,count)=>sum+count,0);
   let shown=0;
   for(let i=counts.length-1;i>=0&&shown<limit;i--)for(let j=0;j<counts[i]&&shown<limit;j++,shown++){
    const person=node('i',undefined,'research-scientist');person.dataset.stars=String(i+1);person.title=(i+1)+'-star scientist';staffArt.append(person);
   }
   const total=Math.max(occupied,work.postCapacity??0);
   for(;shown<Math.min(total,limit);shown++)staffArt.append(node('i',undefined,'research-scientist research-post-empty'));
   if(total>limit)staffArt.append(node('small','+'+(total-limit)+' posts'));
   staff.append(staffArt);
   pair('Research speed',work.output,'research-stat research-stat-speed');
   pair('Project setbacks',work.setbacks,'research-stat research-stat-setbacks');
   const probs=work.probabilities,valid=!!probs&&['breakthrough','progress','setback'].every(k=>Number.isFinite(probs[k])&&probs[k]>=0&&probs[k]<=1);
   const oddsBar=find('odds-bar');oddsBar.dataset.available=valid?'yes':'no';
   for(const [kind,label] of [['breakthrough','Breakthrough'],['progress','Progress'],['setback','Setback']]){
    find('odds-'+kind).style.width=(valid?probs[kind]*100:0)+'%';
    find('odds-'+kind+'-label').textContent=label+' '+(valid?(probs[kind]*100).toFixed(1)+'%':'—');
   }
   const outcome=find('latest-outcome');outcome.textContent=work.latestOutcome??'No checkpoint outcome yet';outcome.dataset.kind=work.latestOutcomeKind??'none';
  }
  function live(){
   if(!dialog.open)return;
   const work=readWork()??{};
   if(work.activeId!==lastActive){refresh();return;}
   paintLive(work);
  }
  function navigate(ref){
   const [kind,id]=ref.replace(/^blueprint:/,'research:').split(':');
   if(kind==='milestone'){
    selected=null;selectTab('milestones');refresh();
    const heading=[...find('milestones').querySelectorAll('[data-milestone-id]')].find(el=>el.dataset.milestoneId===id);
    heading?.focus();
   }else{
    selected={kind,id};selectTab(rowsForDetails.find(r=>r.id===id)?.discovered?'discoveries':'tree');refresh();detail.focus({preventScroll:true});body.scrollTop=0;
   }
  }
  function open(ref){
   if(!dialog.open){selected=null;selectTab('overview');dialog.showModal();}
   if(ref)navigate(ref);
   else refresh();
   onOpen();
  }
  function openAsset(id){
   open();
   if(view.assetHidden(getPark(),id)){selected=null;selectTab('overview');paintDetails(rowsForDetails);return;}
   const dependencies=view.dependencies(id);
   if(dependencies.length===1&&!dependencies[0].startsWith('milestone:')){navigate(dependencies[0].replace(/^blueprint:/,'research:'));return;}
   selected={kind:'asset',id};selectTab('tree');paintDetails(rowsForDetails);detail.focus({preventScroll:true});body.scrollTop=0;
  }
  if(fundingTiers.length){
   fundingTiers.forEach(([id,tier],i)=>{
    fundingSelect.append(option(tier.label+' · '+money(tier.daily)+'/day',id));
    const tick=button('', 'research-funding-tick',()=>commitFunding(i));
    tick.append(node('strong',tier.label),node('small',money(tier.daily)));
    fundingButtons.push(tick);find('funding-ticks').append(tick);
   });
   fundingSlider.min='0';fundingSlider.max=String(fundingTiers.length-1);fundingSlider.step='1';
   fundingSlider.oninput=()=>{fundingPreview=true;showFunding(Number(fundingSlider.value));};
   fundingSlider.onchange=()=>commitFunding(Number(fundingSlider.value));
   fundingSlider.onblur=()=>{if(fundingPreview){fundingPreview=false;syncFunding(lastFunding);}};
   fundingSelect.onchange=()=>{const index=fundingTiers.findIndex(([id])=>id===fundingSelect.value);if(index>=0)commitFunding(index);};
   find('funding-console').hidden=false;fundingSelect.hidden=true;
  }
  filter.onchange=refresh;
  kindFilter.onchange=refresh;
  field.onchange=()=>{
   if(model.selectResearchField(getPark(),field.value)){filter.value=field.value==='all'?'':field.value;onChange();}
   refresh();
  };
  function syncLayout(){layout.setAttribute('aria-pressed',String(list));layout.textContent=list?'Tree view':'List view';body.classList.toggle('research-list',list);}
  layout.onclick=()=>{list=!list;syncLayout();};syncLayout();
  function openDiscovery(id){open();selectTab('discoveries');selected={kind:'research',id};paintDetails(rowsForDetails);detail.focus({preventScroll:true});}
  return {open,openAsset,openDiscovery,live,refresh:()=>{if(dialog.open)refresh();}};
 }
 // A queued, transient notification independent of the research window and save data.
 function createNotice({root,dialog,getRow,thumbnails,openDiscovery,onReveal=()=>{},motion=()=>true,delay=12000,clock=globalThis}){
  const doc=root.ownerDocument,queue=[];
  let current=null,timer=null,fxTimer=null;
  const shown=new Set(),find=id=>root.querySelector('#'+id),fx=find('research-notice-fx');
  const palette=['#ffce45','#ff557e','#59e5ef','#a88cff','#70ef94','#fff5cc'];
  function stopCelebration(){
   if(fxTimer!==null)clock.clearTimeout(fxTimer);
   fxTimer=null;root.dataset.celebrating='no';fx.replaceChildren();
  }
  // Small screen-space equivalent of the ride completion fountain.
  // Fixed geometry, no simulation RNG or per-frame JS; only 40 transient nodes.
  function celebrate(){
   if(!motion()||doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
   root.dataset.celebrating='yes';
   const pieces=[];
   function particle(kind,x,y,dx,dy,spin,delay,life,color){
    const el=doc.createElement('span');el.className='research-celebration-piece '+kind;
    for(const [key,value] of Object.entries({'--x':x+'%','--y':y+'%','--dx':dx+'px','--dy':dy+'px','--spin':spin+'deg','--delay':delay+'ms','--life':life+'ms','--colour':color}))el.style.setProperty(key,value);
    pieces.push(el);
   }
   for(let i=0;i<24;i++){
    const side=i%4,t=(Math.floor(i/4)+.5)/6,dir=side===0?-1:side===1?1:0;
    const x=side===0?0:side===1?100:t*100,y=side===2?0:side===3?100:t*100;
    const dx=dir*(36+i%5*11)+(dir===0?(i%3-1)*42:0);
    const dy=side===3?55+i%4*12:side===2?-35-i%4*12:35+i%5*10;
    particle(i%4===0?'ribbon':'confetti',x,y,dx,dy,(i%2?-1:1)*(150+i*19),180+i%6*48,1050+i%4*120,palette[i%palette.length]);
   }
   for(let b=0;b<2;b++)for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=42+(i%2)*12;
    particle('spark',b?88:12,5,Math.cos(a)*r,Math.sin(a)*r, i*45,420+b*190,780,palette[(i+b*2)%palette.length]);
   }
   fx.replaceChildren(...pieces);
   fxTimer=clock.setTimeout(stopCelebration,1950);
  }
  function host(){
   const parent=dialog.open?dialog:doc.body;
   if(root.parentNode===parent)return;
   if(current&&!root.hidden)stopCelebration();
   if(root.matches?.(':popover-open'))root.hidePopover();
   parent.append(root);
   if(current&&!root.hidden)root.showPopover?.();
  }
  function hide(){
   if(timer!==null)clock.clearTimeout(timer);
   timer=null;stopCelebration();
   if(root.matches?.(':popover-open'))root.hidePopover();
   root.hidden=true;current=null;
  }
  function next(){
   hide();if(!queue.length)return;
   current=queue.shift();const def=getRow(current);
   if(!def){next();return;}
   const assetId=def.previewAssetId??def.assets[0];
   const image=find('research-notice-art'),src=assetId&&thumbnails.get(assetId);
   image.replaceChildren();
   if(src){const img=doc.createElement('img');img.src=src;img.alt='';image.append(img);}
   else image.textContent='✦';
   find('research-notice-title').textContent=def.title;
   find('research-notice-fee').textContent=def.requiresBlueprint?money(def.acquisitionFee)+' blueprint · one-time purchase':'Research complete · no blueprint required';
   root.dataset.motion=motion()?'on':'off';
   host();root.hidden=false;
   if(!root.matches?.(':popover-open'))root.showPopover?.();
   shown.add(current);celebrate();
   onReveal(current);
   timer=clock.setTimeout(next,delay);
  }
  find('research-notice-dismiss').onclick=next;
  find('research-notice-view').onclick=()=>{const id=current;if(!id)return;next();openDiscovery(id);host();};
  return {show(id){if(shown.has(id)||id===current||queue.includes(id))return;queue.push(id);if(!current)next();},syncHost:host,clear(){queue.length=0;shown.clear();hide();}};
 }
 function createUnread({getPark,paint}){
  const ids=()=>getPark().progression.unreadResearch??[];
  function refresh(){paint(ids().length);}
  function add(id){
   const progress=getPark().progression;
   if(!progress.completedResearch.includes(id)||ids().includes(id))return;
   progress.unreadResearch=[...ids(),id];refresh();
  }
  function viewed(){delete getPark().progression.unreadResearch;refresh();}
  return {add,viewed,refresh};
 }
 // Only visible buttons spend their finite glow time. IntersectionObserver handles
 // hidden ancestors, clipped mobile tabs and viewport changes without game-loop polling.
 function createCatalogueGlow({catalogue,hidden,root,motion=()=>true}){
  const duration=1400,iterations=3,total=duration*iterations;
  const doc=root.ownerDocument,win=doc.defaultView;
  const pending=new Map(),targets=new Map();
  const glow={boxShadow:'inset 0 0 0 2px #f0d08b, inset 0 0 24px #e7bd6977, 0 0 10px #e7bd6966'};
  let watching=false;
  const blocked=()=>doc.hidden||!!doc.querySelector('dialog[open],#research-notice:not([hidden])');
  const mainKey=category=>JSON.stringify([category]);
  const groupKey=(category,key)=>JSON.stringify([category,key]);
  function stopWatching(){
   if(pending.size||!watching)return;
   watching=false;intersections.disconnect();overlays.disconnect();
   doc.removeEventListener('visibilitychange',refresh);
  }
  function detach(record){
   if(record.animation){
    record.elapsed=Math.min(total,Math.max(0,Number(record.animation.currentTime)||0));
    record.animation.onfinish=null;record.animation.cancel();record.animation=null;
   }
   if(record.button){intersections.unobserve(record.button);targets.delete(record.button);}
   record.button=null;record.visible=false;
  }
  function finish(record){
   detach(record);pending.delete(record.key);stopWatching();
  }
  function update(record){
   const button=record.button;
   const visible=record.visible&&button?.isConnected&&!blocked()&&
    (!button.checkVisibility||button.checkVisibility({opacityProperty:true,visibilityProperty:true}));
   if(!visible){record.animation?.pause();return;}
   if(!record.animation){
    if(record.elapsed>=total){finish(record);return;}
    if(typeof button.animate!=='function')return;
    const animation=motion()?button.animate([{},glow,{}],{duration,iterations,easing:'ease-in-out'}):
     button.animate([glow,glow],{duration:total});
    animation.currentTime=record.elapsed;
    animation.onfinish=()=>finish(record);record.animation=animation;
   }
   record.animation.play();
  }
  function refresh(){for(const record of pending.values())update(record);}
  const intersections=new win.IntersectionObserver(entries=>{
   for(const entry of entries){
    const record=targets.get(entry.target);
    if(!record)continue;
    record.visible=entry.isIntersecting&&entry.intersectionRatio>=.5;
    update(record);
   }
  },{threshold:[0,.5]});
  const overlays=new win.MutationObserver(refresh);
  function watch(){
   if(watching)return;
   watching=true;
   // The notice and native dialogs can obscure the park even when its geometry is visible.
   for(const el of doc.querySelectorAll('dialog,#research-notice'))
    overlays.observe(el,{attributes:true,attributeFilter:['open','hidden']});
   doc.addEventListener('visibilitychange',refresh);
  }
  function attach(record,button){
   if(record.button===button)return;
   detach(record);
   if(record.elapsed>=total){finish(record);return;}
   record.button=button;targets.set(button,record);intersections.observe(button);
  }
  function queue(key,button){
   const old=pending.get(key),previous=button??old?.button;
   if(old)detach(old);
   const record={key,button:null,visible:false,elapsed:0,animation:null};
   pending.set(key,record);watch();
   if(previous)attach(record,previous);
  }
  function notify(before,after){
   const revealed=id=>hidden(before,id)&&!hidden(after,id);
   for(const [key,entry] of Object.entries(catalogue)){
    const button=root.querySelector('[data-cat="'+key+'"]');
    if(!button)continue;
    const matches=(entry.groups??[]).filter(g=>g.ids.some(revealed));
    if(!matches.length&&!(entry.ids??[]).some(revealed))continue;
    queue(mainKey(key),button);
    for(const g of matches)queue(groupKey(key,g.key));
   }
  }
  function group(category,key,button){
   const record=pending.get(groupKey(category,key));
   if(record)attach(record,button);
  }
  function reset(){
   for(const record of pending.values())detach(record);
   pending.clear();stopWatching();
  }
  return {notify,group,reset};
 }
 return {create,createNotice,createUnread,createCatalogueGlow};
})();

if(typeof module!=='undefined')module.exports=ParkResearchPanel;
