'use strict';
const path=require('node:path').posix;
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function filePath(value){
 if(typeof value!=='string'||!value||/[\\%?#:\u0000-\u001f\u007f]/.test(value)||value.split('/').some(part=>!part||part==='.'||part==='..'||part.trim()!==part)){
  throw Error('Invalid portal file path: '+value);
 }
 return value;
}
function relativeLink(source,target){
 const [,file,suffix]=/^([^?#]+)([?#].*)?$/.exec(target)||[];
 filePath(file);
 const relative=path.relative(path.dirname(filePath(source)),file);
 return relative.split('/').map(encodeURIComponent).join('/')+(suffix||'');
}
function managedTags(file,html){
 const base=new URL('/portal/'+file.split('/').map(encodeURIComponent).join('/'),'https://nexus.invalid');
 function find(asset){
  const expected=new URL('/portal/'+asset,base);
  const tags=[...html.matchAll(/<script\b[^>]*><\/script>|<link\b[^>]*>/g)].map(match=>match[0]).filter(tag=>{
   const href=tag.match(/\s(?:src|href)="([^"]+)"/)?.[1];
   if(!href)return false;
   try{const url=new URL(href,base);return url.origin===expected.origin&&url.pathname===expected.pathname}catch{return false}
  });
  if(tags.length>1)throw Error(file+': duplicate managed asset '+asset);
  return tags[0];
 }
 return find;
}
module.exports={escape,filePath,relativeLink,managedTags};
