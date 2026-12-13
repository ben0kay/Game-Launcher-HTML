'use strict';
const {filePath}=require('./portal-paths.cjs');
const registry=require('./responsive-registry.json');
// Static output: CSS media queries cannot reliably use custom properties.
// Keep original conditions, selector specificity, rule order and JS semantics.
function query(key){
 if(Object.hasOwn(registry.queries,key))return registry.queries[key];
 const derived=registry.derivedQueries[key];
 if(!derived)throw Error('Unknown responsive query: '+key);
 const source=registry.queries[derived.from]?.match(/^\(max-width:(\d+)px\)$/);
 if(!source)throw Error('Derived query requires a simple max-width source: '+derived.from);
 return derived.template.replace('{next}',String(Number(source[1])+1));
}
function render(binding){
 if(binding.kind==='grid'){
  if(!Object.hasOwn(registry.grids,binding.key))throw Error('Unknown grid: '+binding.key);
  return 'grid-template-columns:'+registry.grids[binding.key];
 }
 const q=query(binding.key);
 if(binding.kind==='media')return '@media'+binding.space+q+binding.tail;
 if(binding.kind==='matchMedia')return 'window.matchMedia('+JSON.stringify(q)+')';
 if(binding.kind==='maxWidthCheck'){
  const match=q.match(/^\(max-width:(\d+)px\)$/);if(!match)throw Error('Width check needs a simple max-width in px');
  return 'innerWidth<='+match[1];
 }
 throw Error('Unknown responsive binding: '+binding.kind);
}
function renderFile(path,source,bindings=registry.bindings){
 filePath(path);
 const expected=bindings.filter(b=>filePath(b.path)===path),seen=new Set();
 const result=source.replace(/\/\* nexus-responsive:([\w-]+):start \*\/([\s\S]*?)\/\* nexus-responsive:\1:end \*\//g,(whole,id)=>{
  const b=expected.find(b=>b.id===id);if(!b||seen.has(id))throw Error(path+': unknown or duplicate responsive slot '+id);
  seen.add(id);return '/* nexus-responsive:'+id+':start */'+render(b)+'/* nexus-responsive:'+id+':end */';
 });
 if(seen.size!==expected.length)throw Error(path+': missing responsive slots');
 return result;
}
module.exports={registry,query,render,renderFile};
