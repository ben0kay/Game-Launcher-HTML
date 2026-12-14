'use strict';
const assert=require('node:assert/strict'),T=require('../games/gpt-theme-park/ui/asset-thumbnails.js');
const M=require('../games/gpt-theme-park/model.js');
let draws=0,frames=new Map(),next=0,observers=[],fail=false;
const view={requestAnimationFrame(fn){frames.set(++next,fn);return next},cancelAnimationFrame(id){frames.delete(id)},
 IntersectionObserver:class{
  constructor(cb,options){this.cb=cb;this.options=options;this.targets=new Set();observers.push(this)}
  observe(t){this.targets.add(t)}unobserve(t){this.targets.delete(t)}disconnect(){this.targets.clear()}
  send(...changes){this.cb(changes)}
 }};
const doc={defaultView:view,createElement(tag){assert.equal(tag,'canvas');return {toDataURL:()=> 'data:image/png;base64,abc'}}};
const preview=(b,c,onTriangles)=>{draws++;assert.equal(b.x,0);assert.equal(c.width,256);assert.equal(c.height,160);if(fail)throw Error('failed');onTriangles?.(b.id==='queue'?0:123);return b.id!=='queue'};
const shared=T.create({model:M,preview,document:doc,limit:2});
assert.equal(shared.get('land'),null);assert.equal(shared.get('missing'),null);assert.equal(draws,0);
assert(shared.get('tree'));assert(shared.get('tree'));assert.equal(draws,1);
assert(shared.get('pine'));assert(shared.get('birch'));assert.equal(draws,3);assert(shared.get('tree'));assert.equal(draws,4,'LRU evicts oldest');
assert.equal(shared.get('queue'),null);assert.equal(shared.get('queue'),null);assert.equal(draws,5);
fail=true;assert.equal(shared.get('carousel'),null);fail=false;assert.equal(shared.get('carousel'),null);assert.equal(draws,6,'failed model cached as fallback');
const scroll={},dialog={open:true};let hidden=false;
const root={closest(sel){return sel==='dialog'?dialog:sel==='[hidden]'?(hidden?{}:null):scroll}};
const a={isConnected:true,getClientRects:()=>[{}]},b={isConnected:true,getClientRects:()=>[{}]},c={isConnected:true,getClientRects:()=>[]};
let applied=[],counts=[];
shared.observe(root,[{id:'pine',target:a,apply:s=>applied.push(['pine',s]),applyTriangles:n=>counts.push(n)},{id:'birch',target:b,apply:s=>applied.push(['birch',s])},{id:'tree',target:c,apply:s=>applied.push(['tree',s])}]);
assert.equal(draws,6);assert.equal(frames.size,0);
const obs=observers.at(-1),tick=()=>{const [id,fn]=frames.entries().next().value;frames.delete(id);fn()};
assert.equal(obs.options.root,scroll);
obs.send({target:a,isIntersecting:true},{target:b,isIntersecting:true},{target:c,isIntersecting:false});assert.equal(frames.size,1);tick();assert.equal(draws,7);assert.equal(applied.length,1);assert.deepEqual(counts,[123]);
obs.send({target:b,isIntersecting:false});tick();assert.equal(draws,7);
obs.send({target:b,isIntersecting:true});dialog.open=false;tick();assert.equal(draws,7);
dialog.open=true;obs.send({target:b,isIntersecting:true});tick();assert.equal(draws,8);assert.equal(applied.length,2);
obs.send({target:c,isIntersecting:true});tick();assert.equal(draws,8,'hidden target not generated');
shared.observe(root,[]);assert.equal(obs.targets.size,0);
const cached={isConnected:true,getClientRects:()=>[{}]};shared.observe(root,[{id:'birch',target:cached,apply:()=>{},applyTriangles:n=>counts.push(n)}]);observers.at(-1).send({target:cached,isIntersecting:true});tick();assert.equal(draws,8,'cached count needs no extra preview');assert.deepEqual(counts,[123,123]);
const fallback=T.create({model:M,document:doc,preview:undefined});assert.equal(fallback.get('tree'),null);
console.log('Asset thumbnails: shared LRU, invalid/failed fallback, visible-only one-per-frame generation and close/reopen passed.');

let measurements=0;preview.triangleCount=b=>{measurements++;return b.id==='tree'?123:456;};
const countOnly=T.create({model:M,preview,document:doc,limit:1}),priorDraws=draws;
assert.equal(countOnly.triangleCount('tree'),123);assert.equal(countOnly.triangleCount('tree'),123);assert.equal(countOnly.triangleCount('land'),0);assert.equal(countOnly.triangleCount('missing'),null);assert.equal(measurements,1);assert.equal(draws,priorDraws);
countOnly.get('tree');countOnly.get('pine');assert.equal(countOnly.triangleCount('tree'),123);assert.equal(measurements,1,'scalar cache survives thumbnail eviction');
