'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../games/gpt-theme-park/model.js');
const legacy=M.prefs({quality:1.5,dynamicShadows:true,motion:false,pathMotion:false,thoughtDisplay:'hidden'});
assert.equal(legacy.graphicsVersion,1);
assert.equal(legacy.quality,1.5);
assert.equal(legacy.dynamicShadows,true);
assert.equal(legacy.directionalSunlight,false);
assert.equal(legacy.motion,false);
assert.equal(legacy.pathMotion,false);
assert.equal(legacy.thoughtDisplay,'hidden');
assert.equal(M.graphicsPreset('classic',true).quality,.75);
assert.equal(M.graphicsPreset('classic').quality,1);
assert.equal(M.graphicsPreset('performance').directionalSunlight,false);
assert.equal(M.graphicsPreset('balanced').directionalSunlight,true);
assert.equal(M.graphicsPreset('enhanced').dynamicShadows,true);
const custom=M.prefs({...legacy,...M.graphicsPreset('enhanced'),sunIntensity:99,ambientFill:0,sunBearing:-500,softDiffuse:false});
assert.equal(custom.sunIntensity,1.25);
assert.equal(custom.ambientFill,.55);
assert.equal(custom.sunBearing,-180);
assert.equal(custom.softDiffuse,false);
assert.equal(custom.graphicsPresetId,'enhanced');
assert.deepEqual(M.prefs(JSON.parse(JSON.stringify(custom))),custom);

const source=fs.readFileSync(require.resolve('../games/gpt-theme-park/scene.js'),'utf8');
const canvas={getContext:()=>null};
const context=vm.createContext({document:{getElementById:()=>canvas}});
vm.runInContext(source,context);
const {sunlight}=vm.runInContext('ParkScene',context);
for(const bearing of [-180,-45,0,90,180]){
 const {shadow,direction,day}=sunlight(550,bearing);
 assert(day>0);
 assert(Math.abs(Math.hypot(...direction)-1)<1e-8);
 assert(Math.abs(direction[0]/direction[1]+shadow.x)<1e-8);
 assert(Math.abs(direction[2]/direction[1]+shadow.z)<1e-8);
}
assert.equal(sunlight(60).day,0);
assert.equal(sunlight(550,90).shadow.alpha,sunlight(550).shadow.alpha);
console.log('Graphics: old preferences, preset defaults, clamped overrides, round trip and sun/shadow alignment passed.');
