'use strict';
// ORG-01: provisional ownership, not authorization to move files.
function classify(p){
 const row=(owner,target,batch,policy='move-review',kind='source')=>({owner,target,batch,policy,kind});
 const page=(owner,target,batch)=>row(owner,target,batch,'legacy-entry-required','portal-page');
 const pair=(prefix,target,owner,batch)=>row(owner,target+p.slice(prefix.length),batch);
 if(p==='index.html')return row('home',p,'05','retain-public-entry','portal-page');
 if(p==='recipes.html'||p==='kitchen-sw.js'||p==='kitchen.webmanifest')return row('recipes',p,'11','retain-pwa-entry',p==='recipes.html'?'portal-page':'offline');
 if(p==='nexus-data.js')return row('shared-public-data',p,'05','consumer-review');
 if(p==='nexus-roadmap.html')return page('home','home/roadmap/index.html','05');
 if(p==='dev-options.html')return page('home','home/dev-options/index.html','05');
 if(/^nexus-(dashboard|whats-new)\./.test(p))return row('home','home/dashboard/'+p,'05');
 if(p==='portal-header.css'||p==='nexus-history.js')return row('core','core/navigation/'+p,'14','bootstrap-review');
 if(p==='nexus-icon.svg')return row('core','assets/branding/'+p,'14','bootstrap-review','asset');
 if(p==='arcade.html')return page('games','games/arcade/index.html','12');
 if(p==='prompt-toolbox.html')return page('games','games/prompt-toolbox/index.html','12');
 if(p.startsWith('arcade/'))return {...pair('arcade/','games/arcade/','games','12'),kind:p==='arcade/catalog.js'?'generated-output':'source'};
 if(p.startsWith('toolbox/'))return pair('toolbox/','games/prompt-toolbox/','games','12');
 if(p.startsWith('assets/covers/'))return {...pair('assets/covers/','games/arcade/assets/covers/','games','12'),kind:'asset'};
 if(p.startsWith('games/'))return row('standalone-games',p,'12','retain-package','standalone');
 if(p.startsWith('creation')){
  const names={studio:'terrain',terrain:'terrain',texture:'texture',dungeon:'dungeon',planet:'planet',assets:'assets',units:'unit-simulation',fantasy:'fantasy-map',city:'city'};
  const m=p.match(/^creation-([a-z]+)(-roadmap)?\.html$/);
  if(m&&names[m[1]])return page('creation-studio','games/creation-studio/'+names[m[1]]+'/'+(m[2]?'roadmap.html':'index.html'),'13');
  if(p.startsWith('creation/')){const b=p.slice(9),group=/^asset[.-]/.test(b)?'assets':/^unit-sim/.test(b)?'unit-simulation':/^fantasy-map/.test(b)?'fantasy-map':/^terrain[.-]/.test(b)?'terrain':/^texture[.-]/.test(b)?'texture':/^dungeon[.-]/.test(b)?'dungeon':/^city[.-]/.test(b)?'city':'shared';return row('creation-studio','games/creation-studio/'+group+'/'+b,'13',group==='shared'?'shared-consumer-review':'move-review')}
 }
 if(p.startsWith('kitchen/'))return pair('kitchen/','recipes/kitchen/','recipes','11');
 if(p.startsWith('images/'))return {...pair('images/','recipes/assets/','recipes','11'),policy:'pwa-asset-review',kind:'asset'};
 if(p==='news.html')return page('news','news/index.html','10');
 if(p==='news-roadmap.html')return page('news','news/roadmap.html','10');
 if(p==='news-local.html')return page('news','news/local/index.html','10');
 if(p==='news-space.html')return page('news','news/space/index.html','10');
 if(p==='science-lab.html')return page('news','news/space/science-lab/index.html','10');
 if(p.startsWith('science/'))return pair('science/','news/space/science-lab/','news','10');
 if(p.startsWith('news/')){const b=p.slice(5),g=/^(collect|event_parsers|test_|check_map_snapshot)/.test(b)?'collectors':/^local[.-]/.test(b)?'local':/^space[.-]/.test(b)?'space':'shared';return row('news','news/'+g+'/'+b,'10',g==='collectors'?'workflow-review':'move-review')}
 if(p==='entertainment.html')return page('entertainment','entertainment/index.html','09');
 if(p==='entertainment-roadmap.html')return page('entertainment','entertainment/roadmap.html','09');
 if(p==='watchlist.html')return page('entertainment','entertainment/watchlist/index.html','09');
 if(p.startsWith('watchlist/'))return pair('watchlist/','entertainment/watchlist/','entertainment','09');
 if(p.startsWith('entertainment/')){const b=p.slice(14),g=b.endsWith('.cjs')?'collectors':/^movie/.test(b)?'movies':/^tv/.test(b)?'tv':/^chart/.test(b)?'charts':/^calendar/.test(b)?'calendar':'shared';return row('entertainment','entertainment/'+g+'/'+b,'09',g==='collectors'?'workflow-review':'move-review')}
 if(p==='planner.html')return page('life-planner','life-planner/index.html','08');
 if(p.startsWith('planner/'))return pair('planner/','life-planner/calendar/','life-planner','08');
 if(p==='gps.html')return page('gps','gps/index.html','08');
 if(p.startsWith('gps/'))return row('gps',p,'08','retain-owned');
 for(const [old,owner,batch] of [['utility','utility-toolbox','06'],['markets','stock-market','07']]){
  if(p===owner+'.html')return page(owner,owner+'/index.html',batch);
  if(p===owner+'-roadmap.html')return page(owner,owner+'/roadmap.html',batch);
  if(p.startsWith(old+'/'))return pair(old+'/',owner+'/',owner,batch);
 }
 if(p.startsWith('service-monitor/'))return row('service-monitor',p,'02','retain-owned',/\.html$/.test(p)?'portal-page':/\.md$/.test(p)?'documentation':'source');
 if(p.startsWith('deals/'))return row('deals',p,'02','retain-owned',/\.html$/.test(p)?'portal-page':/\.md$/.test(p)?'documentation':'source');
 if(p.startsWith('roadmap/'))return pair('roadmap/','core/roadmap/','core','14');
 if(p.startsWith('core/')){const b=p.slice(5);
  if(/^dev-options/.test(b))return row('home','home/dev-options/'+b,'05');
  if(/^(sync-|audit-|organization-|check\.cjs)/.test(b))return row('tooling','scripts/'+b,'14','cli-wrapper-review');
  if(b==='urls.js')return row('core',p,'14','retain-bootstrap');
  const g=/^(application|navigation)/.test(b)?'navigation':/^(appearance|theme)/.test(b)?'themes':/^settings/.test(b)?'settings':/^performance/.test(b)?'performance':/^site-config/.test(b)?'config':'ui';
  return row('core','core/'+g+'/'+b,'14','bootstrap-review',/^(applications\.js|site-config\.js|themes\.css)$/.test(b)?'generated-output':'source');
 }
 if(p.startsWith('templates/'))return row('games','games/templates/'+p.slice(10),'14','consumer-review','documentation');
 if(p.startsWith('assets/'))return row('shared-assets',p,'14','consumer-review','asset');
 if(p.startsWith('tests/'))return row('tests',p,'14','retain-tests','test');
 if(p.startsWith('docs/'))return row('docs',p,'14','retain-docs','documentation');
 if(p.startsWith('.github/'))return row('automation',p,'04','retain-workflow','workflow');
 if(['README.md','AGENTS.md','.gitattributes'].includes(p))return row('repository',p,'16','retain-metadata','metadata');
 return row('unassigned',p,'02','manual-review','unknown');
}
function manifest(entries){const rows=entries.map(e=>({source:e.path,sha:e.sha,mode:e.mode,size:e.size,...classify(e.path),status:'proposed'})).sort((a,b)=>a.source.localeCompare(b.source));const targets=new Map(),collisions=[],unassigned=[];for(const r of rows){const key=r.target.normalize('NFC').toLowerCase();if(targets.has(key))collisions.push([targets.get(key),r.source,r.target]);else targets.set(key,r.source);if(r.owner==='unassigned')unassigned.push(r.source)}return {rows,collisions,unassigned}}
module.exports={classify,manifest};
