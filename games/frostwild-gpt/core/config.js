'use strict';
globalThis.Frost = {
 config: Object.freeze({size:320, step:2, chunk:32, limit:145, spawn:Object.freeze({x:0,z:8}), eye:1.72, walk:3.8, run:6.5, sensitivity:.0024, near:.06, far:265, focal:1.4281, collisionCell:8, stride:11, maxPixels:2304000}),
 clamp: (v,a,b)=>Math.max(a,Math.min(b,v))
};
