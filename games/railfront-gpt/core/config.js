'use strict';
globalThis.Rail = {config:Object.freeze({version:'0.1.1',worldSize:16384,chunk:128,terrainStep:16,radius:7,far:900,near:.12,focal:1.25,maxPixels:2304000,maxBytes:32*1024*1024,treeNear:160,treeMid:400,lodHysteresis:24,seed:27183}),clamp:(v,a,b)=>Math.max(a,Math.min(b,v))};
