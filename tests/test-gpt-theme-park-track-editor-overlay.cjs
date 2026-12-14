'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const Overlay=new Function(read('ui/placement/coaster-editor.js')+'\nreturn ParkCoasterOverlay')();
function node(tag){return {tag,attrs:{},children:[],style:{},setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},replaceChildren(...c){this.children=c}}}
const svg=node('svg');svg.ownerDocument={createElementNS:(ns,tag)=>node(tag)};
const scene={available:true,projector:()=>((x,y,z)=>({x:x*10,y:z*10-y*2}))};
const overlay=Overlay.create({svg,scene,canvas:{getBoundingClientRect:()=>({left:0,top:0,width:400,height:400})}});
const a={id:'a',x:1,y:2,z:2},b={id:'b',x:9,y:2,z:2};
const data={sections:[{id:'a:b',samples:[a,b]}],pillars:[a,b],diagnostics:[{sectionId:'a:b',interval:[.4,.6]}],certified:false,selectedPillar:'a'};
overlay.paint(data);assert(svg.children.some(n=>n.attrs.stroke==='#ff626b'));assert(!svg.children.some(n=>n.attrs.stroke==='#46cf91'));
assert.equal(overlay.pick({x:10,y:16}).id,'a');assert.equal(overlay.pick({x:50,y:16}).id,'a:b');
const old=svg.children;overlay.paint(data);assert.equal(svg.children,old);
overlay.paint({...data,certified:true,diagnostics:[]});assert(svg.children.some(n=>n.attrs.stroke==='#46cf91'));
overlay.hide();assert.equal(overlay.pick({x:50,y:16}),null);
console.log('Track editor overlay: localized red, neutral unchecked, certified green, selection and cache passed.');
