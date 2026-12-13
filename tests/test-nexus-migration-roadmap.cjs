'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const home=read('index.html'),road=read('nexus-roadmap.html');
assert(home.match(/<footer class="foot">[\s\S]*?<a href="nexus-roadmap.html">[^<]*Development Roadmap[^<]*<\/a>[\s\S]*?<\/footer>/));
for(let i=1;i<=6;i++){const id='mig-'+String(i).padStart(2,'0');assert(road.includes('href="#'+id+'"'));assert(road.includes('id="'+id+'"'));assert(road.match(new RegExp('<details class="road-phase" id="'+id+'"><summary>[\\s\\S]*?<span class="road-status (?:planned|partial|implemented)">')));}
for(let i=1;i<=10;i++)assert(road.includes('id="phase-'+String(i).padStart(2,'0')+'"'));
assert(road.includes('https://ben0kay.github.io/Nexus/'));console.log('Homepage development link, original CORE phase IDs and six migration phases verified');
