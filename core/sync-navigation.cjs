'use strict';
// Regenerate checked-in static HTML. No browser JS or deployment build step required.
// Usage: node core/sync-navigation.cjs [--check]
const fs=require('node:fs'),path=require('node:path');
const {groups,routes,brand}=require('./navigation-registry.cjs');
const {renderPage}=require('./navigation-renderer.cjs');
const {browserSource}=require('./application-renderer.cjs');
const root=path.join(__dirname,'..'),check=process.argv.includes('--check');
const files=Object.keys(routes).sort(),pending=[];
for(const file of fs.readdirSync(root).filter(x=>x.endsWith('.html'))){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 if(html.includes('<header class="portal-header"')&&!Object.hasOwn(routes,file))throw Error('Register new portal page: '+file);
}
for(const href of new Set([brand.home,brand.icon,...Object.values(groups).flatMap(g=>g.links.map(l=>l[0]))])){
 if(!fs.existsSync(path.join(root,href.split('#')[0])))throw Error('Missing navigation target: '+href);
}
for(const file of files){const full=path.join(root,file),html=fs.readFileSync(full,'utf8'),next=renderPage(file,html);if(next!==html)pending.push({file,full,next})}
const generated=path.join(root,'core/applications.js'),next=browserSource();if(!fs.existsSync(generated)||fs.readFileSync(generated,'utf8')!==next)pending.push({file:'core/applications.js',full:generated,next});
if(check&&pending.length){console.error('Stale generated navigation: '+pending.map(x=>x.file).join(', '));console.error('Run node core/sync-navigation.cjs and commit the generated HTML.');process.exitCode=1}
else{if(!check)for(const {full,next} of pending)fs.writeFileSync(full,next);console.log('Portal navigation: '+files.length+' registered pages; '+pending.length+' '+(check?'stale':'updated'))}
