'use strict';
// MIG-02: shared URL policy. Runtime base is captured from the resolver script,
// not guessed from the current page path or canonical repository name.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.NexusURLs=api.create(root.NexusSiteConfig,root.document?.currentScript?.src);
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function fail(label){throw new TypeError('Invalid Nexus '+label)}
 function ownKeys(v,keys){return v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))}
 function owner(v){if(typeof v!=='string'||!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(v)||v.includes('--'))fail('owner');return v}
 function repository(v){if(typeof v!=='string'||!/^[a-z0-9_.-]{1,100}$/i.test(v)||v==='.'||v==='..'||v.toLowerCase().endsWith('.git'))fail('repository');return v}
 // Single-component refs only, to avoid ambiguous raw GitHub branch paths.
 function branch(v){if(typeof v!=='string'||!/^[a-z0-9_-][a-z0-9_.-]{0,199}$/i.test(v)||v.startsWith('-')||v.includes('..')||v.endsWith('.')||v.endsWith('.lock'))fail('branch');return v}
 function validateConfig(v){
  if(!ownKeys(v,['siteName','owner','repository','defaultBranch','dataBranches']))fail('configuration fields');
  if(typeof v.siteName!=='string'||!v.siteName.trim()||v.siteName.length>100||/[\u0000-\u001f\u007f]/.test(v.siteName))fail('site name');
  if(!ownKeys(v.dataBranches,['news','entertainment']))fail('data branches');
  const dataBranches=Object.freeze({news:branch(v.dataBranches.news),entertainment:branch(v.dataBranches.entertainment)});
  const defaultBranch=branch(v.defaultBranch);
  if(new Set([defaultBranch,...Object.values(dataBranches)]).size!==3)fail('duplicate branches');
  return Object.freeze({siteName:v.siteName,owner:owner(v.owner),repository:repository(v.repository),defaultBranch,dataBranches});
 }
 function pathOf(value='',required=false){
  if(typeof value!=='string'||/[\u0000-\u001f\u007f\\]/.test(value)||/^[a-z][a-z0-9+.-]*:/i.test(value)||value.startsWith('/'))fail('relative path');
  if(!value){if(required)fail('empty path');return ''}
  const parts=value.split('/'),trailing=parts.at(-1)==='';
  if(trailing)parts.pop();
  if(!parts.length||parts.some(p=>!p||p==='.'||p==='..')||(required&&trailing))fail('path segment');
  return parts.map(p=>encodeURIComponent(p)).join('/')+(trailing?'/':'');
 }
 function scriptBase(source){
  if(typeof source!=='string'||!source)fail('resolver script URL');
  let url;try{url=new URL(source)}catch{fail('resolver script URL')}
  if(!['https:','http:','file:'].includes(url.protocol)||url.username||url.password||!url.pathname.endsWith('/core/urls.js'))fail('resolver script URL');
  return new URL('../',url).href;
 }
 function create(input,scriptURL){
  const config=validateConfig(input),project='https://github.com/'+config.owner+'/'+config.repository;
  const rawBase='https://raw.githubusercontent.com/'+config.owner+'/'+config.repository+'/';
  const canonical='https://'+config.owner+'.github.io/'+config.repository+'/';
  const base=source=>scriptBase(source===undefined?scriptURL:source);
  const raw=(ref,path='')=>rawBase+encodeURIComponent(branch(ref))+'/'+pathOf(path);
  return Object.freeze({
   config,
   repository:()=>project,
   repositoryFile:(path,ref=config.defaultBranch)=>project+'/blob/'+encodeURIComponent(branch(ref))+'/'+pathOf(path,true),
   repositoryTree:(path='',ref=config.defaultBranch)=>project+'/tree/'+encodeURIComponent(branch(ref))+'/'+pathOf(path),
   commits:(ref=config.defaultBranch)=>project+'/commits/'+encodeURIComponent(branch(ref))+'/',
   raw,
   data:(service,path='')=>{if(!Object.hasOwn(config.dataBranches,service))fail('data service');return raw(config.dataBranches[service],path)},
   pages:(path='')=>canonical+pathOf(path),
   runtimeBase:base,
   runtime:(path='',source)=>base(source)+pathOf(path)
  });
 }
 return Object.freeze({create,validateConfig});
});
