'use strict';
const HospitalSinkModel=(function(P){
 const {rounded,cylinder}=P;
 return ()=>[rounded(.33,.3,.34,.36,20,"#a7c6c4"),rounded(.12,.14,.76,.65,6,"#f4faf6",{base:20}),rounded(.28,.31,.44,.34,1,"#87b8c2",{base:26}),cylinder(.43,.16,.14,.14,8,"#829d9f",{base:26})];
})(typeof module!=='undefined'?require('../../../shared/primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalSinkModel;
