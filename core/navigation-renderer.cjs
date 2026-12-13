'use strict';
const applications=require('./application-registry.cjs');
const {createNavigation}=require('./navigation-registry.cjs');
const {escape,relativeLink,managedTags}=require('./portal-paths.cjs');
const {renderApplications}=require('./application-renderer.cjs');
function createRenderer(registry=applications){
 const {groups,routes,brand}=createNavigation(registry);
 const nav=(spec,group=groups[spec.group],parent=null,file=brand.home)=>{
  if(!group)throw Error('Unknown nav group '+spec.group);
  if(spec.active!==null&&!group.links.some(([href])=>href===spec.active))throw Error('Invalid active link '+spec.active);
  return '<nav class="'+escape(group.className)+'" aria-label="'+escape(group.label)+'"'+(parent?' data-nexus-path-group="'+escape(spec.group)+'" data-nexus-path-parent="'+escape(parent.group)+'"':'')+'>'+group.links.map(([href,label,meta={}])=>'<a href="'+escape(relativeLink(file,href))+'"'+(meta.id?' id="'+escape(meta.id)+'"':'')+(meta.controls?' aria-controls="'+escape(meta.controls)+'"':'')+(href===spec.active?' aria-current="'+escape(spec.current)+'"':'')+'>'+escape(label)+(meta.badge?' <span class="kitchen-count" id="'+escape(meta.badge)+'">0</span>':'')+'</a>').join('')+'</nav>';
 };
 function header(spec,file=brand.home){
  return '<header class="portal-header"><div class="portal-inner"><a class="portal-brand" href="'+escape(relativeLink(file,brand.home))+'"><span class="portal-mark" aria-hidden="true"><img src="'+escape(relativeLink(file,brand.icon))+'" alt="" width="'+brand.width+'" height="'+brand.height+'"></span><span>'+escape(brand.name)+'</span></a>'+nav(spec,undefined,null,file)+'</div></header>';
 }
 const HEADER=/<header class="portal-header"[^>]*>[\s\S]*?<\/header>/g;
 // Match only portal navigation, never application tabs, roadmap phase indexes or content.
 const SUB=/<nav class="(?:portal-subnav|studio-tabs|news-subnav(?: space-subnav)?)"[^>]*>[\s\S]*?<\/nav>/g;
 function renderPage(file,html,source=file){
  if(html.split('</head>').length!==2)throw Error(file+': expected one head slot');
  const specs=routes[file];if(!specs)throw Error('Unregistered portal page '+file);
  let count=0;
  const withHeader=html.replace(HEADER,()=>{count++;return header(specs[0],file)});
  if(count!==1)throw Error(file+': expected one portal header, found '+count);
  let i=1;
  const result=withHeader.replace(SUB,old=>{
   const spec=specs[i++];if(!spec)throw Error(file+': unexpected subnavigation');
   const actual=old.match(/^<nav class="([^"]+)"/)[1];if(actual!==groups[spec.group].className)throw Error(file+': wrong subnavigation order: '+actual);
   const parent=specs.slice(0,i-1).reverse().find(s=>s.active!==null);
   return nav(spec,groups[spec.group],parent,file);
  });
  if(i!==specs.length)throw Error(file+': missing subnavigation slot');
  const find=managedTags(source,result);
  let clean=result;
  for(const asset of ['core/navigation-path.css','core/navigation-path.js']){
   const tag=find(asset);
   if(tag)clean=clean.replace(tag,'');
  }
  const renderAsset=(asset,tag,required=true)=>{
   const existing=find(asset);
   if(!existing){if(required)throw Error(file+': missing shared asset '+asset);return}
   clean=clean.replace(existing,()=>tag(existing.replace(/((?:href|src)=")[^"?]+/, '$1'+escape(relativeLink(file,asset)))));
  };
  for(const asset of ['core/settings.js','core/appearance.js','core/design-tokens.css','core/themes.css'])renderAsset(asset,tag=>tag);
  // Shared portal presentation must resolve from the physical page as well.
  // Preserve existing optionality, attribute order and versions.
  for(const asset of ['portal-header.css',brand.icon])renderAsset(asset,tag=>tag,false);
  const identity=registry.apps.find(entry=>entry.href===file).historyPath;
  renderAsset('core/performance.js',tag=>tag.replace(/\?v=[^"]+|(?=" defer)/,'?v=2').replace(/ data-nexus-page="[^"]*"/,'').replace(' defer',' data-nexus-page="'+escape(identity)+'" defer')+(specs.length>1?'<script src="'+relativeLink(file,'core/navigation-path.js')+'?v=2" defer></script>':''));
  if(specs.length>1)clean=clean.replace('</head>','<link rel="stylesheet" href="'+relativeLink(file,'core/navigation-path.css')+'?v=2"></head>');
  return renderApplications(file,clean,registry,source);
 }
 return {renderPage,header,nav};
}
module.exports={...createRenderer(),createRenderer};
