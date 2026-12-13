'use strict';
(function(F){
function create(){
 const $=id=>document.getElementById(id),player=$('player-health'),playerValue=$('player-health-value'),enemy=$('enemy-health'),enemyValue=$('enemy-health-value'),enemyName=$('enemy-name'),enemyPanel=$('enemy-panel'),flash=$('damage-flash');
 let lastHp=-1,lastEnemy='',remaining=0;
 function sync(p,e,hit,dt){
  if(p.hp!==lastHp){lastHp=p.hp;player.value=p.hp;playerValue.textContent=p.hp+' / '+p.maxHp;}
  const key=e?e.id+':'+e.hp+':'+e.state:'';
  if(key!==lastEnemy){lastEnemy=key;enemyPanel.hidden=!e;if(e){enemy.max=e.maxHp;enemy.value=e.hp;enemyValue.textContent=e.hp?e.hp+' / '+e.maxHp:'Defeated';enemyName.textContent=e.def.name;}}
  if(hit)remaining=.27;remaining=Math.max(0,remaining-dt);const opacity=remaining?String(Math.round(remaining/.27*100)/100):'0';if(flash.style.opacity!==opacity)flash.style.opacity=opacity;
 }
 function reset(){lastHp=-1;lastEnemy='';remaining=0;flash.style.opacity='0';enemyPanel.hidden=true;}
 reset();return {sync,reset};
}
F.combatHud={create};
})(globalThis.Frost);
