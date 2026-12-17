// World-space distances and explicit upper bounds; no renderer or DOM dependency.
export const VEGETATION_STYLE=Object.freeze({
 treeHeight:1.18,
 treeTints:Object.freeze(['#c5c3a5','#d0ccb2','#b8bca0','#c8c0a6']),
 grassTints:Object.freeze(['#777d52','#85855d','#92906a','#696f4d','#a29a72','#747657']),
 nearCell:24,farCell:40,nearCapacity:1400,farCapacity:520,nearPool:81,prefetch:14,updateDistance:6
});
export const GRASS_PROFILES=Object.freeze({
 low:Object.freeze({nearCount:400,nearStart:21,nearEnd:38,farCount:200,farStart:95,farEnd:150,wind:.65}),
 medium:Object.freeze({nearCount:850,nearStart:37,nearEnd:58,farCount:360,farStart:140,farEnd:205,wind:.9}),
 high:Object.freeze({nearCount:1400,nearStart:48,nearEnd:76,farCount:520,farStart:185,farEnd:260,wind:1})
});
