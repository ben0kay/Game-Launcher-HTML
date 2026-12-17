'use strict';
// Compatibility facade. Asset identity and validation live in assets/registry.js.
const HospitalAssets=typeof module!=='undefined'?require('./assets/registry.js'):HospitalAssetRegistry;
if(typeof module!=='undefined')module.exports=HospitalAssets;
