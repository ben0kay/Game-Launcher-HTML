'use strict';
const HospitalBinModel=(function(P){
 const {cylinder}=P;
 return ()=>[cylinder(.24,.24,.52,.52,20,"#90a7ab"),cylinder(.2,.2,.6,.6,4,"#6d8993",{base:20})];
})(typeof module!=='undefined'?require('../../../shared/primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalBinModel;
