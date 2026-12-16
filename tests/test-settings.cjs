'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const S=require('../core/settings.js'),A=require('../core/appearance.js'),{routes}=require('../core/navigation-registry.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const initial={
 'nexus-appearance-v1':JSON.stringify({version:1,theme:'midnight',homeTheme:'inherit',density:'compact',width:'wide',hidden:['news']}),
 'bens-arcade-library-preferences-v1':JSON.stringify({sort:'az',compact:true,mobileCompact:false}),
 'bens-arcade-card-customization-v1':JSON.stringify({desktop:'list',mobile:'compact',description:'hide',art:false,metadata:true,secondary:'menu'}),
 'nexus-gps-drive-v1':JSON.stringify({adaptive:false,pitch:50,hud:false}),
 'nexus-gps-smooth-v1':'0','nexus-gps-render-v1':'battery','nexus-gps-skin-v1':'nexus-dark',
 'nexus-gps-graphics-v1':JSON.stringify({buildings:false,terrain:true,relief:1.5,nature:false,roads:true,lod:false}),
 'game-save':'secret-save','nexus-gps-favorites-v1':'private-place','bens-arcade-favourites-v1':'private-favs','bens-arcade-ideas-progress-v1':'progress','bens-kitchen-groceries-v1':'groceries'
};
function host(values={}){const map=new Map(Object.entries(values));return {map,localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),clear(){throw Error('Never clear storage')}}}}
const h=host(initial),ids=S.groups().map(g=>g.id);assert.equal(ids.length,8);
assert.equal(A.read(h).theme,'midnight');assert.equal(S.read(h,'arcade-library').sort,'az');assert.equal(S.read(h,'arcade-cards').desktop,'list');assert.equal(S.read(h,'gps-drive').pitch,50);assert.equal(S.read(h,'gps-smooth'),false);assert.equal(S.read(h,'gps-render'),'battery');assert.equal(S.read(h,'gps-skin'),'nexus-dark');assert.equal(S.read(h,'gps-graphics').lod,false);
assert.deepEqual(Object.fromEntries(h.map),initial,'reading must not rewrite storage');
const backup=S.exportBackup(h,ids);for(const s of ['secret-save','private-place','private-favs','progress','groceries'])assert(!backup.includes(s));
const parsed=S.parseBackup(backup);assert.deepEqual(Object.keys(parsed),ids);
const target=host({'game-save':'untouched','nexus-gps-smooth-v1':'1'});assert(S.applyBackup(target,backup,['gps-skin','gps-graphics']).ok);assert.equal(target.map.get('nexus-gps-skin-v1'),'nexus-dark');assert.equal(S.read(target,'gps-graphics').lod,false);assert.equal(target.map.get('nexus-gps-smooth-v1'),'1');assert.equal(target.map.get('game-save'),'untouched');
assert(S.applyBackup(target,backup,ids).ok);for(const id of ids)assert.deepEqual(S.read(target,id),S.read(h,id));
assert.equal(target.map.get('nexus-gps-smooth-v1'),'0');assert.equal(target.map.get('nexus-gps-render-v1'),'battery');
assert(S.resetSelected(target,['gps-smooth']).ok);assert.equal(S.read(target,'gps-smooth'),true);assert.equal(target.map.get('nexus-gps-render-v1'),'battery');assert.equal(target.map.get('game-save'),'untouched');
assert.deepEqual(S.normalize('gps-graphics',{lod:'bad',relief:99}),S.defaults('gps-graphics'));
const before=Object.fromEntries(target.map);for(const bad of ['{','{}','x'.repeat(65537),backup.replace('"battery"','"invalid"'),backup.replace('"gps-skin"','"game-save"'),backup.replace('"gps-skin"','"__proto__"'),backup.replace('"version": 1','"version": 99')]){assert(!S.applyBackup(target,bad,['gps-render']).ok);assert.deepEqual(Object.fromEntries(target.map),before)}
assert(!S.resetSelected(target,['game-save']).ok);assert.deepEqual(Object.fromEntries(target.map),before);
const fail=host({'nexus-gps-skin-v1':'classic','nexus-gps-render-v1':'auto'}),write=fail.localStorage.setItem;let calls=0;fail.localStorage.setItem=(k,v)=>{if(++calls===2)throw Error('quota');write(k,v)};
const result=S.applyBackup(fail,backup,['gps-render','gps-skin']);assert(!result.ok&&result.rollback);assert.equal(fail.map.get('nexus-gps-render-v1'),'auto');assert.equal(fail.map.get('nexus-gps-skin-v1'),'classic');
const blocked={get localStorage(){throw Error('blocked')}};assert.deepEqual(S.read(blocked,'appearance'),S.defaults('appearance'));assert(!S.save(blocked,'gps-render','battery').ok);assert(!S.resetSelected(blocked,['gps-render']).ok);
const {relativeLink}=require('../core/portal-paths.cjs');
for(const page of Object.keys(routes)){const h=read(page),s=h.indexOf('src="'+relativeLink(page,'core/settings.js?v=1')+'"'),a=h.indexOf('src="'+relativeLink(page,'core/appearance.js?v=2')+'"');assert(s>=0&&s<a,page+' settings load order')}
for(const f of ['core/settings.js','core/appearance.js','core/dev-options.js','arcade/app.js','gps/app.js'])new vm.Script(read(f),{filename:f});
const sw=read('kitchen-sw.js');assert(sw.includes('"core/settings.js?v=1"')&&sw.includes('"core/appearance.js?v=2"')&&sw.includes('bens-kitchen-offline-v19'));
console.log('Eight settings schemas, legacy codecs, no read writes, allowlisted backup, selective restore/reset, invalid inputs, rollback, blocked storage and bootstrap order verified');
