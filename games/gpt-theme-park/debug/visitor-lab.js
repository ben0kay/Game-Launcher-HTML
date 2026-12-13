'use strict';
// Desktop-only, lazily mounted. All calculation occurs on explicit UI events.
const ParkVisitorLab=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../simulation/visitors/behaviour-settings.js');
 const ages=[10,16,35,72],channels={food:'Food',drink:'Drinks',toilet:'Toilets',service:'Other service',rest:'Rest',ride:'Rides',shopping:'Shopping',carnival:'Carnival games',explore:'Explore'};
 const clone=source=>({ageProfiles:source.ageProfiles.map(p=>({...p})),decisions:{...source.decisions},queue:{...source.queue}});
 const fresh=()=>({hunger:25,thirst:30,toilet:15,stamina:85,mood:85,money:40,mobility:'walking',gender:'female'});
 const scenarioFields={hunger:['Hunger',0,100,1],thirst:['Thirst',0,100,1],toilet:['Toilet need',0,100,1],stamina:['Stamina',0,100,1],mood:['Happiness',0,100,1],money:['Budget ($)',0,100,1]};
 // Export only editable balance values, never guest records, park saves or internal fields.
 function reportSettings(raw){
  const settings=Balance.normalizeTuning(raw),pick=(source,fields)=>Object.fromEntries(Object.keys(fields).map(key=>[key,source[key]]));
  return {ageProfiles:settings.ageProfiles.map(profile=>({label:profile.label,...pick(profile,Balance.ageFields)})),decisions:pick(settings.decisions,Balance.decisionFields),queue:pick(settings.queue,Balance.queueFields)};
 }
 function buildReport(sim,draft,scenario,age,queueRide,wait,gameVersion=null){
  const settings=Balance.normalizeTuning(draft),candidate=reportSettings(settings),active=reportSettings(sim.tuning);
  const activityForecasts=ages.map((a,i)=>{
   const result=sim.previewVisitor({...scenario,age:a},settings);
   return {ageGroup:settings.ageProfiles[i].label,age:a,preview:result?{probabilities:result.probabilities,reason:result.reason,details:result.details}:null};
  });
  const queueForecasts=ages.map(a=>({age:a,...sim.previewQueue(a,queueRide,wait,settings)}));
  return {reportVersion:1,gameVersion,kind:'visitor-lab-balance',draftApplied:JSON.stringify(candidate)===JSON.stringify(active),settings:candidate,activeSettings:active,
   testScenario:{...scenario,selectedAge:ages[age]},queueScenario:{rideId:queueRide,waitSimulationSeconds:wait},
   activityForecasts,queueForecasts,
   notes:['Settings are session-local; the draft is the proposed code balance, not the test scenario.','Activity probabilities represent one fresh decision at the gate, not measured population behaviour.','Queue thresholds use simulation seconds; probability is conditional per check, not cumulative.']};
 }
 function mount({document,host,getVisitors,enabled,invalidate}){
  let mounted=false,visible=false,sim=null,draft=null,scenario=fresh(),age=2,section='scenario',dirty=false,queueRide='coaster',queueScenario={wait:45};
  let controls,bars,compare,detail,status,ageSelect,applyButton,sectionTabs,activityView,queueView,queueResults,copyNotice,copyFallback;
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  function button(label,fn){const n=make('button','',label);n.type='button';n.addEventListener('click',()=>{if(visible&&enabled())fn()});return n}
  function select(label,options,value,onChange){const wrap=make('label','lab-select'),input=make('select');wrap.append(make('span','',label));for(const [id,text] of options){const o=make('option','',text);o.value=id;input.append(o)}input.value=String(value);input.addEventListener('change',()=>{if(visible&&enabled())onChange(input.value)});wrap.append(input);return wrap}
  function slider(key,rule,source,tuning){
   const [label,min,max,step]=rule,wrap=make('label','lab-slider'),line=make('span','lab-slider-head'),value=make('output'),input=make('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=source[key];value.textContent=String(source[key]);line.append(make('span','',label),value);wrap.append(line,input);
   input.addEventListener('input',()=>{if(!visible||!enabled())return;source[key]=Number(input.value);value.textContent=input.value;if(tuning)dirty=true;paint()});return wrap;
  }
  function renderControls(){
   controls.replaceChildren();
   for(const [key,b] of sectionTabs)b.setAttribute('aria-selected',String(key===section));
   if(section==='scenario'){
    controls.append(make('p','lab-note','Test inputs only. Sliders do not modify real guests.'));
    for(const [key,rule] of Object.entries(scenarioFields))controls.append(slider(key,rule,scenario,false));
    controls.append(select('Mobility',[['walking','Walking'],['cane','Walking aid'],['wheelchair','Wheelchair']],scenario.mobility,v=>{scenario.mobility=v;paint()}),select('Gender',[['female','Female'],['male','Male']],scenario.gender,v=>{scenario.gender=v;paint()}));
    controls.append(button('Reset test visitor',()=>{scenario=fresh();renderControls();paint()}));
   }else if(section==='queue'){
    controls.append(make('p','lab-note','Queue tuning uses simulation seconds. Age patience affects new visitors; tolerance multiplier affects new queue entries. Check interval and retry cooldown affect subsequent checks and exits.'));
    controls.append(slider('patience',Balance.ageFields.patience,draft.ageProfiles[age],true));
    for(const [key,rule] of Object.entries(Balance.queueFields))controls.append(slider(key,rule,draft.queue,true));
    controls.append(select('Test ride',sim.queueRideOptions().map(r=>[r.id,r.name]),queueRide,v=>{queueRide=v;paint()}),slider('wait',['Test wait (sim s)',0,240,1],queueScenario,false));
   }else{
    const isAge=section==='age',source=isAge?draft.ageProfiles[age]:draft.decisions,fields=isAge?Balance.ageFields:Balance.decisionFields;
    controls.append(make('p','lab-note',isAge?'Draft age-group averages. Apply affects newly arriving visitors.':'Draft channel weights. Apply affects future recreational decisions for all visitors.'));
    for(const [key,rule] of Object.entries(fields))controls.append(slider(key,rule,source,true));
   }
  }
  const fmt=n=>(100*n).toFixed(1)+'%';
  function paintQueue(){
   queueResults.replaceChildren();
   const results=ages.map(a=>sim.previewQueue(a,queueRide,queueScenario.wait,draft)),current=results[age];
   if(!current){queueResults.append(make('p','lab-note','Choose a queued ride.'));return}
   queueResults.append(make('h4','','First abandonment check: '+current.threshold.toFixed(1)+' sim s'),make('p','lab-note','At '+queueScenario.wait+' sim s, chance if checked: '+fmt(current.probability)+'. A threshold starts the checks; it is not a guaranteed exit time.'));
   const table=make('table','lab-table'),head=make('thead'),tr=make('tr');
   for(const label of ['Age','Ride appeal','Threshold (s)','Chance / check'])tr.append(make('th','',label));head.append(tr);table.append(head);
   const body=make('tbody');for(const result of results){if(!result)continue;const row=make('tr');row.append(make('th','',result.ageGroup),make('td','',fmt(result.appeal)),make('td','',result.threshold.toFixed(1)),make('td','',fmt(result.probability)));body.append(row)}table.append(body);queueResults.append(table);
   queueResults.append(make('p','lab-note','Median starting patience and age personality. Actual guests vary. Chance is conditional per check, not cumulative; boarding, closure and other departure reasons are excluded.'));
  }
  function paint(){
   if(!visible||!enabled()||!sim)return;
   status.textContent=dirty?'Unapplied draft · changes are not live':'Draft matches active session settings';applyButton.disabled=!dirty;
   activityView.hidden=section==='queue';queueView.hidden=section!=='queue';
   if(section==='queue'){paintQueue();return}
   const previews=ages.map(a=>sim.previewVisitor({...scenario,age:a},draft)),current=previews[age];
   bars.replaceChildren();compare.replaceChildren();detail.replaceChildren();
   status.textContent=dirty?'Unapplied draft · changes are not live':'Draft matches active session settings';
   applyButton.disabled=!dirty;
   if(!current){bars.append(make('p','lab-note','Connect a public path to the main gate to evaluate available activities.'));return}
   bars.append(make('p','lab-note',current.reason));
   for(const [key,label] of Object.entries(channels)){
    const probability=current.probabilities[key]??0,row=make('div','lab-prob'),line=make('div','lab-slider-head'),track=make('div','lab-track'),fill=make('div','lab-fill');
    line.append(make('span','',label),make('b','',fmt(probability)));fill.style.width=(probability*100)+'%';fill.dataset.channel=key;track.append(fill);row.append(line,track);bars.append(row);
   }
   const table=make('table','lab-table'),thead=make('thead'),tr=make('tr');tr.append(make('th','','Activity'));for(const profile of draft.ageProfiles)tr.append(make('th','',profile.label==='Older adult'?'65+':profile.label));thead.append(tr);table.append(thead);
   const tbody=make('tbody');for(const [key,label] of Object.entries(channels)){const line=make('tr');line.append(make('th','',label));for(const preview of previews)line.append(make('td','',fmt(preview?.probabilities[key]??0)));tbody.append(line)}table.append(tbody);compare.append(table);
   if(current.details.length){detail.append(make('h4','','Service and ride destinations / choice shares'));for(const item of current.details.filter(x=>x.probability>0).sort((a,b)=>b.probability-a.probability).slice(0,12)){const row=make('div','lab-slider-head');row.append(make('span','',item.label),make('b','',fmt(item.probability)));detail.append(row)}}
  }
  async function copySettings(){
   if(!sim||getVisitors()!==sim)return;
   const version=document.querySelector?.('.title-footer .version')?.textContent?.match(/v\d+\.\d+\.\d+/)?.[0]??null;
   const report=buildReport(sim,draft,scenario,age,queueRide,queueScenario.wait,version);
   const value='GPT Theme Park — Visitor Lab report\n'+JSON.stringify(report,null,2);
   copyFallback.hidden=true;
   try{await navigator.clipboard.writeText(value);if(visible)copyNotice.textContent='Settings and forecasts copied.'}
   catch{if(!visible||getVisitors()!==sim)return;copyFallback.value=value;copyFallback.hidden=false;copyFallback.focus();copyFallback.select();copyNotice.textContent='Copy the selected report manually.'}
  }
  function build(){
   mounted=true;host.classList.add('visitor-lab');const top=make('div','lab-top');top.append(make('h3','','Visitor Behaviour Lab'),make('p','lab-note','A read-only test visitor at the first connected gate. Current access, capacity, prices and age restrictions are used. One fresh decision, not whole-visit statistics. Custom providers are excluded. Applied settings last until the park is reloaded or replaced.'));
   ageSelect=make('div','lab-age');const ageInput=select('Age group',Balance.ageProfiles.map((p,i)=>[String(i),p.label+' ('+ages[i]+')']),age,v=>{age=Number(v);renderControls();paint()});ageSelect.append(ageInput,button('Refresh park offers',paint));top.append(ageSelect);
   const grid=make('div','lab-grid'),left=make('section','lab-column'),right=make('section','lab-column'),tabRow=make('div','debug-tabs');controls=make('div','lab-controls');sectionTabs=new Map();
   for(const [id,label] of [['scenario','Test visitor'],['age','Age profile'],['channels','Channels'],['queue','Queues']]){const b=button(label,()=>{section=id;renderControls();paint()});b.setAttribute('role','tab');sectionTabs.set(id,b);tabRow.append(b)}tabRow.setAttribute('role','tablist');left.append(tabRow,controls);
   bars=make('div','lab-bars');compare=make('div','lab-compare');detail=make('div','lab-details');activityView=make('div','lab-bars');activityView.append(make('h4','','Next activity probability'),bars,make('h4','','Compare age groups'),compare,detail);queueView=make('div');queueView.hidden=true;queueResults=make('div','lab-details');queueView.append(make('h4','','Queue waiting forecast'),queueResults);right.append(activityView,queueView);
   grid.append(left,right);
   const footer=make('div','lab-footer');status=make('output');status.setAttribute('aria-live','polite');applyButton=button('Apply to current park',()=>{if(getVisitors()!==sim)return;draft=clone(sim.setTuning(draft));dirty=false;renderControls();paint();invalidate()});
   const revert=button('Revert draft',()=>{draft=clone(sim.tuning);dirty=false;renderControls();paint()}),defaults=button('Load defaults into draft',()=>{draft=clone(Balance.normalizeTuning());dirty=true;renderControls();paint()});
   const copy=button('Copy settings / report',copySettings);copyNotice=make('output');copyNotice.setAttribute('aria-live','polite');copyFallback=make('textarea');copyFallback.readOnly=true;copyFallback.hidden=true;copyFallback.setAttribute('aria-label','Visitor Lab report to copy manually');
   footer.append(status,applyButton,revert,defaults,copy,copyNotice,copyFallback);host.append(top,grid,footer);
  }
  function show(){visible=true;if(!mounted)build();const next=getVisitors();if(next!==sim){sim=next;draft=clone(sim.tuning);scenario=fresh();queueRide='coaster';queueScenario={wait:45};dirty=false;section='scenario';age=2;const input=ageSelect.querySelector('select');input.value=String(age)}renderControls();paint()}
  function hide(){visible=false;if(copyFallback){copyFallback.hidden=true;copyFallback.value='';copyNotice.textContent=''}}
  function reset(){hide();sim=null;draft=null;dirty=false}
  return {show,hide,reset};
 }
 return {mount,buildReport};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorLab;
