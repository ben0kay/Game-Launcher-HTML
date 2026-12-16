'use strict';
const assert=require('node:assert/strict');
const {create,PREF,LIMIT}=require('../games/gpt-theme-park/ui/placement/build-shortcuts.js');
const items=Object.fromEntries(Array.from({length:12},(_,i)=>['asset'+i,{name:'Ride '+i}]));
items.secret={name:'Hidden carousel'};items.land={name:'Land'};
const catalogue={rides:{title:'Rides',ids:Object.keys(items).filter(id=>id!=='land')},manage:{title:'Manage',ids:['land']}};
let saved=['asset0','asset0','invalid','secret'];let writes=0,hidden=true;
const model={items,catalogue,canFavorite:id=>id!=='land',buildingTags:id=>['Scenic'],read:()=>saved,write:(store,key,value)=>{assert.equal(key,PREF);saved=value.slice();writes++}};
const setup=()=>create({model,store:{},hidden:id=>hidden&&id==='secret',resolve:p=>({id:p.id})});
const q=setup();
assert.deepEqual(q.category('recent').ids,['asset0']);
q.setQuery('SCENIC ride 2');assert.deepEqual(q.category('search').ids,['asset2']);
q.setQuery('hidden');assert.deepEqual(q.category('search').ids,[]);
assert.equal(q.pick({id:'secret'}),null);assert.equal(q.pick({id:'land'}),null);assert.equal(q.pick({id:'asset1'}),'asset1');
assert.equal(q.remember('asset0'),false);assert.equal(writes,0);
for(let i=0;i<12;i++)q.remember('asset'+i);
assert.equal(q.category('recent').ids.length,LIMIT);assert.equal(q.category('recent').ids[0],'asset11');
q.remember('asset4');assert.equal(q.category('recent').ids[0],'asset4');
assert.deepEqual(setup().category('recent').ids,q.category('recent').ids);
hidden=false;assert.deepEqual(q.category('search').ids,['secret']);
q.register('example',{title:'Example',ids:()=>['asset2','land','invalid']});assert.deepEqual(q.category('example').ids,['asset2']);
assert.throws(()=>q.register('example',{ids:()=>[]}),/Invalid/);
console.log('Build shortcut search, research concealment, bounded recent history, picking and extension passed.');

 // HUD-01A desktop specialization retains the existing shared controls and cache path.
 const fs=require('node:fs'),path=require('node:path');
 const game=path.join(__dirname,'../games/gpt-theme-park');
 const shell=fs.readFileSync(path.join(game,'index.html'),'utf8');
 const styles=fs.readFileSync(path.join(game,'ui/placement/build-shortcuts.css'),'utf8');
 const worker=fs.readFileSync(path.join(game,'park-sw.js'),'utf8');
 for(const id of ['favorites-tool','eyedropper-tool','search-tool','recent-tool','bulldoze','mobile-view','pan-mode','cam-left','cam-right','cam-in','cam-out','cam-home','cam-overview','build-rotate','mobile-pan','mobile-place','build-status'])
  assert.equal((shell.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+' retains one shared DOM control');
 assert(styles.includes('@media(min-width:761px) and (hover:hover) and (pointer:fine)'));
 assert(styles.includes('.bottom>.camera-tools{display:none}'));
 assert(styles.includes('body:not(.touch-placement) #placement-hud .camera-tools :is(#cam-left,#cam-right,#cam-in,#cam-out,#cam-home,#cam-overview){display:none}'));
 assert(styles.includes('.bottom>.build-docks>.bottom-tools{width:100%;grid-column:2;grid-row:1}'));
 assert(styles.includes('margin:0 -10px;padding:3px 10px;border-radius:0'));
 assert(shell.includes('ui/placement/build-shortcuts.css?v=3')&&worker.includes('ui/placement/build-shortcuts.css?v=3'));
 console.log('Desktop HUD retains shared controls and matching cached stylesheet.');
