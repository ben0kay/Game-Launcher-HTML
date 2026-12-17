'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('../games/gpt-theme-park/ui/guide/park-guide.js');
const V=require('../games/gpt-theme-park/simulation/visitors/thought-definitions.js');
const rootPath=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(rootPath,n),'utf8');
class Node{
 constructor(tag,doc){this.tag=tag;this.ownerDocument=doc;this.children=[];this.attrs={};this.style={};this.dataset={};this.events={};this.id='';this.className='';this.hidden=false;this.scrollTop=0;this.scrollWidth=400;this.clientWidth=200;}
 setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]}
 append(...nodes){for(const n of nodes){if(n.parent){const i=n.parent.children.indexOf(n);if(i>=0)n.parent.children.splice(i,1)}n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this.append(...nodes)}
 matches(s){return s.startsWith('#')?this.id===s.slice(1):s.startsWith('.')?this.className.split(' ').includes(s.slice(1)):s==='[role="tablist"]'?this.attrs.role==='tablist':s==='[role="tab"]'?this.attrs.role==='tab':this.tag===s}
 closest(s){return this.matches(s)?this:this.parent?.closest(s)}
 querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]??null}
 addEventListener(k,v){this.events[k]=v} focus(){this.focused=true} scrollIntoView(opts){this.scrolled=opts}
}
const doc={createElement:t=>new Node(t,doc),createElementNS:(_,t)=>new Node(t,doc)};
const node=(tag,id='',role='')=>{const n=doc.createElement(tag);n.id=id;if(role)n.setAttribute('role',role);return n};
const root=node('dialog','guide-dialog'),mainBar=node('div','','tablist'),content=node('div');content.className='guide-content';root.append(mainBar,content);
const keys=['thoughts','buildings','tags','mechanics','controls','assets','milestones'],mounts={};
for(const k of keys){const button=node('button','guide-tab-'+k,'tab');button.setAttribute('aria-controls','guide-panel-'+k);mainBar.append(button);const panel=node('section','guide-panel-'+k,'tabpanel');const mount=node('div','guide-'+k);mounts[k]=mount;panel.append(mount);content.append(panel)}
const sentinel=node('span');mounts.assets.append(sentinel);const milestone=node('span');mounts.milestones.append(milestone);
const M={limits:{maximum:()=>64},catalogue:{},buildingTagGuide:()=>[{id:'ride',label:'Ride',description:'Ride category',group:'categories',count:1,examples:['Example ride']},{id:'rest',label:'Rest',description:'Rest service',group:'services',count:1,examples:['Example bench']}],conditionRating:()=>({id:'excellent',label:'Excellent',happiness:1})};
const data=G.content(M,V);
for(const key of ['mechanics','controls']){
 const groups=data.subcategories[key],titles=groups.flatMap(a=>a.entries.map(e=>e.title));
 assert.equal(new Set(titles).size,titles.length);assert.deepEqual(titles.slice().sort(),data[key].map(a=>a.title).sort());assert(groups.every(a=>a.entries.length));
}
assert.equal(data.subcategories.mechanics.length,6);assert.equal(data.subcategories.controls.length,3);
const main=G.tabs(root);G.render(root,M,V);
assert.equal(data.subcategories.tags.length,7);assert.equal(root.querySelector('#guide-tags'),mounts.tags);
assert(root.querySelector('#guide-panel-tags-topic-services').querySelectorAll('strong').some(n=>n.textContent==='Rest'));
const tagButtons=root.querySelector('#guide-panel-tags').querySelector('[role="tablist"]').querySelectorAll('[role="tab"]');tagButtons[2].events.click();assert(!root.querySelector('#guide-panel-tags-topic-services').hidden);
assert.equal(root.querySelector('#guide-assets'),mounts.assets);assert.equal(mounts.assets.children[0],sentinel);
assert.equal(root.querySelector('#guide-milestones'),mounts.milestones);assert.equal(mounts.milestones.children[0],milestone);
assert.equal(root.querySelector('#guide-thoughts'),mounts.thoughts);assert.equal(mounts.thoughts.children.length,data.thoughts.length);
assert(root.querySelector('#guide-panel-thoughts-topic-icons').querySelector('strong').textContent==='Thought bubbles');
for(const key of ['mechanics','controls']){
 const panel=root.querySelector('#guide-panel-'+key),titles=panel.querySelectorAll('strong').map(a=>a.textContent);
 for(const card of data[key])assert.equal(titles.filter(t=>t===card.title).length,1,card.title);
 assert.equal(root.querySelector('#guide-'+key),mounts[key]);
}
const maintenance=root.querySelector('#guide-panel-mechanics-topic-maintenance');
assert(maintenance.querySelector('.guide-ratings'));assert(!root.querySelector('#guide-panel-mechanics-topic-operations').querySelector('.guide-ratings'));
assert(root.querySelector('#guide-panel-controls-topic-building').querySelectorAll('strong').some(n=>n.textContent==='Construction shortcuts'));
content.scrollTop=500;main.select(3);assert.equal(content.scrollTop,0);
const mechanicsPanel=root.querySelector('#guide-panel-mechanics'),bar=mechanicsPanel.querySelector('[role="tablist"]'),buttons=bar.querySelectorAll('[role="tab"]');
content.scrollTop=900;buttons[1].events.click();assert.equal(content.scrollTop,0);assert(!maintenance.hidden);assert.equal(buttons[1].getAttribute('aria-selected'),'true');assert.equal(buttons[1].scrolled.inline,'nearest');
content.scrollTop=300;bar.events.keydown({target:buttons[1],key:'End',preventDefault(){}});assert.equal(content.scrollTop,0);assert(buttons.at(-1).focused);assert.equal(buttons.at(-1).tabIndex,0);assert(maintenance.hidden);
main.select(4);main.select(3);assert(!root.querySelector('#guide-panel-mechanics-topic-park').hidden);
const html=read('index.html'),sw=read('park-sw.js'),css=read('ui/guide/guide.css');
for(const file of ['ui/guide/park-guide.js','ui/guide/guide.css']){const url=html.match(new RegExp(file.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];assert(url&&sw.includes("'"+url+"'"),file)}
assert(css.includes('overflow-x:auto'));assert(css.includes('position:sticky'));
console.log('GUIDE-01C: grouped cards, original mounts and icons, maintenance legend, keyboard/scroll navigation, retained selection and offline versions passed.');

// Single-scroll shell and accessible close control, independent of topic content length.
const guideMarkup=html.match(/<dialog id="guide-dialog"[\s\S]*?<\/dialog>/)[0];
assert.equal((guideMarkup.match(/id="guide-done"/g)||[]).length,1);
assert(/<header class="guide-header">[\s\S]*id="guide-done"[\s\S]*<\/header>/.test(guideMarkup));
assert(guideMarkup.indexOf('id="guide-done"')<guideMarkup.indexOf('class="park-dialog-content guide-content"'));
assert(/#guide-dialog\.park-tab-dialog\{[^}]*height:min\(880px,90dvh\)[^}]*overflow:clip/.test(css));
assert(/#guide-dialog\[open\]\{display:flex;flex-direction:column\}/.test(css));
assert(/#guide-dialog>\.guide-content\{[^}]*min-height:0[^}]*max-height:none[^}]*overflow-y:scroll[^}]*scrollbar-gutter:stable/.test(css));
assert(!css.includes('#guide-dialog .park-dialog-content{max-height:'));
console.log('Guide fixed shell, header Done and single content scroller contract passed.');
