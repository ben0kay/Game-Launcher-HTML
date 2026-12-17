'use strict';
const HospitalReceptionDeskModel=(function(R){
 const {desk}=R;
 return ()=>desk(.15,.12,2.65);
})(typeof module!=='undefined'?require('../../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalReceptionDeskModel;
