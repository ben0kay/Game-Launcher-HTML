'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {registry,render,renderFile}=require('../core/ui-renderer.cjs'),UI=require('../core/ui.js');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
assert(registry.bindings.length>=86);assert.equal(new Set(registry.bindings.map(b=>b.id)).size,registry.bindings.length);
for(const file of new Set(registry.bindings.map(b=>b.path))){
 const html=read(file);assert.equal(renderFile(file,html),html,file+' stale CSS');
 const b=registry.bindings.find(b=>b.path===file),rule=render(b);
 assert(html.includes(rule));
 const marker='/* nexus-ui:'+b.id+':start */';
 const stale=html.replace(marker+rule,marker+'/* stale */');
 assert.notEqual(stale,html);assert.equal(renderFile(file,stale),html);
 assert.throws(()=>renderFile(file,html.replace(marker,'')));
}
const make=tag=>({tag,attrs:{},setAttribute(k,v){this.attrs[k]=v}});
const doc={createElement:make};const action=()=>42;
const node=UI.element('span','hello','quiet',doc);assert.equal(node.textContent,'hello');assert.equal(node.className,'quiet');
const b=UI.button('Open',action,'Open panel',doc);assert.equal(b.type,'button');assert.equal(b.onclick(),42);assert.equal(b.attrs['aria-label'],'Open panel');
const x=make('button'),y=make('button');UI.setPressed([x,y],y);assert.equal(x.attrs['aria-pressed'],'false');assert.equal(y.attrs['aria-pressed'],'true');
const calls=[],dialog={showModal(){calls.push('open')},close(){calls.push('close')}},focus={focus(){calls.push('focus')}};
UI.openDialog(dialog,focus);UI.closeDialog(dialog);assert.deepEqual(calls,['open','focus','close']);
for(const [page,app] of [['planner.html','planner/planner.js'],['creation-texture.html','creation/texture-app.js'],['news-space.html','news/space.js']]){
 const html=read(page),helper=html.indexOf('src="core/ui.js?v=1"'),consumer=html.indexOf('src="'+app+'?v='+(app==='news/space.js'?'core08':'core03')+'"');assert(helper>=0&&consumer>helper,page);
 assert(read(app).includes('NexusUI.'),app);
}
assert(!read('recipes.html').includes('src="core/ui.js'));
console.log('Component generation, stale/missing slot detection, native UI helpers and consumer script order verified');
