'use strict';
globalThis.Frost = {
 config: Object.freeze({size:2048, step:2, chunk:32, limit:1023, spawn:Object.freeze({x:0,z:8}), eye:1.72, walk:3.8, run:6.5,sprint:8.6, sensitivity:.0024, near:.06, far:160, focal:1.4281, collisionCell:8, stride:11, maxPixels:2304000, streamRadius:5, lodNear:48, lodMid:96, lodHysteresis:10, maxResidentBytes:64*1024*1024, worldVersion:3}),
 clamp: (v,a,b)=>Math.max(a,Math.min(b,v))
};
