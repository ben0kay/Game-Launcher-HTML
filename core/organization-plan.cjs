'use strict';
// ORG-02: ownership contract. No file mutation or redirect generation.
const {classify}=require('./organization-map.cjs');
const owners=Object.freeze({
 home:['home/'],games:['games/'], 'creation-studio':['games/creation-studio/'],
 recipes:['recipes/'],news:['news/'],entertainment:['entertainment/'],
 'life-planner':['life-planner/'],gps:['gps/'],'utility-toolbox':['utility-toolbox/'],
 'stock-market':['stock-market/'],core:['core/','assets/branding/'],
 'shared-public-data':[], 'shared-assets':['assets/'],tooling:['scripts/'],
 tests:['tests/'],docs:['docs/'],automation:['.github/'],repository:[],
 'standalone-games':['games/']
});
const stable=Object.freeze({
 'index.html':'Permanent homepage entry.',
 'recipes.html':'Existing kitchen PWA start URL and scope.',
 'kitchen-sw.js':'Existing kitchen service worker URL.',
 'kitchen.webmanifest':'Existing kitchen manifest identity and URL.',
 'core/urls.js':'Runtime URL base anchored to this exact script path.',
 'nexus-data.js':'Shared public-data interface used by home, planner and watchlist; no split in this migration.',
 'assets/covers/deadgrid.webp':'Referenced by retained games/deadgrid-offline.html; keep original asset URL.'
});
const generated=Object.freeze({
 'arcade/catalog.js':{generator:'arcade/sync-catalog.cjs',inputs:['arcade/catalog/']},
 'core/applications.js':{generator:'core/sync-navigation.cjs',inputs:['core/application-registry.cjs','core/application-renderer.cjs']},
 'core/site-config.js':{generator:'core/sync-config.cjs',inputs:['core/site-config.json','core/urls.js']},
 'core/themes.css':{generator:'core/sync-themes.cjs',inputs:['core/theme-palette.json','core/theme-palette-renderer.cjs']}
});
function planEntry(e){
 const p=e.path??e.source,c=classify(p);
 // Audit reports are retained documents, never treated as runtime content.
 const override=p==='assets/covers/deadgrid.webp'?{target:p,policy:'retain-public-asset'}:{};
 const r={...c,...override};
 const retained=p===r.target;
 const compatibility=retained?'keep':r.policy==='legacy-entry-required'?'legacy-entry':r.policy==='bootstrap-review'?'bootstrap-or-wrapper':r.policy==='cli-wrapper-review'?'cli-wrapper':r.policy==='pwa-asset-review'?'preserve-offline-url':'review-consumers';
 return {id:'file:'+p,source:p,sha:e.sha,mode:e.mode,size:e.size,...r,compatibility,status:retained?'retain':'proposed',...(stable[p]?{reason:stable[p]}:{}),...(generated[p]?{generatedBy:generated[p]}:{})};
}
const fold=p=>p.normalize('NFC').toLowerCase();
function safe(p){return typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!p.includes('\\')&&!/[\u0000-\u001f<>:"|?*]/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..'&&!/[ .]$/.test(s)&&!/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s))}
function validate(plan){
 const errors=[],rows=plan.files||[],bySource=new Map(),targetKeys=new Map(),sourceKeys=new Map(),ids=new Set();
 if(plan.version!==2||!/^[0-9a-f]{40}$/.test(plan.revision||'')||plan.approval!=='pending-owner-review'||plan.movesAuthorized!==false)errors.push('Invalid or unsafe planning metadata');
 if(rows.length!==plan.counts?.tracked)errors.push('Tracked count mismatch');
 for(const r of rows){
  if(!safe(r.source)||!safe(r.target)){errors.push('Unsafe path: '+r.source);continue}
  if(ids.has(r.id)||r.id!=='file:'+r.source)errors.push('Duplicate or invalid file identity: '+r.source);ids.add(r.id);
  const sk=fold(r.source),tk=fold(r.target);
  if(sourceKeys.has(sk))errors.push('Source case collision: '+r.source);sourceKeys.set(sk,r.source);
  if(targetKeys.has(tk))errors.push('Target collision: '+r.target);targetKeys.set(tk,r.source);
  bySource.set(r.source,r);
  if(!Object.hasOwn(owners,r.owner)||!(/^[0-9a-f]{40}$/.test(r.sha||''))||!['100644','100755'].includes(r.mode)||!Number.isInteger(r.size)||r.size<0)errors.push('Invalid inventory identity/owner: '+r.source);
  if(!/^(04|05|06|07|08|09|10|11|12|13|14|16)$/.test(r.batch))errors.push('Invalid batch: '+r.source);
  if(!['retain','proposed'].includes(r.status)||((r.status==='retain')!==(r.source===r.target)))errors.push('Invalid disposition: '+r.source);
  if(r.source!==r.target&&!(owners[r.owner]||[]).some(prefix=>r.target.startsWith(prefix)))errors.push('Target outside owner: '+r.source);
  if((stable[r.source]||r.owner==='standalone-games')&&r.source!==r.target)errors.push('Protected path moved: '+r.source);
  if(r.kind==='portal-page'&&r.source!==r.target&&r.compatibility!=='legacy-entry')errors.push('Legacy route missing: '+r.source);
  if(r.kind==='generated-output'&&!r.generatedBy)errors.push('Generated relationship missing: '+r.source);
 }
 for(const r of rows){
  if(!safe(r.target))continue;
  const parts=fold(r.target).split('/');for(let i=1;i<parts.length;i++)if(targetKeys.has(parts.slice(0,i).join('/')))errors.push('File/directory target conflict: '+r.target);
  const occupant=sourceKeys.get(fold(r.target));
  if(occupant&&occupant!==r.source)errors.push('Target currently occupied: '+r.target+' by '+occupant);
  if(r.source!==r.target&&fold(r.source)===fold(r.target))errors.push('Case-only rename requires explicit follow-up: '+r.source);
  if(r.generatedBy){const g=r.generatedBy;if(!bySource.has(g.generator)||!g.inputs.every(p=>p.endsWith('/')?rows.some(x=>x.source.startsWith(p)):bySource.has(p)))errors.push('Missing generator/input: '+r.source)}
 }
 // Detect actual move graph cycles, including paths occupied by a moving file.
 const visiting=new Set(),visited=new Set();
 function visit(p){if(visiting.has(p)){errors.push('Move cycle: '+p);return}if(visited.has(p))return;visiting.add(p);const r=bySource.get(p);if(r&&r.target!==p&&bySource.has(r.target))visit(r.target);visiting.delete(p);visited.add(p)}
 for(const p of bySource.keys())visit(p);
 const routeIds=new Set(),oldUrls=new Set(),newUrls=new Set();
 for(const a of plan.routes||[]){
  const [p,fragment]=a.legacy.split('#'),r=bySource.get(p),expected=r?.target+(fragment?'#'+fragment:'');
  if(routeIds.has(a.id)||oldUrls.has(a.legacy)||newUrls.has(a.canonical)||!r||r.kind!=='portal-page'||a.canonical!==expected)errors.push('Invalid or duplicate route: '+a.id);
  routeIds.add(a.id);oldUrls.add(a.legacy);newUrls.add(a.canonical);
 }
 for(const a of plan.routes||[]){if(a.parent&&!routeIds.has(a.parent))errors.push('Unknown route parent: '+a.id)}
 if(routeIds.size!==plan.counts?.routes)errors.push('Route count mismatch');
 return errors;
}
function build(entries,apps,revision,tree){
 const files=entries.map(planEntry).sort((a,b)=>a.source<b.source?-1:a.source>b.source?1:0),bySource=new Map(files.map(r=>[r.source,r]));
 const routes=apps.map(a=>{const [p,hash]=a.href.split('#'),r=bySource.get(p);if(!r)throw Error('Missing route file '+p);return {id:a.id,parent:a.parent,legacy:a.href,canonical:r.target+(hash?'#'+hash:''),compatibility:r.compatibility}});
 return {version:2,revision,tree,approval:'pending-owner-review',movesAuthorized:false,counts:{tracked:files.length,routes:routes.length,retain:files.filter(r=>r.status==='retain').length,proposed:files.filter(r=>r.status==='proposed').length},routes,files};
}
module.exports={owners,stable,generated,planEntry,validate,build,safe};
