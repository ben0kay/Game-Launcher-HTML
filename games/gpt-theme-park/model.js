'use strict';
const ParkModel=(()=>{
 const SAVE='gpt-theme-park-save-v1',PREF='gpt-theme-park-settings-v1',SIZE=80,TILE=2,GRID=SIZE/TILE;
 const items={
 garden:{name:'Garden path',cat:'paths',w:1,h:1,cost:30},plaza:{name:'Plaza paving',cat:'paths',w:1,h:1,cost:50},queue:{name:'Queue path',cat:'paths',w:1,h:1,cost:40},
 carousel:{name:'Carousel',cat:'rides',w:4,h:4,cost:2500},
 lemonade:{name:'Lemonade stand',cat:'shops',w:2,h:2,cost:450},
 tree:{name:'Shade tree',cat:'scenery',w:1,h:1,cost:90},flower:{name:'Flower bed',cat:'scenery',w:1,h:1,cost:55},bench:{name:'Park bench',cat:'scenery',w:1,h:1,cost:75}
 };
 const catalogue={paths:{title:'Paths',icon:'path',ids:['garden','plaza','queue']},rides:{title:'Attractions',icon:'wheel',ids:['carousel']},shops:{title:'Food & shops',icon:'shop',ids:['lemonade']},scenery:{title:'Scenery',icon:'tree',ids:['tree','flower','bench']},staff:{title:'Staff',icon:'staff',future:['Janitor','Mechanic','Entertainer']},manage:{title:'Park management',icon:'chart',future:['Finances','Guest thoughts','Park rating']}};
 const defaults=()=>({version:2,minutes:540,speed:1,cash:25000,builds:[]});
 function footprint(id,x,z,rot=0){const i=items[id];if(!i)return null;return {x,z,w:rot%2?i.h:i.w,h:rot%2?i.w:i.h}}
 function cells(f){const a=[];for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++)a.push(z*GRID+x);return a}
 function reserved(x,z){return z===GRID-1&&x>=17&&x<=22}
 function occupancy(s){const map=new Map();s.builds.forEach((b,i)=>cells(footprint(b.id,b.x,b.z,b.rot)).forEach(k=>map.set(k,i)));return map}
 function check(s,id,x,z,rot=0,map=occupancy(s),ignoreCash=false){
 const f=footprint(id,x,z,rot);if(!f||!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(rot)||rot<0||rot>3)return {ok:false,reason:'Invalid footprint'};
 if(x<0||z<0||x+f.w>GRID||z+f.h>GRID)return {ok:false,reason:'Outside park boundary'};
 for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){if(reserved(X,Z)&&items[id].cat!=='paths')return {ok:false,reason:'Keep the entrance clear'};if(map.has(Z*GRID+X))return {ok:false,reason:'Space already occupied'}}
 if(!ignoreCash&&s.cash<items[id].cost)return {ok:false,reason:'Not enough cash'};
 return {ok:true,reason:'Ready to build',f};
 }
 function place(s,id,x,z,rot=0){const r=check(s,id,x,z,rot);if(!r.ok)return r;s.builds.push({id,x,z,rot});s.cash-=items[id].cost;return r}
 // Wobble-style bounded rectangle. Entire selection commits atomically or not at all.
 const PATH_LIMIT=16;
 function pathRect(s,id,a,b,map=occupancy(s)){
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger)||!items[id]||items[id].cat!=='paths')return {ok:false,reason:'Invalid path selection',f:null,tiles:[],cost:0};
  const f={x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1};
  const count=f.w*f.h,cost=count*items[id].cost,fail=reason=>({ok:false,reason,f,tiles:[],count,cost});
  if(f.x<0||f.z<0||f.x+f.w>GRID||f.z+f.h>GRID)return fail('Outside park boundary');
  if(f.w>PATH_LIMIT||f.h>PATH_LIMIT)return fail('Maximum 16 × 16 tiles per drag');
  if(s.cash<cost)return fail('Not enough cash');
  const tiles=[];
  for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++){
   if(map.has(z*GRID+x))return fail('Blocked by existing construction');
   tiles.push({id,x,z,rot:0});
  }
  // Order the visual cascade from the pointer-down corner, even on reverse drags.
  tiles.sort((p,q)=>(Math.abs(p.x-a.x)+Math.abs(p.z-a.z))-(Math.abs(q.x-a.x)+Math.abs(q.z-a.z)));
  return {ok:true,reason:'Release to build',f,tiles,count,cost};
 }
 function placePaths(s,id,a,b){const r=pathRect(s,id,a,b);if(!r.ok)return r;s.builds.push(...r.tiles);s.cash-=r.cost;return r}
 function remove(s,x,z){if(x<0||z<0||x>=GRID||z>=GRID)return false;const n=occupancy(s).get(z*GRID+x);if(n===undefined)return false;s.builds.splice(n,1);return true}
 function normalize(s){if(!s||![1,2].includes(s.version)||!Number.isFinite(s.minutes)||s.minutes<0||!Number.isFinite(s.cash)||s.cash<0||![0,1,2,4].includes(s.speed))return null;
 const out={version:2,minutes:s.minutes,cash:s.cash,speed:s.speed,builds:[]};if(s.version===1)return out;if(!Array.isArray(s.builds)||s.builds.length>GRID*GRID)return null;
 const map=new Map();for(const b of s.builds){if(!b)return null;const r=check(out,b.id,b.x,b.z,b.rot,map,true);if(!r.ok)return null;const n=out.builds.length;out.builds.push({id:b.id,x:b.x,z:b.z,rot:b.rot});cells(r.f).forEach(k=>map.set(k,n))}return out}
 function read(store,key){try{return JSON.parse(store.getItem(key))}catch{return null}}
 function write(store,key,value){try{store.setItem(key,JSON.stringify(value));return true}catch{return false}}
 function prefs(raw,reduced=false){return {quality:[.75,1,1.5].includes(raw?.quality)?raw.quality:1,motion:typeof raw?.motion==='boolean'?raw.motion:!reduced}}
 function clock(minutes){const m=Math.floor(minutes)%1440;return {day:Math.floor(minutes/1440)+1,time:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}}
 return {SAVE,PREF,SIZE,TILE,GRID,items,catalogue,defaults,footprint,cells,occupancy,check,place,PATH_LIMIT,pathRect,placePaths,remove,normalize,read,write,prefs,clock};
})();
if(typeof module!=='undefined')module.exports=ParkModel;
