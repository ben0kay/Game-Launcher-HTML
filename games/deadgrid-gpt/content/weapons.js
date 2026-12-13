"use strict";
// 3D sandbox loadout. Stable IDs; firing, models, and audio read descriptors.
const DeadgridWeapons = (() => {
  const list=Object.freeze([
    Object.freeze({id:"mg",name:'MG-7 Mower',short:"Minigun",model:"rotary",sound:"shot",interval:.075,speed:1120,lifetime:.65,height:23,muzzle:38,damage:20,magazine:40,reloadTime:1.25,knockback:45,pellets:1,pierce:0,spread:{baseDegrees:1.2,sustainedDegrees:1.4,movingDegrees:.65},boltLength:15,boltRadius:1.55,colors:["#ffffff","#fffbe0","#ffd679","#f7a54d"],halo:"#ff9b39",flash:"#ffab43"}),
    Object.freeze({id:"scatter",name:"12G Scatter",short:"Shotgun",model:"scatter",sound:"scatterShot",interval:.55,speed:850,lifetime:.38,height:23,muzzle:35,damage:24,magazine:6,reloadTime:1.45,knockback:32,pellets:5,pierce:0,spread:{baseDegrees:9,sustainedDegrees:1,movingDegrees:.6},boltLength:13,boltRadius:1.15,colors:["#fffdf3","#ffdc9e","#ffab64","#e86b32"],halo:"#ff753a",flash:"#ff8b47"}),
    Object.freeze({id:"rail",name:"Railspike",short:"Railgun",model:"rail",sound:"railShot",interval:.7,speed:1600,lifetime:.68,height:23,muzzle:43,damage:120,magazine:4,reloadTime:1.8,knockback:145,pellets:1,pierce:3,spread:{baseDegrees:.5,sustainedDegrees:.15,movingDegrees:.25},boltLength:46,boltRadius:1.8,colors:["#ffffff","#bcffff","#69e9ff","#328acb"],halo:"#50cfff",flash:"#83efff"})
  ]);
  const byId=Object.fromEntries(list.map(w=>[w.id,w]));
  return {list,get:id=>byId[id]||list[0],cycle:(id,delta)=>list[(Math.max(0,list.findIndex(w=>w.id===id))+delta+list.length)%list.length]};
})();
