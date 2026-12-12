'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const parts=[];
const {perimeter}=require('../games/gpt-theme-park/assets/models/environment/entrance.js').create({
 box:(x,y,z,w,h,d,c)=>parts.push({x,y,z,w,h,d,c}),
 cylinder:(x,y,z,r1,r2,h,c,n)=>parts.push({x,y,z,w:r1*2,h,d:r1*2,c,n})
},M);
const s=M.defaults();
perimeter(M.boundary(s));
assert(parts.length>0);
assert(parts.every(p=>[p.x,p.y,p.z,p.w,p.h,p.d].every(Number.isFinite)&&p.w>0&&p.h>0&&p.d>0));
assert(Math.abs(Math.max(...parts.map(p=>p.y+p.h))-5.60)<1e-8);
assert(parts.some(p=>p.w>20&&Math.abs(p.y+p.h-4.86)<1e-8));
assert(parts.some(p=>p.d>20&&Math.abs(p.y+p.h-4.86)<1e-8));
assert(!parts.some(p=>Math.abs(p.z-80.63)<.6&&Math.abs(p.x-40)<p.w/2),'center gate stays clear');
parts.length=0;
assert(M.buyLand(s,{x:-1,z:7}).ok);
perimeter(M.boundary(s));
assert(parts.some(p=>p.x < -6),'purchased western boundary follows new land');
assert(!parts.some(p=>Math.abs(p.x+.63)<.1&&Math.abs(p.z-15)<p.d/2),'old shared boundary removed');
console.log('Grand perimeter: finite geometry, taller walls, open gate and expansion passed.');
