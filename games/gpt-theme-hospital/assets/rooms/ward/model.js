'use strict';
const HospitalWardModel=(function(P,R){
 // Legacy furnished preset; current rooms use shared floor and wall rendering.
 const {rounded}=P;
 const {bed,plant}=R;
 return ()=>[...bed(.6,.55,"#8daddd"),...bed(2.05,.55,"#8cc9bd"),...bed(3.5,.55,"#b8a6db"),rounded(.7,2.65,.65,.55,18,"#e7cfaa"),...plant(3.7,2.8)];
})(typeof module!=='undefined'?require('../../shared/primitives.js'):HospitalAssetPrimitives,
 typeof module!=='undefined'?require('../../shared/recipes.js'):HospitalAssetRecipes);
if(typeof module!=='undefined')module.exports=HospitalWardModel;
