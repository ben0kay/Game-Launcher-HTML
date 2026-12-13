'use strict';
(function(F){
function create(){return {slots:Array.from({length:F.items.slots},(_,i)=>i===0?'iron-sword':null),selected:0,attack:null,elapsed:0,revision:0};}
function equipped(s){return F.items.records[s.slots[s.selected]]||null;}
function select(s,i){if(!Number.isInteger(i)||i<0||i>=s.slots.length||i===s.selected)return false;s.selected=i;cancel(s);s.revision++;return true;}
function cancel(s){s.attack=null;s.elapsed=0;}
function attack(s,action){const id=equipped(s)?.actions[action];if(s.attack||!F.items.attacks[id])return false;s.attack=id;s.elapsed=0;return true;}
function update(s,dt){if(!s.attack)return null;const id=s.attack,profile=F.items.attacks[id],before=s.elapsed;s.elapsed+=Math.max(0,dt);const impact=before<profile.impact&&s.elapsed>=profile.impact?id:null;if(s.elapsed>=profile.duration)cancel(s);return impact;}
F.equipment={create,equipped,select,cancel,attack,update};
})(globalThis.Frost);
