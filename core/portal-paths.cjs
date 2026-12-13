'use strict';
const path=require('node:path').posix;
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function filePath(value){
 if(typeof value!=='string'||!value||value!==value.normalize('NFC')||/[\\%?#:<>\"|*\u0000-\u001f\u007f]/.test(value)||value.split('/').some(part=>!part||part==='.'||part==='..'||part.trim()!==part||part.endsWith('.')||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))){
  throw Error('Invalid portal file path: '+value);
 }
 return value;
}
function relativeLink(source,target){
 if(typeof target!=='string'||/[\u0000-\u001f\u007f]/.test(target))throw Error('Invalid portal file path: '+target);
 const [,file,suffix]=/^([^?#]+)([?#].*)?$/.exec(target)||[];
 filePath(file);
 const relative=path.relative(path.dirname(filePath(source)),file);
 return relative.split('/').map(encodeURIComponent).join('/')+(suffix||'');
}
function managedTags(file,html){
 const base=new URL('/portal/'+file.split('/').map(encodeURIComponent).join('/'),'https://nexus.invalid');
 function find(asset){
  const expected=new URL('/portal/'+asset,base);
  const tags=[...html.matchAll(/<script\b[^>]*>\s*<\/script\s*>|<link\b[^>]*>/gi)].map(match=>match[0]).filter(tag=>{
   const href=tag.match(/\s(?:src|href)\s*=\s*(["'])(.*?)\1/i)?.[2];
   if(!href)return false;
   try{const url=new URL(href,base);return url.origin===expected.origin&&url.pathname===expected.pathname}catch{return false}
  });
  if(tags.length>1)throw Error(file+': duplicate managed asset '+asset);
  // Recognize alternate quoting for duplicate detection; generated slots
  // require canonical markup rather than silently leaving unsupported tags.
  if(tags.length&&!/\s(?:src|href)="[^"]+"/.test(tags[0]))throw Error(file+': noncanonical managed asset '+asset);
  return tags[0];
 }
 return find;
}
module.exports={escape,filePath,relativeLink,managedTags};
