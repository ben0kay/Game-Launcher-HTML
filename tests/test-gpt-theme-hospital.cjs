'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-hospital/model.js');
const s=M.fresh();assert.ok(M.place(s,'reception',2,2).object);assert.equal(s.cash,28200);assert.ok(M.valid(s,'gp',3,3));assert.ok(M.valid(s,'gp',10,4));assert.ok(M.valid(s,'ward',23,17));assert.ok(M.place(s,'ward',15,3,1).object);assert.equal(M.restore(JSON.stringify(s)).objects.length,2);assert.ok(M.remove(s,1));assert.equal(s.cash,23700);assert.equal(M.restore({version:1,cash:-1,minute:0,objects:[]}),null);console.log('Hospital model checks passed');
