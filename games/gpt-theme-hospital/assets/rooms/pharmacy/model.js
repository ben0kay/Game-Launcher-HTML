'use strict';
const HospitalPharmacyModel=(function(P,R){
 // Legacy furnished preset; current rooms use shared floor and wall rendering.
 const {rounded}=P;
 const {chair,desk}=R;
 return ()=>[rounded(.45,.35,3.1,.48,35,"#b6d1b8"),...Array.from({length:6},(_,i)=>rounded(.56+i*.46,.42,.3,.28,6,["#e8a16e","#8cbfdc","#f2d17e"][i%3],{base:35})),...desk(.6,1.65,2.65),...chair(2,.9)];
})(typeof module!=='undefined'?require('../../shared/primitives.js'):HospitalAssetPrimitives,
 typeof module!=='undefined'?require('../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalPharmacyModel;
