'use strict';
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.NexusUtilityLoader=factory();
})(globalThis,function loaderFactory(){
 function create(request){
  const registered=new Map(),pending=new Map();
  function register(id,mount){if(typeof mount!=='function'||registered.has(id))throw Error('Invalid or duplicate utility module: '+id);registered.set(id,mount)}
  function load(id,path){
   if(registered.has(id))return Promise.resolve(registered.get(id));
   if(pending.has(id))return pending.get(id);
   const work=Promise.resolve().then(()=>request(path)).then(()=>{if(!registered.has(id))throw Error('Tool did not register: '+id);return registered.get(id)}).finally(()=>pending.delete(id));
   pending.set(id,work);return work;
  }
  return Object.freeze({register,load});
 }
 function browserRequest(doc,path){
  return new Promise((resolve,reject)=>{
   if(!/^utility\/tools\/[a-z0-9-]+\.js(?:\?v=[a-z0-9-]+)?$/.test(path)){reject(Error('Invalid tool module path'));return}
   const script=doc.createElement('script');script.src=path;script.onload=()=>{script.remove();resolve()};script.onerror=()=>{script.remove();reject(Error('Unable to load tool module'))};doc.head.append(script);
  });
 }
 return Object.freeze({create,browserRequest});
});
