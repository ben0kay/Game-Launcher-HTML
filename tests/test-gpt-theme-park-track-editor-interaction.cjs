'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const Editor=new Function(fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/ui/placement/coaster-editor.js'),'utf8')+'\nreturn ParkCoasterEditor')();
function node(tag){return {tag,children:[],attrs:{},style:{},value:'',append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},get options(){return this.children}}}
const doc={createElement:node,createElementNS:(ns,tag)=>node(tag)},root=node('section'),svg=node('svg');root.ownerDocument=svg.ownerDocument=doc;
const a={id:'p1',x:4,y:3,z:8,yaw:0,pitch:0,bank:0},b={id:'p2',x:12,y:3,z:16,yaw:Math.PI/2,pitch:0,bank:0};
const ends={entry:{x:1,y:1,z:1,yaw:0,pitch:0,bank:0},exit:{x:2,y:1,z:2,yaw:0,pitch:0,bank:0}};
const route={closed:true,pillars:[a,b]},build={id:'coaster',coasterRoute:route},park={cash:100,builds:[build]};
const record={a,end:b,section:{id:'p1:p2',samples:[a,{x:8,y:3,z:12},b]}};
const profile={editor:['position','height','yaw','pitch','bank'],limits:{height:{min:1,max:36,step:.5},yaw:{min:-Math.PI,max:Math.PI,step:.1},pitch:{min:-1,max:1,step:.1},bank:{min:-1,max:1,step:.1}},span:{max:20},support:{}};
const issue={code:'train-car-overlap',reason:'Train cars are too close on a curve',sectionId:'p1:p2',interval:[.4,.6]};
let committed=0,previewPatch,changed=0;
const runtime={select:(build,kind,id)=>({build,route:build.coasterRoute,kind,id,handles:{start:4,end:4}}),inspect:()=>({ok:false,reason:issue.reason,diagnostics:[issue]}),
 preview:(park,build,selection,patch)=>{previewPatch=patch;return {ok:true,change:0,route:build.coasterRoute,sections:Object.keys(patch).length&&selection.kind==='section'?[record.section]:[]}},
 commit:(park,build,selection,patch)=>{committed++;return {ok:true,sections:[record.section]}},undo:()=>({ok:true})};
const model={TILE:2,items:{coaster:{name:'Coaster'}},coaster:{profile:()=>profile,sockets:()=>ends,geometry:()=>[record],environment:()=>({}),readiness:()=>({warning:issue.reason}),canUndo:()=>false}};
const project=(x,y,z)=>({x:x*10,y:z*10-y*2}),scene={available:true,project,projector:()=>project};
const editor=Editor.create({root,model,getPark:()=>park,target:()=>null,changed:()=>changed++,notify:()=>{},finish:()=>{},refresh:()=>{},getRuntime:()=>({coasterEditing:runtime}),overlay:{svg,scene,canvas:{getBoundingClientRect:()=>({left:0,top:0,width:400,height:400})}}});
editor.open(build);editor.paint(1);editor.paintOverlay();
assert(svg.children.some(n=>n.attrs.stroke==='#ff626b'),'paid first fault remains visible on selection');
const hit=editor.directStart({x:80,y:114},false);assert(hit?.hit.kind==='section');editor.paint(1);
assert.deepEqual(previewPatch,{},'selection must not persist default tangent handles');
editor.directMove(hit,{x:90,y:124});editor.paint(1);assert(Object.keys(previewPatch).length>0);
assert.equal(committed,0,'drag is a preview only');
editor.directCancel(hit);editor.paint(1);assert.deepEqual(previewPatch,{});
editor.directMove(hit,{x:90,y:124});editor.paint(1);editor.commit();assert.equal(committed,1);assert.equal(changed,1);
editor.clear();assert(svg.attrs.hidden!==undefined);
console.log('Track editor interaction: first fault retained, selection no-op, drag preview/cancel and explicit apply passed.');
