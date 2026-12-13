'use strict';
const MetroUI=(()=>{
 const $=id=>document.getElementById(id);
 function bind(actions){
  const categories=$('categories'),tools=$('tools');let category=null,selected=null;
  const modes=$('road-modes');
  function setMode(value){for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===value));actions.mode(value);}
  function syncModes(){for(const b of modes.children){b.disabled=['straight','bend','curve'].includes(b.dataset.mode)&&!selected;}}
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;};
  const choose=id=>{selected=id;actions.select(id);for(const b of modes.children)b.setAttribute('aria-pressed',String(!!id&&b.dataset.mode==='straight'));syncModes();for(const b of tools.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));$('pan').setAttribute('aria-pressed',String(!id));};
  function open(id){category=id;for(const b of categories.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));tools.replaceChildren();for(const t of MetroConfig.roadTypes.filter(t=>t.category===category&&t.buildable)){const b=button(t.label,()=>choose(t.id));b.dataset.id=t.id;b.title=t.lanesForward+' forward / '+t.lanesBackward+' reverse · '+t.speedKph+' km/h';b.setAttribute('aria-pressed','false');tools.append(b);}choose(null);}
  for(const c of MetroConfig.categories.filter(c=>MetroConfig.roadTypes.some(t=>t.category===c.id&&t.buildable))){const b=button(c.label,()=>open(c.id));b.dataset.id=c.id;b.setAttribute('aria-pressed','false');categories.append(b);}
  for(const [value,label] of [['straight','Straight'],['bend','Bend'],['curve','Curve'],['split','Split node'],['edit','Edit curve'],['inspect','Inspect road'],['junction','Intersections'],['demolish','Demolish']]){const b=button(label,()=>{setMode(value);$('pan').setAttribute('aria-pressed','false');});b.dataset.mode=value;b.setAttribute('aria-pressed','false');modes.append(b);}
  const inspector=$('road-inspector'),speed=$('road-speed');
  $('apply-speed').addEventListener('click',()=>{if(speed.reportValidity())actions.editRoad('speed',Number(speed.value));});
  $('reset-speed').addEventListener('click',()=>actions.editRoad('speed',null));
  $('flip-road').addEventListener('click',()=>actions.editRoad('flip'));
  function inspect(edge){inspector.hidden=!edge;if(!edge)return;const t=MetroConfig.type(edge.typeId);$('road-info').textContent=t.label+' · '+t.lanesForward+' forward / '+t.lanesBackward+' reverse · '+((edge.lengthCells??1)*MetroConfig.map.cellMetres).toFixed(0)+' m'+(edge.protectedRoad?' · Protected':'');speed.value=edge.speedLimitKph??t.speedKph;speed.disabled=!!edge.protectedRoad;$('apply-speed').disabled=!!edge.protectedRoad;$('reset-speed').disabled=!!edge.protectedRoad||edge.speedLimitKph==null;$('flip-road').disabled=!!edge.protectedRoad||t.lanesForward===t.lanesBackward;$('road-default').textContent='Default '+t.speedKph+' km/h';}
  const junctionPanel=$('junction-inspector'),junctionMode=$('junction-mode');
  for(const m of MetroJunctionRules.modes){const o=document.createElement('option');o.value=m.id;o.textContent=m.label;junctionMode.append(o);}
  junctionMode.addEventListener('change',()=>actions.editJunction(junctionMode.value));
  function inspectJunction(j){junctionPanel.hidden=!j;if(!j)return;junctionMode.value=j.mode;$('junction-info').textContent=j.approaches.length+'-way intersection · right-hand traffic';$('junction-details').textContent=j.approaches.map(a=>MetroConfig.type(a.typeId).label+': '+a.control).join(' · ');}
  $('traffic-toggle').addEventListener('click',actions.toggleTraffic);
  function traffic(sim){$('traffic-toggle').setAttribute('aria-pressed',String(sim.enabled));$('traffic-toggle').textContent=sim.enabled?'Traffic on':'Traffic off';$('traffic-count').textContent=sim.enabled?sim.cars.length+' cars · '+sim.completed+' trips':'';}
  syncModes();$('undo').addEventListener('click',actions.undo);
  $('pan').addEventListener('click',()=>choose(null));$('menu-button').addEventListener('click',actions.menu);$('start').addEventListener('click',actions.start);$('zoom-in').addEventListener('click',()=>actions.zoom(1.25));$('zoom-out').addEventListener('click',()=>actions.zoom(.8));
  $('version').textContent=MetroReleases[0].version;$('release-note').textContent=MetroReleases[0].notes;
  return {traffic,inspect,inspectJunction,screen(active){$('menu').hidden=active;$('game').hidden=!active;if(active){$('canvas').focus();}else{$('start').focus();}},reset(){choose(null);},status(text){if($('status').textContent!==text)$('status').textContent=text;},undoEnabled(value){$('undo').disabled=!value;},count(n){$('count').textContent=(n*MetroConfig.map.cellMetres/1000).toFixed(2)+' km of road';},error(message){$('error').textContent=message;}};
 }
 return {bind};
})();
