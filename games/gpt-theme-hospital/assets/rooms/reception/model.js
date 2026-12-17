'use strict';
const HospitalReceptionModel=(function(R){
 // Legacy furnished preset; current rooms use shared floor and wall rendering.
 const {chair,desk,plant}=R;
 return ()=>[...desk(.55,1.32,2.65),...chair(1.7,.45),...plant(3.05,.35)];
})(typeof module!=='undefined'?require('../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalReceptionModel;
