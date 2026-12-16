'use strict';
const assert=require('node:assert/strict');
// Compare ordered geometry commands exactly except for tiny cross-engine trig differences.
// 1e-12 world units is well below geometric/render precision; no rounding of source art.
function assertCommands(actual,expected,where='geometry'){
 if(Array.isArray(expected)){
  assert(Array.isArray(actual),where+' must be an array');
  assert.equal(actual.length,expected.length,where+' length');
  for(let i=0;i<expected.length;i++)assertCommands(actual[i],expected[i],where+'['+i+']');
 }else if(typeof expected==='number'){
  assert(typeof actual==='number'&&Number.isFinite(actual)&&Math.abs(actual-expected)<=1e-12,where+': '+actual+' != '+expected);
 }else assert.equal(actual===undefined?null:actual,expected,where);
}
module.exports=assertCommands;
