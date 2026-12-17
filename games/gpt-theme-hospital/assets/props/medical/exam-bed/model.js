'use strict';
const HospitalExamBedModel=(function(R){
 const {bed}=R;
 return ()=>bed(.05,.1,"#91c9d6");
})(typeof module!=='undefined'?require('../../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalExamBedModel;
