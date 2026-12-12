'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('../games/gpt-theme-park/park-guide.js');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const html=read('index.html'),app=read('app.js'),sw=read('park-sw.js');
const M=require('../games/gpt-theme-park/model.js');
const vs=read('visitors.js'),thoughtSource=vs.slice(vs.indexOf('const thoughts='),vs.indexOf(' // Read the current movement plan'));
const V=new Function(thoughtSource+';return {thoughts};')();
const data=G.content(M,V);
assert.equal(data.thoughts.length,Object.keys(V.thoughts).length);
assert.equal(data.buildings.length,Object.keys(M.catalogue).length);
for(const category of data.buildings){assert(category.examples.length);assert(category.description.length>20)}
for(const [prefix,keys] of [['settings',['graphics','motion','audio']],['guide',['thoughts','buildings','mechanics','controls']]]){
 for(const key of keys){assert(html.includes('id="'+prefix+'-tab-'+key+'"'));assert(html.includes('id="'+prefix+'-panel-'+key+'"'))}
}
const buttons=Array.from({length:3},(_,i)=>({attrs:{'aria-controls':'p'+i},events:{},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.events[k]=fn},focus(){this.focused=true}}));
const panels=buttons.map(()=>({hidden:false})),bar={events:{},querySelectorAll:()=>buttons,addEventListener(k,fn){this.events[k]=fn}};
const root={querySelector:s=>s==='[role="tablist"]'?bar:panels[Number(s.slice(2))]};
G.tabs(root);assert.equal(buttons[0].attrs['aria-selected'],'true');assert(panels[1].hidden);
buttons[1].events.click();assert(!panels[1].hidden&&panels[0].hidden);
bar.events.keydown({target:buttons[1],key:'ArrowRight',preventDefault(){}});assert(!panels[2].hidden&&buttons[2].focused);
bar.events.keydown({target:buttons[2],key:'Home',preventDefault(){}});assert(!panels[0].hidden&&buttons[0].focused);
assert(app.includes(" $('pause-settings').onclick=openSettings"));assert(app.includes(" $('pause-guide').onclick=openGuide"));assert(app.includes("guideDialog.open||leaveDialog.open"));assert(app.includes("if(saveAndLeave){menuDialog.close();showTitle()}"));
assert(sw.includes("'park-guide.js?v=2'"));
console.log('Guide registry, tabs, keyboard and pause/save wiring passed.');
