'use strict';
// Pure article/category model, shared by future TechDesk modules.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./category-resources.js'):root.TechDeskResources);if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskCodex=api})(globalThis,function(R){
 const fields=Object.freeze(['symptoms','causes','steps','alternatives','observations','commands']);
 const statuses=Object.freeze(['untested','tested','review']),kinds=Object.freeze(['fix','known-issue','reference']);
 // Stable starter taxonomy; user categories remain editable.
 const printerDefaults=[...R.manufacturers.map(b=>[b.id,b.name,'printers']),["printer-general","General printer issues","printers"],["printer-setup","Printer setup & drivers","printer-general"],["printer-offline","Printing & offline issues","printer-general"],["scanners","Scanners","printer-general"],["printer-queue","Print queue & spooler","printer-general"],["printer-network","Wi-Fi & network printing","printer-general"],["printer-jams","Paper jams & feeding","printer-general"],["printer-quality","Print quality","printer-general"],["printer-ink","Ink & toner","printer-general"]];
 const printerBrandIds=new Set(R.manufacturers.map(b=>b.id));
 const defaults=[
 ['hardware','Hardware',null],['software','Software',null],['networking','Internet & networking',null],['mobile','Mobile devices',null],['security','Security',null],
 ['printers','Printers & scanners','hardware'],...printerDefaults,['audio','Audio & speakers','hardware'],['displays','Displays & monitors','hardware'],['storage-devices','Storage devices','hardware'],['peripherals','Keyboards & mice','hardware'],
 ['email','Email','software'],['outlook','Outlook','email'],['thunderbird','Thunderbird','email'],['windows-live-mail','Windows Live Mail','email'],['gmail','Gmail','email'],['email-accounts','Email setup & accounts','email'],['email-send-receive','Sending & receiving','email'],
 ['microsoft-office','Microsoft Office','software'],['word','Microsoft Word','microsoft-office'],['excel','Microsoft Excel','microsoft-office'],['powerpoint','Microsoft PowerPoint','microsoft-office'],['office-install','Office installation & activation','microsoft-office'],
 ['windows','Windows','software'],['windows-accounts','Windows accounts','windows'],['windows-updates','Windows updates','windows'],['windows-recovery','Recovery & reset','windows'],['macos','macOS','software'],['browsers','Web browsers','software'],['edge','Microsoft Edge','browsers'],['chrome','Google Chrome','browsers'],['firefox','Mozilla Firefox','browsers'],['cloud','Cloud storage & sync','software'],
 ['internet-offline','Internet not working','networking'],['websites','Websites not loading','networking'],['wifi','Wi-Fi','networking'],['routers','Routers & modems','networking'],['dns','DNS & connectivity','networking'],['vpn','VPN','networking'],['android','Android','mobile'],['iphone','iPhone','mobile'],['malware','Malware & unwanted software','security'],['account-security','Account security','security']
 ];
 function fail(m){throw Error(m)}
 function str(v,n,label,required=false){if(typeof v!=='string')fail('Invalid '+label);v=v.trim();if(v.length>n||required&&!v)fail(label+' must be '+(required?'1–':'at most ')+n+' characters');return v}
 function id(v){v=str(v,80,'ID',true);if(!/^[a-z0-9][a-z0-9-]*$/.test(v))fail('Invalid ID');return v}
 function date(v){if(typeof v!=='string'||!Number.isFinite(Date.parse(v)))fail('Invalid date');return new Date(v).toISOString()}
 function arr(v,n,label){if(!Array.isArray(v)||v.length>n)fail('Invalid '+label);return v}
 function uniq(v,label){if(new Set(v).size!==v.length)fail('Duplicate '+label);return v}
 function safeLink(v){v=str(v,2048,'Link',true);if(!/^https?:\/\/[^/\s?#@]+(?:[/?#]|$)/i.test(v)||/[\s\\]/.test(v))fail('Use an absolute HTTP(S) link without credentials');if(typeof URL==='function'){const u=new URL(v);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)fail('Invalid link')}return v}
 function screenshot(v){if(v==null||v==='')return null;if(typeof v!=='string'||v.length>280000||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))fail('Invalid screenshot: use sanitized PNG/JPEG/WebP under 200 KiB');return v}
 function category(v){return {id:id(v.id),name:str(v.name,80,'Category',true),parentId:v.parentId==null||v.parentId===''?null:id(v.parentId)}}
 function migrate(v){
  if(!v||v.version!==1)return v;
  const categories=arr(v.categories,100,'categories').map(c=>category({...c,parentId:null}));
  if(!categories.length)fail('Missing categories');
  uniq(categories.map(c=>c.id),'category IDs');uniq(categories.map(c=>c.name.toLowerCase()),'category names');
  const legacy=new Map(categories.map(c=>[c.id,c]));
  if(arr(v.articles,2000,'articles').some(a=>!a||!legacy.has(a.categoryId)))fail('Unknown legacy category');
  const originalNames={software:'Software & cloud',networking:'Networking'};
  for(const [key,name,parentId] of defaults){
   const found=legacy.get(key);
   if(found){if(originalNames[key]===found.name&&!categories.some(c=>c.id!==key&&c.name.toLowerCase()===name.toLowerCase()))found.name=name;continue}
   if(!categories.some(c=>c.name.toLowerCase()===name.toLowerCase()))categories.push({id:key,name,parentId:null});
  }
  const ids=new Set(categories.map(c=>c.id));
  for(const [key,,parentId] of defaults){const found=categories.find(c=>c.id===key);if(found&&parentId&&ids.has(parentId)&&!categories.some(c=>c.id!==key&&c.parentId===parentId&&c.name.toLowerCase()===found.name.toLowerCase()))found.parentId=parentId}
  return {...v,version:2,categories};
 }
 function article(v){
  const a={id:id(v.id),title:str(v.title,160,'Title',true),categoryId:id(v.categoryId),status:v.status,kind:v.kind,archived:v.archived,createdAt:date(v.createdAt),updatedAt:date(v.updatedAt)};
  if(!statuses.includes(a.status)||!kinds.includes(a.kind)||typeof a.archived!=='boolean')fail('Invalid status or article type');
  for(const f of fields)a[f]=str(v[f]??'',12000,f);
  a.tags=uniq(arr(v.tags,30,'tags').map(t=>str(t,50,'Tag',true)),'tags');
  a.links=uniq(arr(v.links,30,'links').map(safeLink),'links');
  a.relatedIds=uniq(arr(v.relatedIds,30,'related articles').map(id),'related IDs');
  if(a.relatedIds.includes(a.id))fail('An article cannot link to itself');
  a.screenshot=screenshot(v.screenshot);return a;
 }
 function validate(v){
  v=migrate(v);
  if(!v||v.version!==2)fail('Unsupported TechDesk data version');
  const categories=arr(v.categories,200,'categories').map(category),articles=arr(v.articles,2000,'articles').map(article);
  uniq(categories.map(c=>c.id),'category IDs');uniq(categories.map(c=>JSON.stringify([c.parentId,c.name.toLowerCase()])),'category names within parent');uniq(articles.map(a=>a.id),'article IDs');
  const byId=new Map(categories.map(c=>[c.id,c]));
  for(const c of categories){const seen=new Set([c.id]);let p=c.parentId;while(p){if(seen.has(p)||!byId.has(p))fail('Invalid category parent or cycle');seen.add(p);p=byId.get(p).parentId}}
  const ids=new Set(articles.map(a=>a.id)),cats=new Set(categories.map(c=>c.id));
  if(!categories.length||articles.some(a=>!cats.has(a.categoryId)||a.relatedIds.some(r=>!ids.has(r))))fail('Unknown category or related article');
  // Add the built-in recovery topic to existing v2 libraries without replacing user categories.
  if(categories.length<200&&cats.has('windows')&&!cats.has('windows-recovery')&&!categories.some(c=>c.parentId==='windows'&&c.name.toLowerCase()==='recovery & reset'))categories.push({id:'windows-recovery',name:'Recovery & reset',parentId:'windows'});
  // Add missing built-ins without replacing user IDs or exceeding the category cap.
  // Only move untouched original topics when the General group is first introduced.
  const introduceGeneral=cats.has('printers')&&!cats.has('printer-general')&&!categories.some(c=>c.parentId==='printers'&&c.name.toLowerCase()==='general printer issues')&&categories.length<200;
  for(const [key,name,parentId] of printerDefaults){
   if(categories.length>=200)break;
   if(cats.has(key)||!cats.has(parentId)||categories.some(c=>c.parentId===parentId&&c.name.toLowerCase()===name.toLowerCase()))continue;
   categories.push({id:key,name,parentId});cats.add(key);
  }
  if(introduceGeneral&&cats.has('printer-general'))for(const [key,name,parentId] of printerDefaults){
   if(parentId!=='printer-general')continue;
   const found=categories.find(c=>c.id===key);
   if(found?.parentId==='printers'&&found.name===name&&!categories.some(c=>c.parentId===parentId&&c.name.toLowerCase()===name.toLowerCase()))found.parentId=parentId;
  }
  return {version:2,categories,articles};
 }
 function initial(){return validate({version:2,categories:defaults.map(([id,name,parentId])=>({id,name,parentId})),articles:[{id:'example-printer-offline',title:'Printer offline after router replacement',categoryId:'printers',status:'untested',kind:'fix',archived:false,createdAt:'2026-12-15T00:00:00.000Z',updatedAt:'2026-12-15T00:00:00.000Z',symptoms:'Printer appears offline after a router change.',causes:'The printer may have a new IP address or be disconnected from the new network.',steps:'1. Verify power and the correct network.\n2. Check the current printer IP address.\n3. Compare it with the configured printer port and update if appropriate.\n4. Print a test page.',alternatives:'Consult the manufacturer’s setup instructions for the exact model.',observations:'Editable example, not personally tested.',commands:'',tags:['printer','network','offline'],links:[],relatedIds:[],screenshot:null}]})}
 function upsert(v,input,key,now){const old=v.articles.find(a=>a.id===key),a=article({...input,id:key,createdAt:old?.createdAt??now,updatedAt:now,archived:old?.archived??false});return validate({...v,articles:old?v.articles.map(x=>x.id===key?a:x):[a,...v.articles]})}
 function archive(v,key,archived,now){if(!v.articles.some(a=>a.id===key))fail('Article not found');return validate({...v,articles:v.articles.map(a=>a.id===key?{...a,archived,updatedAt:now}:a)})}
 function saveCategory(v,key,name,parentId){const old=v.categories.find(x=>x.id===key),c=category({id:key,name,parentId:parentId===undefined?old?.parentId??null:parentId});return validate({...v,categories:old?v.categories.map(x=>x.id===key?c:x):[...v.categories,c]})}
 function categoryPath(v,key){const byId=new Map(v.categories.map(c=>[c.id,c])),path=[];for(let c=byId.get(key);c;c=byId.get(c.parentId))path.unshift(c);return path}
 // An explicit existing category is inherited; All requires the user to choose.
 function newArticleCategory(v,activeId=''){return v.categories.some(c=>c.id===activeId)?activeId:''}
 function descendants(v,key){const ids=new Set([key]);let changed=true;while(changed){changed=false;for(const c of v.categories)if(c.parentId&&ids.has(c.parentId)&&!ids.has(c.id)){ids.add(c.id);changed=true}}return ids}
 function children(v,parentId=null){
  const rows=sortedCategories(v).filter(c=>c.parentId===parentId);
  if(parentId!=='printers')return rows;
  const order=c=>printerBrandIds.has(c.id)?0:c.id==='printer-general'?2:1;
  return rows.sort((a,b)=>order(a)-order(b));
 }
 function categoryTree(v,parentId=null,depth=0){return children(v,parentId).flatMap(c=>[{...c,depth},...categoryTree(v,c.id,depth+1)])}
 function filter(v,{categoryId='',query='',status='',kind='',archived=false}={}){const q=query.trim().toLowerCase(),ids=categoryId?descendants(v,categoryId):null;return v.articles.filter(a=>a.archived===archived&&(!ids||ids.has(a.categoryId))&&(!status||a.status===status)&&(!kind||a.kind===kind)&&(!q||[a.title,...categoryPath(v,a.categoryId).map(c=>c.name),...a.tags,...fields.map(f=>a[f])].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)||a.title.localeCompare(b.title))}
 function sortedCategories(v){return [...v.categories].sort((a,b)=>a.name.localeCompare(b.name,"en",{sensitivity:"base"})||a.id.localeCompare(b.id))}
 return Object.freeze({VERSION:2,fields,statuses,kinds,validate,initial,upsert,archive,saveCategory,filter,sortedCategories,categoryPath,newArticleCategory,descendants,children,categoryTree,safeLink,screenshot});
});
