'use strict';
const {groups,routes,brand}=require('./navigation-registry.cjs');
const {renderApplications}=require('./application-renderer.cjs');
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nav=(spec,group=groups[spec.group],parent=null)=>{
 if(!group)throw Error('Unknown nav group '+spec.group);
 if(spec.active!==null&&!group.links.some(([href])=>href===spec.active))throw Error('Invalid active link '+spec.active);
 return '<nav class="'+escape(group.className)+'" aria-label="'+escape(group.label)+'"'+(parent?' data-nexus-path-group="'+escape(spec.group)+'" data-nexus-path-parent="'+escape(parent.group)+'"':'')+'>'+group.links.map(([href,label,meta={}])=>'<a href="'+escape(href)+'"'+(meta.id?' id="'+escape(meta.id)+'"':'')+(meta.controls?' aria-controls="'+escape(meta.controls)+'"':'')+(href===spec.active?' aria-current="'+escape(spec.current)+'"':'')+'>'+escape(label)+(meta.badge?' <span class="kitchen-count" id="'+escape(meta.badge)+'">0</span>':'')+'</a>').join('')+'</nav>';
};
function header(spec){
 return '<header class="portal-header"><div class="portal-inner"><a class="portal-brand" href="'+escape(brand.home)+'"><span class="portal-mark" aria-hidden="true"><img src="'+escape(brand.icon)+'" alt="" width="'+brand.width+'" height="'+brand.height+'"></span><span>'+escape(brand.name)+'</span></a>'+nav(spec)+'</div></header>';
}
const HEADER=/<header class="portal-header"[^>]*>[\s\S]*?<\/header>/g;
// Match only portal navigation, never application tabs, roadmap phase indexes or content.
const SUB=/<nav class="(?:portal-subnav|studio-tabs|news-subnav(?: space-subnav)?)"[^>]*>[\s\S]*?<\/nav>/g;
// Managed head assets are present only on routes with hierarchical navigation.
const PATH_CSS='<link rel="stylesheet" href="core/navigation-path.css?v=2">';
const PATH_JS='<script src="core/navigation-path.js?v=2" defer></script>';
const PATH_TAGS=/<link rel="stylesheet" href="core\/navigation-path\.css\?v=[^"]+">|<script src="core\/navigation-path\.js\?v=[^"]+" defer><\/script>/g;
function renderPage(file,html){
 const specs=routes[file];if(!specs)throw Error('Unregistered portal page '+file);
 let count=0;
 const withHeader=html.replace(HEADER,()=>{count++;return header(specs[0])});
 if(count!==1)throw Error(file+': expected one portal header, found '+count);
 let i=1;
 const result=withHeader.replace(SUB,old=>{
  const spec=specs[i++];if(!spec)throw Error(file+': unexpected subnavigation');
  const actual=old.match(/^<nav class="([^"]+)"/)[1];if(actual!==groups[spec.group].className)throw Error(file+': wrong subnavigation order: '+actual);
  const parent=specs.slice(0,i-1).reverse().find(s=>s.active!==null);
  return nav(spec,groups[spec.group],parent);
 });
 if(i!==specs.length)throw Error(file+': missing subnavigation slot');
 const clean=result.replace(PATH_TAGS,'');
 if(specs.length<=1)return renderApplications(file,clean);
 const boot='<script src="core/performance.js?v=1" defer></script>';
 if(!clean.includes(boot))throw Error(file+': missing shared bootstrap');
 return renderApplications(file,clean.replace(boot,boot+PATH_JS).replace('</head>',PATH_CSS+'</head>'));
}
module.exports={renderPage,header,nav};
