'use strict';
const HospitalWardBedModel=(function(R){
 const {bed}=R;
 return ()=>bed(.05,.1);
})(typeof module!=='undefined'?require('../../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalWardBedModel;
