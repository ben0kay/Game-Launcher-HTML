'use strict';
const {filePath}=require('./portal-paths.cjs');
const registry=require('./ui-components.json');
// Preserve original selector specificity, order and intentional variants.
function render(binding){
 const defaults=registry.families[binding.family];if(!defaults)throw Error('Unknown component family '+binding.family);
 const values={...defaults,...binding.overrides};
 return binding.selector+'{'+binding.order.map(key=>{if(!Object.hasOwn(values,key))throw Error(binding.id+': missing '+key);return key+':'+values[key]}).join(';')+'}';
}
function renderFile(path,source,bindings=registry.bindings){
 filePath(path);
 const expected=bindings.filter(b=>filePath(b.path)===path),seen=new Set();
 const next=source.replace(/\/\* nexus-ui:([\w-]+):start \*\/([\s\S]*?)\/\* nexus-ui:\1:end \*\//g,(whole,id)=>{
  const b=expected.find(b=>b.id===id);if(!b||seen.has(id))throw Error(path+': unexpected or duplicate component '+id);seen.add(id);
  return '/* nexus-ui:'+id+':start */'+render(b)+'/* nexus-ui:'+id+':end */';
 });
 if(seen.size!==expected.length)throw Error(path+': missing component slots: '+expected.filter(b=>!seen.has(b.id)).map(b=>b.id).join(', '));
 return next;
}
module.exports={registry,render,renderFile};
