'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {classify,manifest}=require('../core/organization-map.cjs'),{scanSources,clean}=require('../core/organization-scan.cjs');
const root=path.join(__dirname,'..'),saved=JSON.parse(fs.readFileSync(path.join(root,'docs/organization-inventory.json'),'utf8'));
assert.equal(saved.files.length,saved.counts.tracked);assert.equal(new Set(saved.files.map(x=>x.source)).size,saved.files.length);
for(const f of saved.files){assert(/^[0-9a-f]{40}$/.test(f.sha));assert.equal(classify(f.source).target,f.target)}
assert.equal(classify('recipes.html').policy,'retain-pwa-entry');assert.equal(classify('games/gpt-theme-park/index.html').target,'games/gpt-theme-park/index.html');
assert.equal(classify('creation-city.html').target,'games/creation-studio/city/index.html');
assert.equal(classify('core/urls.js').policy,'retain-bootstrap');assert.equal(classify('utility/tools/a.js').target,'utility-toolbox/tools/a.js');
assert.equal(clean('https://example.com/key?secret=abc'),null);
const files=new Map([['index.html','<script src="a/app.js"></script><link href="a/style.css?v=1">'],['a/app.js','fetch("data.json"); new Worker("a/worker.js"); fetch(variable); localStorage.getItem("private-value");'],['a/worker.js','importScripts("./helper.js");'],['a/style.css','x{background:url(../pic.png)}'],['a/helper.js',''],['data.json','{}'],['pic.png','']]);
const entries=[...files].map(([path])=>({path,sha:'0'.repeat(40),mode:'100644',size:0}));
const r=scanSources(files,entries);assert(r.edges.some(e=>e.source==='a/app.js'&&e.target==='data.json'));assert(r.edges.some(e=>e.source==='a/worker.js'&&e.target==='a/helper.js'));assert(r.edges.some(e=>e.source==='a/style.css'&&e.target==='pic.png'));assert(r.reports.some(x=>x.review['computed-path']));assert(!JSON.stringify(r).includes('private-value'));
assert(manifest([{path:'GPS.html'},{path:'gps.html'}]).collisions.length===0); // actual proposed target rules are case-sensitive
assert(manifest([{path:'games/A.js'},{path:'games/a.js'}]).collisions.length===1);
console.log('ORG-01 inventory, stable exceptions, path context and secret-safe scanner fixtures verified');
