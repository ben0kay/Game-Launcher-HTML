'use strict';

const ParkInspectorUpgrades=(()=>{
 const labels={conditionDecayMultiplier:'Condition wear rate',breakdownRiskMultiplier:'Breakdown hazard rate',boardingSpeedMultiplier:'Loading speed',serviceSpeedMultiplier:'Service speed',staffWelfareCapacityMultiplier:'Staff capacity',staffLeisureReliefMultiplier:'Boredom relief',staffLeisureMoodMultiplier:'Happiness recovery'};
 const reasons={blueprint:'Acquire the blueprint first',requirements:'Park requirements unmet',prerequisites:'Earlier upgrades required',exclusive:'Conflicts with an installed upgrade',construction:'Finish construction first','active-work':'Another retrofit is in progress',cash:'Insufficient funds'};
 const states={discovered:'Discovered · blueprint required',blocked:'Requirements unmet',available:'Available',installing:'Installing',installed:'Installed'};
 const money=n=>Number.isFinite(n)?'$'+n.toLocaleString('en-US'):'—';
 const percent=n=>Math.round(n*1000)/10+'%';
 const addonEffects=item=>Object.entries(item.linkedAddon.stats??{}).map(([key,value])=>(labels[key]??key)+': '+percent(value)).join(' · ');
 function create({$,doc,M,actions}){
  const nodes=[];let selected=null,opened=false;
  const drawer=$('upgrade-inspector'),toggle=$('building-upgrades-open');
  function setOpen(value){opened=value;drawer.hidden=!value;toggle.setAttribute('aria-expanded',String(value));}
  function clear(){for(const n of nodes){n.root.hidden=true;set(n.heading,'');set(n.detail,'');set(n.button,'');n.button.onclick=null;}}
  $('building-upgrades-close').addEventListener('click',()=>{setOpen(false);clear();toggle.focus({preventScroll:true});});
  function make(){
   const root=doc.createElement('li'),kind=doc.createElement('span'),heading=doc.createElement('strong'),detail=doc.createElement('small'),button=doc.createElement('button');
   root.className='upgrade-inspector-row';kind.className='upgrade-card-kind';button.type='button';button.className='inspector-action inspector-action-primary upgrade-card-action';
   root.append(kind,heading,detail,button);$('building-upgrade-list').append(root);
   return {root,kind,heading,detail,button};
  }
  function set(el,value){if(el.textContent!==value)el.textContent=value;}
  return [{
   id:'building-upgrades',root:'building-upgrades-open',
   bind:on=>on('building-upgrades-open','click',ctx=>{setOpen(!opened);if(opened){render(ctx);$('building-upgrades-close').focus({preventScroll:true});}else clear();}),
   matches:({b})=>!!M.upgradeState&&M.upgrades.forAsset(b.id).length>0||M.linked?.forParent(b.id).length>0,
   paint(ctx){
    if(selected!==ctx.b){selected=ctx.b;setOpen(false);clear();}
    if(opened)render(ctx);
   },
   deactivate(){selected=null;setOpen(false);clear();}
  }];
  function render({b,state,crew}){
    set($('upgrade-building-name'),M.items[b.id].name);
    const rows=M.upgradeState.rows(state,b);
    for(const [i,row] of rows.entries()){
     const n=nodes[i]??(nodes[i]=make());
     n.root.hidden=false;n.button.hidden=false;
     n.root.dataset.state=row.state;n.root.dataset.kind='retrofit';set(n.kind,'⬡ Internal retrofit');
     if(row.state==='undiscovered'){
      set(n.heading,'🔒 Unknown upgrade');set(n.detail,'Discover designs through research.');
      set(n.button,'Open research');n.button.disabled=false;n.button.onclick=()=>actions.openResearch();
      continue;
     }
     set(n.heading,row.name+' · '+states[row.state]);
     const needsBlueprint=Number.isFinite(row.blueprintFee);
     const lines=[row.description,(needsBlueprint?'Blueprint: '+(row.acquired?'Owned':money(row.blueprintFee)):'Research complete')+
      ' · Installation: '+money(row.installationCost)+' · '+row.duration+' game min'];
     if(row.state==='blocked')lines.push(reasons[row.reason]??'Other requirements unmet');
     if(row.state==='installing')lines.push((crew?.retrofitInfo?.(b)?.status??'Retrofit pending')+' · '+row.progress+'% complete · Paid '+money(row.paidCost));
     for(const stat of row.stats)lines.push((labels[stat.key]??stat.key)+': '+percent(stat.current)+(row.state==='installed'?'':stat.proposed===null?' · Preview unavailable':' → '+percent(stat.proposed)));
     if(row.addsCapability)lines.push('Functional upgrade');
     if(row.addsVisual)lines.push('Visual changes on supported models');
     set(n.detail,lines.join(' · '));
     set(n.button,row.state==='available'?'Install upgrade − '+money(row.installationCost):row.state==='discovered'&&needsBlueprint?'Review blueprint':'View research');
     n.button.disabled=row.state==='installing'||row.state==='installed';
     n.button.hidden=n.button.disabled;
     n.button.onclick=row.state==='available'?()=>actions.installUpgrade(b,row.id):()=>actions.openUpgradeResearch(row.research??row.blueprint);
    }
    let index=rows.length;
    const group=M.linked?.group(state.builds,b);
    for(const item of M.linked?.forParent(b.id)??[]){
     const installed=group.filter(child=>child.id===item.id);
     for(const child of installed){
      const n=nodes[index]??(nodes[index]=make());index++;
      n.root.hidden=false;n.root.dataset.state=M.constructing(child)?'installing':'installed';n.root.dataset.kind='addon';set(n.kind,'▣ Physical add-on');
      set(n.heading,item.name+' · '+(M.constructing(child)?'Under construction':'Built'));
      const effects=addonEffects(item);
      set(n.detail,'Tile '+child.x+', '+child.z+(effects?' · '+(M.constructing(child)?'On completion: ':'Active upgrade: ')+effects:''));
      set(n.button,'Remove add-on');n.button.hidden=false;n.button.disabled=false;
      n.button.onclick=()=>actions.removeAddon(child);
     }
     if(installed.length>=item.linkedAddon.limit)continue;
     const n=nodes[index]??(nodes[index]=make());index++;
     n.root.hidden=false;n.root.dataset.state='available';n.root.dataset.kind='addon';set(n.kind,'▣ Physical add-on');
     const gate=item.linkedAddon.research?M.linked.researchStatus?.(state,item.id):null;
     if(item.linkedAddon.research&&!gate?.available){
      n.root.dataset.state=gate?.discovered?'blocked':'undiscovered';
      set(n.heading,gate?.discovered?item.name+' · Requirements unmet':'🔒 Unknown physical upgrade');
      set(n.detail,gate?.discovered?(gate.reason??'Research requirements unmet'):'Discover designs through research.');
      set(n.button,'Open research');n.button.hidden=false;n.button.disabled=false;
      n.button.onclick=gate?.discovered?()=>actions.openUpgradeResearch(item.linkedAddon.research):()=>actions.openResearch();
      continue;
     }
     set(n.heading,item.name);
     const effects=addonEffects(item);
     set(n.detail,(gate?.available?'Research complete · ':'')+item.description+(effects?' · '+effects:''));
     set(n.button,'Place add-on − '+money(item.cost));n.button.hidden=false;
     n.button.disabled=M.constructing(b)||state.cash<item.cost;
     n.button.onclick=()=>actions.beginAddon(b,item.id);
    }
    // Remove stale names and handlers when switching from a discovered asset to a hidden one.
    for(let i=index;i<nodes.length;i++){
     const n=nodes[i];n.root.hidden=true;set(n.heading,'');set(n.detail,'');set(n.button,'');n.button.onclick=null;
    }
   }
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorUpgrades;
