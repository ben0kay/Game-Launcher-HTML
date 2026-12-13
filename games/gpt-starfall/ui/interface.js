'use strict';
// Menu/inspector DOM ownership. All territory and faction details come from model data.
(function(root){
 const C=root.StarfallConfig,$=id=>document.getElementById(id);
 function init(onStart,onMenu){
  $('version').textContent='v'+C.version;
  for(const [id,theme] of Object.entries(C.themes))$('theme').add(new Option(theme.name,id));
  for(const count of C.sectorCounts)$('count').add(new Option(count+' territories',count));
  $('theme').value=C.defaultTheme;$('count').value='100';
  $('campaign').addEventListener('submit',e=>{e.preventDefault();const seed=$('seed').value.trim()||String(crypto.getRandomValues(new Uint32Array(1))[0]);$('seed').value=seed;onStart({seed,theme:$('theme').value,count:Number($('count').value)});});
  $('test').addEventListener('click',()=>onStart({seed:C.defaultSeed,theme:$('theme').value,count:100}));
  $('menu').addEventListener('click',onMenu);
  $('dice').addEventListener('click',()=>{$('seed').value=String(crypto.getRandomValues(new Uint32Array(1))[0]);});
 }
 function showWorld(world,onSelect){
  $('main-menu').hidden=true;$('world-view').hidden=false;$('world-title').textContent=C.themes[world.theme].name+' • '+world.sectors.length+' territories';$('seed-display').textContent='Seed '+world.seed;
  const select=$('territory-select');select.replaceChildren(new Option('Select a territory',''));
  for(const s of world.sectors)select.add(new Option(s.name,s.id));
  select.onchange=()=>onSelect(select.value,true);
  const legend=$('legend');legend.replaceChildren();
  for(const f of C.factions){const row=document.createElement('span'),dot=document.createElement('i');dot.style.background=f.color;row.append(dot,document.createTextNode(f.name+' · '+world.sectors.filter(s=>s.factionId===f.id).length));legend.append(row);}
 }
 function showSelection(session,onSelect){
  const s=session.selected;$('territory-select').value=s?.id??'';$('sector-name').textContent=s?.name??'Select a territory';$('details').hidden=!s;
  if(!s)return;const f=C.factions.find(f=>f.id===s.factionId);$('owner').textContent=f.name;$('owner').style.color=f.color;$('terrain').textContent=C.terrain[s.terrain];$('area').textContent=s.area.toLocaleString()+' map cells';$('coast').textContent=s.coastal?'Yes':'No';$('adjacent-count').textContent=s.neighborIds.length;
  const list=$('neighbors');list.replaceChildren();for(const n of session.neighbors()){const b=document.createElement('button');b.type='button';b.textContent=n.name;b.addEventListener('click',()=>onSelect(n.id,true));list.append(b);}
 }
 function showMenu(){$('world-view').hidden=true;$('main-menu').hidden=false;$('seed').focus();}
 root.StarfallUI={init,showWorld,showSelection,showMenu};
})(globalThis);
