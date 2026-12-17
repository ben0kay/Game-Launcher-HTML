'use strict';
const HospitalAssetRegistry=(function(entries){
 const registry=Object.create(null);
 for(const a of entries){if(!/^[a-z][a-z0-9-]*$/.test(a.id)||registry[a.id]||!Number.isInteger(a.w)||!Number.isInteger(a.h)||a.w<1||a.h<1||a.cost<0||!["room","prop"].includes(a.family))throw Error("Invalid asset "+a.id);for(const p of a.parts){if(!["rounded","ball","cylinder"].includes(p.kind)||![p.x,p.y,p.w,p.h,p.z,p.base??0].every(Number.isFinite)||p.w<=0||p.h<=0||p.z<=0||p.x<0||p.y<0||p.x+p.w>a.w+.00001||p.y+p.h>a.h+.00001)throw Error("Invalid asset part "+a.id);Object.freeze(p)}Object.freeze(a.parts);if(a.rooms)Object.freeze(a.rooms);registry[a.id]=Object.freeze(a)}
 function orient(a,p,rot){return rot%2?{...p,x:a.h-p.y-p.h,y:p.x,w:p.h,h:p.w}:p}
 return Object.freeze({types:Object.freeze(registry),entries:Object.freeze(entries),orient});
})(typeof module!=='undefined'?require('./catalogue.js'):HospitalAssetCatalogue);
if(typeof module!=='undefined')module.exports=HospitalAssetRegistry;
