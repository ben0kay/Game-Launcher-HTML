'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=['nexus-roadmap.html','news-roadmap.html',...['terrain','texture','dungeon','planet','assets','units'].map(x=>'creation-'+x+'-roadmap.html')];
const counts=[10,16,15,10,14,0,18,11];
for(const [i,page] of pages.entries()){
 const html=read(page);assert(/href="roadmap\/roadmap\.css(?:\?[^\"]*)?"/.test(html)&&html.includes('roadmap/roadmap.js?v=1'),page);assert(html.includes('data-roadmap')&&html.includes('data-road-index')&&html.includes('data-road-actions'),page);
 const phases=[...html.matchAll(/<details class="road-phase" id="([^"]+)"[^>]*><summary>([\s\S]*?)<\/summary>/g)];
 assert.equal(phases.length,counts[i],page);assert.equal(new Set(phases.map(p=>p[1])).size,phases.length,page);
 for(const [,id,summary] of phases){assert(html.includes('href="#'+id+'"'),page+' '+id);assert(/road-status (implemented|partial|planned)/.test(summary));assert(summary.includes('road-num')&&summary.includes('road-phase-title'))}
 for(const status of ['total','implemented','partial','planned']){const n=status==='total'?phases.length:phases.filter(p=>p[2].includes('road-status '+status)).length;assert(html.includes('data-road-stat="'+status+'">'+n+'</strong>'),page+' '+status)}
 if(!phases.length)assert(html.includes('No phases defined yet'));
}
assert(read('index.html').includes('href="nexus-roadmap.html"'));assert(!read('creation/studio.css').includes('.road-phase'));new vm.Script(read('roadmap/roadmap.js'));
console.log('Eight shared roadmap pages, 94 stable phase IDs, static indexes, status totals, empty states and script syntax verified');
