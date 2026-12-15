'use strict';
// Desktop-only, lazily mounted. All calculation occurs on explicit UI events.
const ParkVisitorLab=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../simulation/visitors/behaviour-settings.js');
 const Pop=typeof ParkVisitorPopulation!=='undefined'?ParkVisitorPopulation:require('./visitor-population.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../simulation/time-climate/calendar.js');
 const ages=[10,16,35,72];
 const clone=source=>({ageProfiles:source.ageProfiles.map(p=>({...p})),decisions:{...source.decisions},queue:{...source.queue},urgency:Object.fromEntries(Object.entries(source.urgency).map(([k,v])=>[k,[...v]]))});
 const fresh=()=>({hunger:25,thirst:30,toilet:15,stamina:85,mood:85,money:40,mobility:'walking',gender:'female'});
 const scenarioFields={hunger:['Hunger',0,100,1],thirst:['Thirst',0,100,1],toilet:['Toilet need',0,100,1],stamina:['Stamina',0,100,1],mood:['Happiness',0,100,1],money:['Budget ($)',0,100,1]};
 // Export only editable balance values, never guest records, park saves or internal fields.
 function reportSettings(raw){
  const settings=Balance.normalizeTuning(raw),pick=(source,fields)=>Object.fromEntries(Object.keys(fields).map(key=>[key,source[key]]));
  return {ageProfiles:settings.ageProfiles.map(profile=>({label:profile.label,...pick(profile,Balance.ageFields)})),decisions:pick(settings.decisions,Balance.decisionFields),queue:pick(settings.queue,Balance.queueFields),urgency:Object.fromEntries(Object.entries(settings.urgency).map(([k,v])=>[k,[...v]]))};
 }
 function buildReport(sim,draft,scenario,age,queueRide,wait,gameVersion=null,population=null){
  const settings=Balance.normalizeTuning(draft),candidate=reportSettings(settings),active=reportSettings(sim.tuning);
  const activityForecasts=ages.map((a,i)=>{
   const result=sim.previewVisitor({...scenario,age:a},settings);
   return {ageGroup:settings.ageProfiles[i].label,age:a,preview:result?{probabilities:result.probabilities,reason:result.reason,details:result.details}:null};
  });
  const queueForecasts=ages.map(a=>({age:a,...sim.previewQueue(a,queueRide,wait,settings)}));
  return {reportVersion:1,gameVersion,kind:'visitor-lab-balance',parkMinutesPerSimulationSecond:Calendar.MINUTES_PER_SIMULATION_SECOND,draftApplied:JSON.stringify(candidate)===JSON.stringify(active),settings:candidate,activeSettings:active,
   testScenario:{...scenario,selectedAge:ages[age]},queueScenario:{rideId:queueRide,waitSimulationSeconds:wait},
   activityForecasts,queueForecasts,...(population?{population}:{}),
   notes:['Settings are session-local; the draft is the proposed code balance, not the test scenario.','Activity probabilities represent one fresh decision at the gate, not measured population behaviour.','Queue thresholds use simulation seconds; probability is conditional per check, not cumulative.']};
 }
 function mount({document,host,getVisitors,enabled,invalidate}){
  let mounted=false,visible=false,sim=null,draft=null,scenario=fresh(),age=2,section='scenario',dirty=false,queueRide='coaster',queueScenario={wait:45};
  let controls,bars,compare,detail,status,ageSelect,applyButton,sectionTabs,activityView,queueView,queueResults,copyNotice,copyFallback,popView,popResults;
  let urgencyNeed='hunger';
  let population={...Pop.defaults},populationReport=null,token=0,running=false;
  function cancel(clear=false){token++;running=false;if(clear)populationReport=null;}
  function change(key,value){cancel(true);population[key]=value;paint();}
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  function button(label,fn){const n=make('button','',label);n.type='button';n.addEventListener('click',()=>{if(visible&&enabled())fn()});return n}
  function select(label,options,value,onChange){const wrap=make('label','lab-select'),input=make('select');wrap.append(make('span','',label));for(const [id,text] of options){const o=make('option','',text);o.value=id;input.append(o)}input.value=String(value);input.addEventListener('change',()=>{if(visible&&enabled())onChange(input.value)});wrap.append(input);return wrap}
  function slider(key,rule,source,tuning){
   const [label,min,max,step]=rule,wrap=make('label','lab-slider'),line=make('span','lab-slider-head'),value=make('output'),input=make('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=source[key];value.textContent=String(source[key]);line.append(make('span','',label),value);wrap.append(line,input);
   input.addEventListener('input',()=>{if(!visible||!enabled())return;source[key]=Number(input.value);value.textContent=input.value;if(tuning)dirty=true;cancel(true);paint()});return wrap;
  }
  function renderControls(){
   controls.replaceChildren();
   for(const [key,b] of sectionTabs)b.setAttribute('aria-selected',String(key===section));
   if(section==='population'){
    controls.append(make('p','lab-note','Hypothetical population only. Pause the park for stable offers. Active and draft share the same random samples.'));
    controls.append(select('Scenario',Object.entries(Pop.presets).map(([id,p])=>[id,p.label]),population.preset,v=>change('preset',v)),select('Sample size',Pop.sizes.map(n=>[String(n),String(n)]),population.count,v=>change('count',Number(v))),select('Queue test ride',sim.queueRideOptions().map(r=>[r.id,r.name]),population.rideId,v=>change('rideId',v)),slider('wait',['Continuous wait (sim s)',0,240,1],population,false));
    const seed=make('input');seed.type='number';seed.min=0;seed.max=4294967295;seed.value=population.seed;seed.setAttribute('aria-label','Random seed');seed.addEventListener('change',()=>{change('seed',Pop.normalize({...population,seed:Number(seed.value)}).seed);seed.value=population.seed});const sr=make('label','lab-select');sr.append(make('span','','Random seed'),seed);controls.append(sr,button('Run population test',runPopulation),button('Cancel test',()=>{cancel();paint()}),button('Reset population inputs',()=>{cancel(true);population=Pop.normalize(Pop.defaults,sim.queueRideOptions().map(r=>r.id));renderControls();paint()}));presetControls();
   }else if(section==='scenario'){
    controls.append(make('p','lab-note','Test inputs only. Sliders do not modify real guests.'));
    for(const [key,rule] of Object.entries(scenarioFields))controls.append(slider(key,rule,scenario,false));
    controls.append(select('Mobility',[['walking','Walking'],['cane','Walking aid'],['wheelchair','Wheelchair']],scenario.mobility,v=>{scenario.mobility=v;cancel(true);paint()}),select('Gender',[['female','Female'],['male','Male']],scenario.gender,v=>{scenario.gender=v;cancel(true);paint()}));
    controls.append(button('Reset test visitor',()=>{scenario=fresh();cancel(true);renderControls();paint()}));
   }else if(section==='needs'){
    const labels={hunger:'Hunger',thirst:'Thirst',toilet:'Toilet need',stamina:'Fatigue (100 − stamina)'};
    controls.append(make('p','lab-note','Adjust the percent chance at each need level. At 30% severity and below, the chance is zero. Multiple available needs share priority; recreation keeps at least 1%.'));
    controls.append(select('Need',Object.entries(labels),urgencyNeed,v=>{urgencyNeed=v;renderControls();paint()}));
    const points=draft.urgency[urgencyNeed];
    for(let i=1;i<Balance.urgencyKnots.length;i++)controls.append(slider(String(i),[Balance.urgencyKnots[i]+'% severity → chance (%)',0,99,1],points,true));
    controls.append(make('p','lab-note','Curves are normalized to be non-decreasing when previewed or applied. Use Test visitor sliders to compare the results. Export includes all four curves.'));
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
  const fmt=n=>n==null?'—':(100*n).toFixed(1)+'%';
  function draftImport(raw){const next=Pop.settingsFrom(raw);cancel(true);draft=clone(next);dirty=true;population=Pop.normalize(raw.population?.config??raw.population??population,sim.queueRideOptions().map(r=>r.id));if(raw.testScenario){const nextScenario=fresh();for(const k of Object.keys(scenarioFields)){const n=raw.testScenario[k];if(Number.isFinite(n))nextScenario[k]=Math.min(100,Math.max(0,n))}if(['walking','cane','wheelchair'].includes(raw.testScenario.mobility))nextScenario.mobility=raw.testScenario.mobility;if(['male','female'].includes(raw.testScenario.gender))nextScenario.gender=raw.testScenario.gender;scenario=nextScenario}renderControls();paint()}
  function presetControls(){
   let records=[];const storage=()=>document.defaultView?.localStorage??localStorage;try{records=Pop.loadPresets(storage())}catch{}
   const name=make('input'),saved=make('select'),note=make('output');name.placeholder='Preset name';name.maxLength=50;name.setAttribute('aria-label','Preset name');saved.setAttribute('aria-label','Saved visitor preset');const none=make('option','','Choose saved preset');none.value='';saved.append(none);for(const r of records){const o=make('option','',r.name);o.value=r.name;saved.append(o)}note.setAttribute('aria-live','polite');
   controls.append(make('h4','','Saved balance presets'),make('p','lab-note','Browser-local; loading changes the draft only.'),name,button('Save named preset',()=>{try{const label=name.value.trim();if(!label)throw Error('Enter a preset name.');const next=records.filter(r=>r.name!==label);if(next.length>=20)throw Error('20 preset limit. Delete one first.');Pop.storePresets(storage(),[...next,{name:label,reportVersion:1,kind:'visitor-lab-preset',parkMinutesPerSimulationSecond:Calendar.MINUTES_PER_SIMULATION_SECOND,settings:reportSettings(draft),population:{...population},testScenario:{...scenario}}]);renderControls();copyNotice.textContent='Preset saved.'}catch(e){note.textContent=e.message}}),saved,button('Load selected preset',()=>{try{const r=records.find(p=>p.name===saved.value);if(!r)throw Error('Choose a preset.');draftImport(r)}catch(e){note.textContent=e.message}}),button('Delete selected preset',()=>{try{if(!saved.value)throw Error('Choose a preset.');Pop.storePresets(storage(),records.filter(r=>r.name!==saved.value));renderControls();copyNotice.textContent='Preset deleted.'}catch(e){note.textContent=e.message}}));
   const input=make('textarea');input.rows=4;input.placeholder='Paste exported Visitor Lab JSON';input.setAttribute('aria-label','Import Visitor Lab settings');controls.append(input,button('Import into draft',()=>{try{let raw=input.value.trim();if(raw.length>1000000)throw Error('Report is too large.');if(raw.startsWith('GPT Theme Park — Visitor Lab report'))raw=raw.slice(raw.indexOf('\n')+1);draftImport(JSON.parse(raw));copyNotice.textContent='Settings imported into draft.'}catch(e){note.textContent=e.message}}),note);
  }
  function paintPopulation(){
   popResults.replaceChildren();if(running){popResults.append(make('p','lab-note','Population test running…'));return}if(!populationReport){popResults.append(make('p','lab-note','Run a test to compare active and draft settings.'));return}
   const r=populationReport;popResults.append(make('h4','',r.sampled+' paired visitor samples'));if(!r.active.activityCount){popResults.append(make('p','lab-note','Connect a public path to the gate and run again.'));return}
   const table=(headers,rows)=>{const t=make('table','lab-table'),head=make('thead'),tr=make('tr');for(const label of headers)tr.append(make('th','',label));head.append(tr);t.append(head);const body=make('tbody');for(const data of rows){const row=make('tr');data.forEach((v,i)=>row.append(make(i?'td':'th','',String(v))));body.append(row)}t.append(body);return t};
   const pair=(label,a,b)=>[label,fmt(a),fmt(b),a==null||b==null?'—':((b-a)*100).toFixed(1)];
   const rows=Object.entries(Pop.labelsFor(sim)).map(([k,label])=>pair(label,r.active.choices[k],r.draft.choices[k]));
   for(const [key,label] of [['queueAbandonment','Queue exit by test wait'],['meanThrill','Mean thrill preference'],['meanShopping','Mean shopping preference']])rows.push(pair(label,r.active[key],r.draft[key]));
   rows.push(['Mean first queue check (sim s)',r.active.meanQueueThreshold?.toFixed(1)??'—',r.draft.meanQueueThreshold?.toFixed(1)??'—','—']);
   popResults.append(make('p','lab-note','Expected next-choice shares, not actual attendance.'),table(['Activity / metric','Active','Draft','Δ pp'],rows),make('h4','','Age-group comparison'),table(['Age','Samples','Ride A / D','Queue exit A / D'],r.ageGroups.map(g=>[g.label,g.active.count,fmt(g.active.choices.ride)+' / '+fmt(g.draft.choices.ride),fmt(g.active.queueAbandonment)+' / '+fmt(g.draft.queueAbandonment)])));for(const n of r.notes)popResults.append(make('p','lab-note',n));
  }
  function runPopulation(){
   if(running||!sim||getVisitors()!==sim)return;cancel(true);const id=token,job=Pop.create(sim,draft,population,{...scenario});running=true;paintPopulation();
   const chunk=()=>{if(id!==token||!visible||!enabled()||getVisitors()!==sim){if(id===token)cancel();return}try{if(job.step(25)){running=false;populationReport=job.result();paintPopulation();return}popResults.replaceChildren(make('p','lab-note','Testing '+job.done+' / '+job.config.count+' visitors…'));setTimeout(chunk,0)}catch(e){cancel();popResults.replaceChildren(make('p','lab-note','Test failed: '+e.message))}};setTimeout(chunk,0);
  }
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
   activityView.hidden=section==='queue'||section==='population';queueView.hidden=section!=='queue';popView.hidden=section!=='population';if(section==='population'){paintPopulation();return}
   if(section==='queue'){paintQueue();return}
   const previews=ages.map(a=>sim.previewVisitor({...scenario,age:a},draft)),current=previews[age];
   bars.replaceChildren();compare.replaceChildren();detail.replaceChildren();
   status.textContent=dirty?'Unapplied draft · changes are not live':'Draft matches active session settings';
   applyButton.disabled=!dirty;
   if(!current){bars.append(make('p','lab-note','Connect a public path to the main gate to evaluate available activities.'));return}
   bars.append(make('p','lab-note',current.reason));
   for(const [key,label] of Object.entries(Pop.labelsFor(sim))){
    const probability=current.probabilities[key]??0,row=make('div','lab-prob'),line=make('div','lab-slider-head'),track=make('div','lab-track'),fill=make('div','lab-fill');
    line.append(make('span','',label),make('b','',fmt(probability)));fill.style.width=(probability*100)+'%';fill.dataset.channel=key;track.append(fill);row.append(line,track);bars.append(row);
   }
   const table=make('table','lab-table'),thead=make('thead'),tr=make('tr');tr.append(make('th','','Activity'));for(const profile of draft.ageProfiles)tr.append(make('th','',profile.label==='Older adult'?'65+':profile.label));thead.append(tr);table.append(thead);
   const tbody=make('tbody');for(const [key,label] of Object.entries(Pop.labelsFor(sim))){const line=make('tr');line.append(make('th','',label));for(const preview of previews)line.append(make('td','',fmt(preview?.probabilities[key]??0)));tbody.append(line)}table.append(tbody);compare.append(table);
   if(current.details.length){detail.append(make('h4','','Destinations / intent and estimated purchase shares'));for(const item of current.details.filter(x=>x.probability>0).sort((a,b)=>b.probability-a.probability).slice(0,12)){const row=make('div','lab-slider-head');row.append(make('span','',item.label),make('b','',fmt(item.probability)+(Number.isFinite(item.purchaseProbability)?' → '+fmt(item.purchaseProbability)+' buy':'')));detail.append(row)}}
  }
  async function copySettings(){
   if(!sim||getVisitors()!==sim)return;
   const version=document.querySelector?.('.title-footer .version')?.textContent?.match(/v\d+\.\d+\.\d+/)?.[0]??null;
   const report=buildReport(sim,draft,scenario,age,queueRide,queueScenario.wait,version,populationReport);
   const value='GPT Theme Park — Visitor Lab report\n'+JSON.stringify(report,null,2);
   copyFallback.hidden=true;
   try{await navigator.clipboard.writeText(value);if(visible)copyNotice.textContent='Settings and forecasts copied.'}
   catch{if(!visible||getVisitors()!==sim)return;copyFallback.value=value;copyFallback.hidden=false;copyFallback.focus();copyFallback.select();copyNotice.textContent='Copy the selected report manually.'}
  }
  function build(){
   mounted=true;host.classList.add('visitor-lab');const top=make('div','lab-top');top.append(make('h3','','Visitor Behaviour Lab'),make('p','lab-note','A read-only test visitor at the first connected gate. Destination intent uses current access, capacity and age restrictions. Purchase estimates apply current prices and the test guest’s needs at the entrance. One fresh decision, not whole-visit statistics. Custom providers are excluded. Applied settings last until the park is reloaded or replaced.'));
   const help=make('div','lab-help');help.id='visitor-lab-help';help.hidden=true;const info=button('ⓘ Info',()=>{help.hidden=!help.hidden;info.setAttribute('aria-expanded',String(!help.hidden))});info.setAttribute('aria-expanded','false');info.setAttribute('aria-controls',help.id);
   help.append(make('h4','','How to use the Visitor Lab'),make('p','lab-note','Test visitor: imagine one guest at the first connected gate. Adjust their hunger, thirst, toilet need, energy, happiness and budget to see what they would probably choose NEXT. It never spawns a visitor or advances time.'),make('p','lab-note','Age profile changes average traits of the selected group. At 1×, one simulation second is one park minute. Imported visit lengths and queue timings keep their original simulation-second values, including older presets. Channels controls the relative weights of optional activities; the Needs tab tunes gradual service and rest urgency. Queues shows when an average guest starts considering leaving a queue and the chance per check, in simulation seconds.'),make('p','lab-note','Population samples many different imaginary guests and compares active and draft settings with the same seed. Scenario presets change test conditions only; they do not change weather or real visitors. Queue exit assumes uninterrupted waiting. Current access, availability and prices affect forecasts. No full visits, competition for capacity or custom providers are simulated.'),make('p','lab-note','Apply changes the current park session only. Age traits affect new arrivals; existing queue thresholds stay intact. Revert restores active settings, Defaults loads source values into draft. Copy exports a report. Save/load and import change drafts only until Apply. Reloading the park resets active tuning.'));
   top.append(info,help);ageSelect=make('div','lab-age');const ageInput=select('Age group',Balance.ageProfiles.map((p,i)=>[String(i),p.label+' ('+ages[i]+')']),age,v=>{age=Number(v);renderControls();paint()});ageSelect.append(ageInput,button('Refresh park offers',paint));top.append(ageSelect);
   const grid=make('div','lab-grid'),left=make('section','lab-column'),right=make('section','lab-column'),tabRow=make('div','debug-tabs');controls=make('div','lab-controls');sectionTabs=new Map();
   for(const [id,label] of [['scenario','Test visitor'],['age','Age profile'],['channels','Channels'],['needs','Needs'],['queue','Queues'],['population','Population']]){const b=button(label,()=>{if(section!==id)cancel();section=id;renderControls();paint()});b.setAttribute('role','tab');sectionTabs.set(id,b);tabRow.append(b)}tabRow.setAttribute('role','tablist');left.append(tabRow,controls);
   bars=make('div','lab-bars');compare=make('div','lab-compare');detail=make('div','lab-details');activityView=make('div','lab-bars');activityView.append(make('h4','','Next activity probability'),bars,make('h4','','Compare age groups'),compare,detail);queueView=make('div');queueView.hidden=true;queueResults=make('div','lab-details');queueView.append(make('h4','','Queue waiting forecast'),queueResults);popView=make('div','lab-compare');popView.hidden=true;popResults=make('div','lab-details');popView.append(popResults);right.append(activityView,queueView,popView);
   grid.append(left,right);
   const footer=make('div','lab-footer');status=make('output');status.setAttribute('aria-live','polite');applyButton=button('Apply to current park',()=>{if(getVisitors()!==sim)return;cancel(true);draft=clone(sim.setTuning(draft));dirty=false;renderControls();paint();invalidate()});
   const revert=button('Revert draft',()=>{cancel(true);draft=clone(sim.tuning);dirty=false;renderControls();paint()}),defaults=button('Load defaults into draft',()=>{cancel(true);draft=clone(Balance.normalizeTuning());dirty=true;renderControls();paint()});
   const copy=button('Copy settings / report',copySettings);copyNotice=make('output');copyNotice.setAttribute('aria-live','polite');copyFallback=make('textarea');copyFallback.readOnly=true;copyFallback.hidden=true;copyFallback.setAttribute('aria-label','Visitor Lab report to copy manually');
   footer.append(status,applyButton,revert,defaults,copy,copyNotice,copyFallback);host.append(top,grid,footer);
  }
  function show(){visible=true;if(!mounted)build();const next=getVisitors();if(next!==sim){cancel(true);sim=next;population=Pop.normalize(Pop.defaults,sim.queueRideOptions().map(r=>r.id));draft=clone(sim.tuning);scenario=fresh();queueRide='coaster';queueScenario={wait:45};dirty=false;section='scenario';age=2;const input=ageSelect.querySelector('select');input.value=String(age)}renderControls();paint()}
  function hide(){visible=false;cancel();if(copyFallback){copyFallback.hidden=true;copyFallback.value='';copyNotice.textContent=''}}
  function reset(){hide();cancel(true);sim=null;draft=null;dirty=false}
  return {show,hide,reset};
 }
 return {mount,buildReport};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorLab;
