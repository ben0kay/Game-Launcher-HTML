'use strict';
const HospitalMedicineCabinetModel=(function(P){
 const {rounded}=P;
 return ()=>[rounded(.08,.1,1.84,.7,35,"#b6d1b8"),...Array.from({length:3},(_,i)=>rounded(.2+i*.53,.25,.3,.28,6,["#e8a16e","#8cbfdc","#f2d17e"][i],{base:35}))];
})(typeof module!=='undefined'?require('../../../shared/primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalMedicineCabinetModel;
