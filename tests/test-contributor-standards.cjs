'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const guide=read('AGENTS.md');assert(guide.length<9000,'Root guide must stay concise');const links=[...guide.matchAll(/\]\((docs\/[^)]+)\)/g)].map(m=>m[1]);for(const p of links)assert(fs.existsSync(path.join(root,p)),p+' missing');
for(const name of ['arcade','navigation','ui','runtime','roadmaps','delivery','studio'])assert(links.includes('docs/standards/'+name+'.md'));
assert(read('docs/standards/arcade.md').includes('IDEAS_PREAMBLE'));assert(read('docs/standards/delivery.md').includes('nexus-whats-new.js'));
const h=read('docs/templates/studio-page.html'),css=read('creation/studio.css');for(const cls of ['studio-workshop','studio-workspace','studio-stage','studio-viewport','controls-panel','settings-iconbar','settings-tabs','settings-scroll','settings-pane','studio-generate'])assert(h.includes(cls)&&css.includes('.'+cls),cls);
const tabs=[...h.matchAll(/<button[^>]*role="tab"[^>]*>/g)];assert(tabs.length>=2);
for(const [tag] of tabs){for(const attr of ['title','aria-label','aria-controls','aria-selected','tabindex'])assert(tag.includes(attr+'='));const id=tag.match(/aria-controls="([^"]+)"/)[1],tab=tag.match(/ id="([^"]+)"/)[1];assert(h.includes('id="'+id+'" aria-labelledby="'+tab+'"'));assert(h.includes('id="'+tab+'"'))}
assert(h.includes('role="tablist"')&&h.includes('core/tabs.js?v=1'));assert(h.includes('aria-hidden="true" focusable="false"'));
assert(read('core/check.cjs').includes('test-'));console.log('Contributor standards, template links, shared workspace and accessible icon tabs verified');
