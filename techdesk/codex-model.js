'use strict';
// Pure article/category model, shared by future TechDesk modules.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskCodex=api})(globalThis,function(){
 const fields=Object.freeze(['symptoms','causes','steps','alternatives','observations','commands']);
 const statuses=Object.freeze(['untested','tested','review']),kinds=Object.freeze(['fix','known-issue','reference']);
 const defaults=[['windows','Windows'],['printers','Printers & scanners'],['android','Android'],['iphone','iPhone'],['macos','macOS'],['networking','Networking'],['email','Email'],['security','Security'],['hardware','Hardware'],['software','Software & cloud']];
 function fail(m){throw Error(m)}
 function str(v,n,label,required=false){if(typeof v!=='string')fail('Invalid '+label);v=v.trim();if(v.length>n||required&&!v)fail(label+' must be '+(required?'1–':'at most ')+n+' characters');return v}
 function id(v){v=str(v,80,'ID',true);if(!/^[a-z0-9][a-z0-9-]*$/.test(v))fail('Invalid ID');return v}
 function date(v){if(typeof v!=='string'||!Number.isFinite(Date.parse(v)))fail('Invalid date');return new Date(v).toISOString()}
 function arr(v,n,label){if(!Array.isArray(v)||v.length>n)fail('Invalid '+label);return v}
 function uniq(v,label){if(new Set(v).size!==v.length)fail('Duplicate '+label);return v}
 function safeLink(v){v=str(v,2048,'Link',true);if(!/^https?:\/\/[^/\s?#@]+(?:[/?#]|$)/i.test(v)||/[\s\\]/.test(v))fail('Use an absolute HTTP(S) link without credentials');if(typeof URL==='function'){const u=new URL(v);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)fail('Invalid link')}return v}
 function screenshot(v){if(v==null||v==='')return null;if(typeof v!=='string'||v.length>280000||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))fail('Invalid screenshot: use sanitized PNG/JPEG/WebP under 200 KiB');return v}
 function category(v){return {id:id(v.id),name:str(v.name,80,'Category',true)}}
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
  if(!v||v.version!==1)fail('Unsupported TechDesk data version');
  const categories=arr(v.categories,100,'categories').map(category),articles=arr(v.articles,2000,'articles').map(article);
  uniq(categories.map(c=>c.id),'category IDs');uniq(categories.map(c=>c.name.toLowerCase()),'category names');uniq(articles.map(a=>a.id),'article IDs');
  const ids=new Set(articles.map(a=>a.id)),cats=new Set(categories.map(c=>c.id));
  if(!categories.length||articles.some(a=>!cats.has(a.categoryId)||a.relatedIds.some(r=>!ids.has(r))))fail('Unknown category or related article');
  return {version:1,categories,articles};
 }
 function initial(){return validate({version:1,categories:defaults.map(([id,name])=>({id,name})),articles:[{id:'example-printer-offline',title:'Printer offline after router replacement',categoryId:'printers',status:'untested',kind:'fix',archived:false,createdAt:'2026-12-15T00:00:00.000Z',updatedAt:'2026-12-15T00:00:00.000Z',symptoms:'Printer appears offline after a router change.',causes:'The printer may have a new IP address or be disconnected from the new network.',steps:'1. Verify power and the correct network.\n2. Check the current printer IP address.\n3. Compare it with the configured printer port and update if appropriate.\n4. Print a test page.',alternatives:'Consult the manufacturer’s setup instructions for the exact model.',observations:'Editable example, not personally tested.',commands:'',tags:['printer','network','offline'],links:[],relatedIds:[],screenshot:null}]})}
 function upsert(v,input,key,now){const old=v.articles.find(a=>a.id===key),a=article({...input,id:key,createdAt:old?.createdAt??now,updatedAt:now,archived:old?.archived??false});return validate({...v,articles:old?v.articles.map(x=>x.id===key?a:x):[a,...v.articles]})}
 function archive(v,key,archived,now){if(!v.articles.some(a=>a.id===key))fail('Article not found');return validate({...v,articles:v.articles.map(a=>a.id===key?{...a,archived,updatedAt:now}:a)})}
 function saveCategory(v,key,name){const c=category({id:key,name}),exists=v.categories.some(x=>x.id===key);return validate({...v,categories:exists?v.categories.map(x=>x.id===key?c:x):[...v.categories,c]})}
 function filter(v,{categoryId='',query='',status='',kind='',archived=false}={}){const q=query.trim().toLowerCase();return v.articles.filter(a=>a.archived===archived&&(!categoryId||a.categoryId===categoryId)&&(!status||a.status===status)&&(!kind||a.kind===kind)&&(!q||[a.title,...a.tags,...fields.map(f=>a[f])].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)||a.title.localeCompare(b.title))}
 function sortedCategories(v){return [...v.categories].sort((a,b)=>a.name.localeCompare(b.name,"en",{sensitivity:"base"})||a.id.localeCompare(b.id))}
 return Object.freeze({VERSION:1,fields,statuses,kinds,validate,initial,upsert,archive,saveCategory,filter,sortedCategories,safeLink,screenshot});
});
