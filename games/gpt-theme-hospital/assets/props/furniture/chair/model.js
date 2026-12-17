'use strict';
const HospitalChairModel=(function(R){
 const {chair}=R;
 return ()=>chair(.2,.2);
})(typeof module!=='undefined'?require('../../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalChairModel;
