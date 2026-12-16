'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const D=require(path.join(root,'debug/debug.js'));
const preview=D.createTimePreview();
assert.equal(preview.minutes,null);
for(const preset of D.TIME_PRESETS){assert(preview.select(preset.id));assert.equal(preview.id,preset.id);assert.equal(preview.minutes,preset.minutes)}
assert(preview.select('midnight'));assert.equal(preview.minutes,0);
assert(!preview.select('invalid'));assert.equal(preview.minutes,0);
assert(preview.select('midday'));assert.equal(preview.minutes,720);
preview.reset();assert.equal(preview.minutes,null);
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),scene=fs.readFileSync(path.join(root,'rendering/scene.js'),'utf8');
// Lighting preview remains a separate draw argument, followed by the Astra master flag.
assert(app.includes('framePose,state,securityCameras,debug?.lightingMinutes??null,debug?.astraOptimization!==false]'));
assert.match(scene,/securityCameras=null,lightingMinutes=null,astraOptimization=/);
assert(scene.includes('lightingPass.apply(menu,menu?minutes:(lightingMinutes??minutes),graphics,'));
assert(scene.includes('construction.update(builds,rides,carnivals,revision,minutes,placementMotion)'));
console.log('Debug lighting preview presets, reset and clock isolation passed.');
