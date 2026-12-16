'use strict';
// Regenerate checked-in static HTML. No browser JS or deployment build step required.
const fs=require('node:fs'),path=require('node:path');
const applications=require('./application-registry.cjs');
const {createNavigation}=require('./navigation-registry.cjs');
const {createRenderer}=require('./navigation-renderer.cjs');
const {browserSource}=require('./application-renderer.cjs');

// Root HTML and portal-owned directories only. Docs, tests and retained game
// packages are outside these roots. Registered aliases have their own contract.
const portalDirectories=['home','arcade','toolbox','creation','recipes','kitchen','news',
 'entertainment','watchlist','life-planner','planner','gps','utility','utility-toolbox',
 'stock-market','markets','deals','service-monitor','techdesk','science','games/arcade','games/creation-studio','games/prompt-toolbox'];
function* htmlFiles(root,dir=''){
 const folder=path.join(root,dir);
 if(!fs.existsSync(folder))return;
 for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
  const file=path.posix.join(dir,entry.name);
  if(dir&&entry.isDirectory())yield* htmlFiles(root,file);
  if(entry.isFile()&&file.toLowerCase().endsWith('.html'))yield file;
 }
}
function syncNavigation(root,{check=false,registry=applications}={}){
 const {groups,routes,brand}=createNavigation(registry),{renderPage}=createRenderer(registry);
 const read=file=>fs.readFileSync(path.join(root,file),'utf8');
 function requireFile(file){
  let directory=root;
  for(const part of file.split('/')){
   if(!fs.readdirSync(directory).includes(part))throw Error('Missing or incorrectly cased portal file: '+file);
   directory=path.join(directory,part);
  }
  if(!fs.lstatSync(directory).isFile())throw Error('Expected portal file: '+file);
 }
 const files=Object.keys(routes).sort(),pending=[];
 const pages=registry.apps.filter(entry=>entry.href===entry.file);
 const aliases=new Set(pages.flatMap(entry=>entry.aliases||[]));
 for(const entry of pages){
  if(!Object.hasOwn(routes,entry.file))throw Error('Missing navigation route: '+entry.file);
  requireFile(entry.file);
 }
 for(const alias of aliases)requireFile(alias);
 const directories=new Set([...portalDirectories,...files.map(file=>path.posix.dirname(file)).filter(dir=>dir!=='.')]);
 for(const dir of ['',...directories])for(const file of htmlFiles(root,dir)){
  if(!Object.hasOwn(routes,file)&&!aliases.has(file)&&/<header\b[^>]*class="portal-header"/.test(read(file)))throw Error('Register new portal page: '+file);
 }
 const links=[brand.home,brand.icon,...Object.values(groups).flatMap(group=>group.links.map(([href])=>href)),
  ...registry.quick().map(entry=>entry.href),...registry.directory().map(entry=>entry.roadmap)];
 for(const href of new Set(links)){
  const [file,fragment]=href.split('#');
  requireFile(file);
  if(fragment&&!registry.apps.some(entry=>entry.href===href))throw Error('Unregistered portal fragment: '+href);
 }
 for(const asset of ['core/settings.js','core/appearance.js','core/performance.js','core/design-tokens.css','core/themes.css',
  'core/navigation-path.css','core/navigation-path.js','nexus-dashboard.js','nexus-history.js','portal-header.css'])requireFile(asset);
 for(const file of files){
  const html=read(file),next=renderPage(file,html);
  if(next!==html)pending.push({file,next});
 }
 const file='core/applications.js',next=browserSource(registry);
 if(!fs.existsSync(path.join(root,file))||read(file)!==next)pending.push({file,next});
 if(!check)for(const item of pending)fs.writeFileSync(path.join(root,item.file),item.next);
 return {files,pending};
}
if(require.main===module){
 const check=process.argv.includes('--check');
 const {files,pending}=syncNavigation(path.join(__dirname,'..'),{check});
 if(check&&pending.length){
  console.error('Stale generated navigation: '+pending.map(item=>item.file).join(', '));
  console.error('Run node core/sync-navigation.cjs and commit the generated HTML.');
  process.exitCode=1;
 }else console.log('Portal navigation: '+files.length+' registered pages; '+pending.length+' '+(check?'stale':'updated'));
}
module.exports={syncNavigation};
