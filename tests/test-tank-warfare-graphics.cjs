'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const root=path.join(__dirname,'../games/tank-warfare');
 const {createGraphicsSettings}=await import('../games/tank-warfare/src/rendering/graphics-settings.mjs');
 const calls=[],renderer={shadowMap:{enabled:false},setDrawingBufferSize(...v){calls.push(['size',...v]);}},camera={updateProjectionMatrix(){calls.push(['projection']);}},host={clientWidth:1000,clientHeight:600};
 const lighting={setQuality:q=>calls.push(['light',q])},land={setQuality:q=>calls.push(['grass',q])},cinematic={configure:(q,b)=>calls.push(['bloom',q,b])};
 const g=createGraphicsSettings({renderer,camera,host,lighting,land,cinematic,deviceRatio:()=>1.25});
 assert(g.flush());assert.deepEqual(calls,[['light','high'],['grass','high'],['bloom','high',true],['size',1000,600,1.25],['projection']]);calls.length=0;
 g.requestBloom(false);assert(g.flush());assert.deepEqual(calls,[['bloom','high',false]]);calls.length=0;
 g.requestQuality('low');g.requestQuality('medium');g.requestQuality('high');assert(g.flush());assert.deepEqual(calls,[]);
 g.requestQuality('low');assert(g.flush());assert.deepEqual(calls,[['light','low'],['grass','low'],['bloom','low',false],['size',1000,600,.75]]);assert(!renderer.shadowMap.enabled);calls.length=0;
 g.requestResize();assert(g.flush());assert.deepEqual(calls,[]);
 g.requestQuality('high');assert(g.flush());assert(renderer.shadowMap.enabled);assert.equal(g.bloomRequested(),false);assert.equal(calls.filter(c=>c[0]==='size').length,1);
 const css=fs.readFileSync(path.join(root,'style.css'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),main=fs.readFileSync(path.join(root,'src/main.mjs'),'utf8'),grass=fs.readFileSync(path.join(root,'src/environment/grass-field.mjs'),'utf8');
 assert(/\.hud input[^\{]*\{pointer-events:auto\}/.test(css));assert(html.includes('for="bloom"'));assert(main.includes('e.target instanceof HTMLInputElement'));assert(main.includes('graphics.flush()'));assert(!main.includes('land.setQuality(q);land.update('));
 assert(grass.includes('profileDirty||delta>=V.updateDistance'));assert(!/function setQuality\(q\)\{[^\n]*lastX=Infinity/.test(grass));
 console.log('Tank Warfare graphics settings and HUD wiring passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
