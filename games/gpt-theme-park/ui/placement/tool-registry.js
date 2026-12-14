'use strict';
(function(root){
 function create(definitions, fallback){
  const tools=new Map();
  const callbacks=['matches','preview','commit','cancel','undo','rotate','middleRotation','pinnedTouch','dragStart','dragMove','dragCommit','dragCancel'];
  function register(definition){
   const {id}=definition;
   if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||tools.has(id)){
    throw new Error('Invalid or duplicate placement tool ID: '+id);
   }
   for(const key of callbacks){
    if((key==='matches'||key==='preview'||definition[key]!==undefined)&&typeof definition[key]!=='function'){
     throw new TypeError('Placement tool '+id+' requires a '+key+' callback');
    }
   }
   if((definition.dragStart||definition.dragMove)&&!definition.dragCommit){
    throw new TypeError('Placement tool '+id+' requires a dragCommit callback');
   }
   const tool=Object.freeze({...definition});
   tools.set(id,tool);
   return tool;
  }
  for(const definition of definitions)register(definition);
  const fallbackTool=fallback?register(fallback):null;
  function current(){
   for(const tool of tools.values())if(tool!==fallbackTool&&tool.matches())return tool;
   return fallbackTool?.matches()?fallbackTool:null;
  }
  return Object.freeze({register,current,get:id=>tools.get(id)});
 }
 const api={create};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.ParkPlacementTools=api;
})(globalThis);
