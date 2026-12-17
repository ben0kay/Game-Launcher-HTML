'use strict';
const HospitalPlantModel=(function(R){
 const {plant}=R;
 return ()=>plant(.05,.05);
})(typeof module!=='undefined'?require('../../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalPlantModel;
