'use strict';
const HospitalToiletModel=(function(P){
 const {rounded,cylinder}=P;
 return ()=>[cylinder(.25,.3,.5,.58,12,"#d7e9e9"),rounded(.19,.3,.62,.61,7,"#f9f9f0",{base:12}),rounded(.18,.08,.64,.24,26,"#f5faf3"),cylinder(.34,.46,.32,.3,1,"#86afbd",{base:19})];
})(typeof module!=='undefined'?require('../../../shared/primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalToiletModel;
