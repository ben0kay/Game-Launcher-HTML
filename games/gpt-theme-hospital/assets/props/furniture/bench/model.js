'use strict';
const HospitalBenchModel=(function(P){
 const {rounded}=P;
 return ()=>[rounded(.12,.22,.18,.55,11,"#687e8b"),rounded(1.7,.22,.18,.55,11,"#687e8b"),rounded(.07,.19,1.86,.65,6,"#e1ae72",{base:11}),rounded(.08,.11,1.84,.19,19,"#e9bd83",{base:10}),rounded(.04,.24,.12,.47,5,"#7c9a9c",{base:19}),rounded(1.84,.24,.12,.47,5,"#7c9a9c",{base:19})];
})(typeof module!=='undefined'?require('../../../shared/primitives.js'):HospitalAssetPrimitives);
if(typeof module!=='undefined')module.exports=HospitalBenchModel;
