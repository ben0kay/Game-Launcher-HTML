'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.StarfallSession=factory();})(globalThis,function sessionFactory(){
 function create(world){const byId=new Map(world.sectors.map(s=>[s.id,s]));let selected=null;return {world,get selected(){return selected;},select(id){selected=byId.get(id)??null;return selected;},neighbors(){return selected?selected.neighborIds.map(id=>byId.get(id)):[];}};}
 return {create};
});
