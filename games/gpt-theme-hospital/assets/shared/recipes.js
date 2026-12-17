'use strict';
const HospitalAssetRecipes=(function(P){
 const {rounded,ball,cylinder}=P;
 const chair=(x,y,c="#4b9aa6")=>[rounded(x,y,.58,.58,7,"#54747d"),rounded(x+.03,y+.03,.52,.52,5,c,{base:7}),rounded(x+.02,y,.54,.15,18,c,{base:5})];
 const desk=(x,y,w=1.5)=>[rounded(x,y,w,.67,22,"#9bc7bd",{radius:.08}),rounded(x-.035,y-.04,w+.07,.75,4,"#f0dec0",{base:22}),rounded(x+.18,y+.13,.4,.13,10,"#354f65",{base:26}),rounded(x+.22,y+.27,.32,.18,1,"#f6f9f2",{base:26})];
 const bed=(x,y,c="#78b2d7")=>[rounded(x,y,.9,1.65,10,"#93a9b7"),rounded(x-.02,y-.02,.94,1.69,6,"#fffdf2",{base:10}),rounded(x+.07,y+.10,.76,.36,5,"#fffdf8",{base:16}),rounded(x+.04,y+.52,.82,1.08,5,c,{base:16,radius:.14}),rounded(x,y,.9,.11,28,"#92aeb8")];
 const plant=(x,y)=>[cylinder(x+.17,y+.17,.56,.56,13,"#c88755"),cylinder(x+.13,y+.13,.64,.64,4,"#e1a675",{base:12}),ball(x+.05,y+.05,.8,.8,28,"#50a949",{base:15}),ball(x+.02,y+.13,.42,.42,20,"#6ecb52",{base:15}),ball(x+.43,y+.12,.4,.4,19,"#388c50",{base:18}),ball(x+.24,y-.03,.45,.45,19,"#8bd45b",{base:25})];
 // Track recipe provenance without changing serialized part records or save data.
 const owners=new WeakMap();
 const api={};
 for(const [name,recipe] of Object.entries({chair,desk,bed,plant})){
  api[name]=(...args)=>{const parts=recipe(...args);for(const part of parts)owners.set(part,name);return parts};
 }
 Object.defineProperty(api,'references',{value:parts=>[...new Set(parts.map(p=>owners.get(p)).filter(Boolean))]});
 return Object.freeze(api);
})(typeof module!=='undefined'?require('./primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalAssetRecipes;
