'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const html=read('index.html'),app=read('app.js'),css=read('ui/styles/navy.css'),sw=read('park-sw.js');
assert.equal((html.match(/<details class="game-updates">/g)||[]).length,1);
assert.match(html,/id="pause-updates-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="pause-updates"/);
assert.match(html,/id="pause-updates"[^>]*hidden/);
assert.match(html,/id="pause-updates-body"[^>]*><\/div>/,'no duplicated authored notes');
assert.match(css,/\.updates-open \.pause-layout\{grid-template-columns:minmax\(0,342px\) minmax\(0,1fr\)/);
assert.match(css,/@media\(max-width:640px\)[^]*grid-template-columns:minmax\(0,1fr\)/);
for(const p of ['app.js','ui/styles/navy.css']){
 const url=html.match(new RegExp(p.replaceAll('.','\\.')+'\\?v=\\d+'))[0];assert(sw.includes("'"+url+"'"));
}
const start=app.indexOf(' function setPauseUpdates('),end=app.indexOf(" $('return-menu').addEventListener",start);
assert(start>=0&&end>start);
const handlers={},buttonHandlers={},classes=new Set(),attrs={},button={addEventListener:(k,fn)=>buttonHandlers[k]=fn,setAttribute:(k,v)=>attrs[k]=v,focus(){this.focused=true}},panel={hidden:true},body={scrollTop:100,replaceChildren(...nodes){this.children=nodes}};
const nodes=[{title:'latest',cloneNode(deep){assert(deep);return {...this}}},{title:'older',cloneNode(deep){assert(deep);return {...this}}}];
const dialog={open:false,classList:{toggle(k,v){v?classes.add(k):classes.delete(k)}},addEventListener:(k,fn)=>handlers[k]=fn,showModal(){this.open=true}};
const $=id=>({'pause-updates-toggle':button,'pause-updates':panel,'pause-updates-body':body})[id],document={querySelector:s=>{assert.equal(s,'.game-updates .updates-body');return {children:nodes}}};
let invalidations=0;
const open=new Function('$','document','menuDialog','invalidate',app.slice(start,end)+'\nreturn openPauseMenu')($,document,dialog,()=>invalidations++);
open();assert(dialog.open&&panel.hidden);assert.equal(invalidations,1);
buttonHandlers.click();assert(!panel.hidden&&classes.has('updates-open'));assert.equal(attrs['aria-expanded'],'true');assert.equal(body.scrollTop,0);
assert.deepEqual(body.children.map(n=>n.title),['latest','older']);assert.notEqual(body.children[0],nodes[0]);
let prevented=false;handlers.cancel({preventDefault(){prevented=true}});assert(prevented&&panel.hidden&&dialog.open&&button.focused);
buttonHandlers.click();buttonHandlers.click();assert(panel.hidden&&!classes.has('updates-open'));
buttonHandlers.click();dialog.open=false;handlers.close();assert(panel.hidden&&attrs['aria-expanded']==='false');open();assert(panel.hidden&&dialog.open);
console.log('Pause What’s New: shared notes, toggle, keyboard dismissal, reset, responsive rules and cache URLs passed.');
