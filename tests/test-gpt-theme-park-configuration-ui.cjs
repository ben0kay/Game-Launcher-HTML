'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../games/gpt-theme-park');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),css=read('ui/styles/navy.css'),drawerCss=read('ui/inspectors/upgrade-section.css'),js=read('ui/inspectors/configuration-section.js'),sw=read('park-sw.js');
assert.match(html,/<button id="building-settings-open"[^>]*aria-controls="operating-configuration" hidden>/);
assert.match(html,/<section id="operating-configuration" class="panel building-inspector-drawer"[^>]*hidden>/);
assert.match(css,/#structure-panel\{[^}]*width:min\(var\(--structure-inspector-width\),100%\)[^}]*max-height:48dvh[^}]*overflow-y:auto/);
assert.match(css,/#structure-panel \.panel-head\{[^}]*position:sticky/);
assert.match(drawerCss,/#structure-panel ~ \.building-inspector-drawer\{position:absolute/);
assert.match(drawerCss,/#operating-settings\{grid-template-columns:minmax\(0,1fr\)\}/);
assert.match(css,/\.building-inspector-drawer \.inspector-action\{[^}]*background:linear-gradient/);
for(const file of ['ui/styles/navy.css','ui/inspectors/configuration-section.js','ui/inspectors/upgrade-section.css','ui/inspectors/structure-inspector.js']){
 const version=html.match(new RegExp(file.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];
 assert(version&&sw.includes("'"+version+"'"),file+' cache version');
}
const UI=require(path.join(root,'ui/inspectors/configuration-section.js'));
const doc={activeElement:null,createElement:tag=>node(tag)};
function node(tag){return {tag,children:[],events:{},dataset:{},textContent:'',value:'',
 appendChild(child){child.parent=this;this.children.push(child);return child},
 get lastElementChild(){return this.children.at(-1)},
 remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)},
 setAttribute(k,v){this[k]=String(v)},addEventListener(k,fn){this.events[k]=fn},
 closest(){return null},get valueAsNumber(){return Number(this.value)}
}}
const settings=node('div'),building={id:'synthetic'},descriptor={id:'testCount',label:'Test count',control:'stepper',policy:'close-drain-apply'};
let requested=1,pending=null,cancelled=0;
const model={items:{synthetic:{}},configuration:{schema:()=>schema,
 describe:()=>({requested,effective:requested,limits:{min:1,max:4,step:1},effectiveLimits:{min:1,max:4},override:requested===1?undefined:requested,defaultValue:1,pending,reason:null}),
 request:(_b,id,value)=>{assert.equal(id,descriptor.id);if(value===undefined)requested=1;else pending={id,value};return {ok:true}},
 cancel:()=>{pending=null;cancelled++;return true}
}};
const drawer={opened:false,setOpen(value){this.opened=value;},focus(){}};
const schema=[descriptor],ctx={b:building,visitors:{configuration:{}}};
const section=UI.create({$:()=>settings,doc,M:model,text(){},createDrawer:()=>drawer,paint(){section.paint(ctx);}})[0];
let toggle;section.bind((id,event,handler)=>{assert.equal(id,'building-settings-open');toggle=handler;});
section.paint(ctx);assert.equal(drawer.opened,false);
toggle();assert.equal(drawer.opened,true);
const row=settings.children[0],input=row.children[0].children[0],apply=row.children[2],reset=row.children[3];
assert.equal(row.className,'operating-setting');
assert.equal(input.id,'testCount');
assert.equal(apply.className,'inspector-action inspector-action-primary');
assert.match(apply['aria-label'],/when empty/);
assert.equal(reset.className,'inspector-action');
input.value='3';input.events.input();doc.activeElement=input;section.paint(ctx);
assert.equal(input.value,'3');assert.strictEqual(settings.children[0],row);
apply.events.click();assert.equal(pending.value,3);assert.equal(reset.textContent,'Cancel');assert.equal(input.disabled,true);
reset.events.click();assert.equal(cancelled,1);assert.equal(input.disabled,false);
section.deactivate();assert.equal(settings.children.length,0);assert.equal(drawer.opened,false);
console.log('Shared compact configuration controls, navy styling, panel bounds, pending/reset and cache contract passed.');
