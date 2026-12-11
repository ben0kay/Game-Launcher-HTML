'use strict';
const {groups,routes,brand}=require('./navigation-registry.cjs');
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nav=(spec,group=groups[spec.group])=>{
 if(!group)throw Error('Unknown nav group '+spec.group);
 if(spec.active!==null&&!group.links.some(([href])=>href===spec.active))throw Error('Invalid active link '+spec.active);
 return '<nav class="'+escape(group.className)+'" aria-label="'+escape(group.label)+'">'+group.links.map(([href,label])=>'<a href="'+escape(href)+'"'+(href===spec.active?' aria-current="'+escape(spec.current)+'"':'')+'>'+escape(label)+'</a>').join('')+'</nav>';
};
function header(spec){
 return '<header class="portal-header"><div class="portal-inner"><a class="portal-brand" href="'+escape(brand.home)+'"><span class="portal-mark" aria-hidden="true"><img src="'+escape(brand.icon)+'" alt="" width="'+brand.width+'" height="'+brand.height+'"></span><span>'+escape(brand.name)+'</span></a>'+nav(spec)+'</div></header>';
}
const HEADER=/<header class="portal-header"[^>]*>[\s\S]*?<\/header>/g;
// Match only portal navigation, never application tabs, roadmap phase indexes or content.
const SUB=/<nav class="(?:portal-subnav|studio-tabs|news-subnav(?: space-subnav)?)"[^>]*>[\s\S]*?<\/nav>/g;
function renderPage(file,html){
 const specs=routes[file];if(!specs)throw Error('Unregistered portal page '+file);
 let count=0;
 const withHeader=html.replace(HEADER,()=>{count++;return header(specs[0])});
 if(count!==1)throw Error(file+': expected one portal header, found '+count);
 let i=1;
 const result=withHeader.replace(SUB,old=>{
  const spec=specs[i++];if(!spec)throw Error(file+': unexpected subnavigation');
  const actual=old.match(/^<nav class="([^"]+)"/)[1];if(actual!==groups[spec.group].className)throw Error(file+': wrong subnavigation order: '+actual);
  return nav(spec);
 });
 if(i!==specs.length)throw Error(file+': missing subnavigation slot');
 return result;
}
module.exports={renderPage,header,nav};
