'use strict';
const HospitalAssetPrimitives=(function(){
 const shape=(kind,x,y,w,h,z,color,opts={})=>({kind,x,y,w,h,z,color,...opts});
 const rounded=(x,y,w,h,z,color,opts)=>shape("rounded",x,y,w,h,z,color,opts);
 const ball=(x,y,w,h,z,color,opts)=>shape("ball",x,y,w,h,z,color,opts);
 const cylinder=(x,y,w,h,z,color,opts)=>shape("cylinder",x,y,w,h,z,color,opts);
 return Object.freeze({rounded,ball,cylinder});
})();
if(typeof module!=='undefined')module.exports=HospitalAssetPrimitives;
