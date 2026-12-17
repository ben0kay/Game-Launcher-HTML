'use strict';
// The catalogue reads the live placeable registry and the actual shared recipe exports.
const HospitalAssetLibrary=(function(A,R,P){
 const title=s=>s[0].toUpperCase()+s.slice(1);
 const component=(id,kind,parts)=>({id:kind+':'+id,name:title(id),category:kind==='recipe'?'Shared recipes':'Primitives',family:'component',parts,w:Math.max(1,Math.ceil(Math.max(...parts.map(p=>p.x+p.w)))),h:Math.max(1,Math.ceil(Math.max(...parts.map(p=>p.y+p.h))))});
 function entries(){
  const shared=Object.keys(R).filter(k=>typeof R[k]==='function').map(k=>component(k,'recipe',R[k](.12,.12)));
  const primitives=Object.keys(P).filter(k=>typeof P[k]==='function').map(k=>component(k,'primitive',[P[k](.12,.12,.76,.76,20,'#78b2d7')]));
  return [...A.entries,...shared,...primitives];
 }
 function references(a){return {recipes:R.references(a.parts),primitives:[...new Set(a.parts.map(p=>p.kind))]};}
 function search(items,category,query){
  const q=query.trim().toLowerCase();return items.filter(a=>{
   if(category!=='all'&&a.family!==category)return false;
   const refs=references(a),rooms=(a.rooms||[]).map(id=>A.types[id]?.name||id);
   return [a.id,a.name,a.category,...rooms,...(a.rooms||[]),...refs.recipes,...refs.primitives].join(' ').toLowerCase().includes(q);
  });
 }
 return Object.freeze({entries,references,search});
})(typeof module!=='undefined'?require('./assets.js'):HospitalAssets,
 typeof module!=='undefined'?require('./assets/shared/recipes.js'):HospitalAssetRecipes,
 typeof module!=='undefined'?require('./assets/shared/primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalAssetLibrary;
