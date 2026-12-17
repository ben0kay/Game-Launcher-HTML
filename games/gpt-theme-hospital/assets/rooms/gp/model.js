'use strict';
const HospitalGpModel=(function(P,R){
 // Legacy furnished preset; current rooms use shared floor and wall rendering.
 const {rounded}=P;
 const {chair,desk,bed,plant}=R;
 return ()=>[...desk(.45,.55),...chair(.9,1.65),...bed(2.45,.7,"#91c9d6"),rounded(.4,2.65,1.05,.42,28,"#d9e6d9"),...plant(2.95,2.9)];
})(typeof module!=='undefined'?require('../../shared/primitives.js'):HospitalAssetPrimitives,
 typeof module!=='undefined'?require('../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalGpModel;
