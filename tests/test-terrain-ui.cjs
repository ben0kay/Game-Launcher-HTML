'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const root=path.join(__dirname,'..'),h=fs.readFileSync(path.join(root,'creation-studio.html'),'utf8'),j=fs.readFileSync(path.join(root,'creation/terrain-app.js'),'utf8');const buttons=[...h.matchAll(/<button[^>]*data-settings-tab="([^"]+)"[^>]*aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];assert.equal(buttons.length,9);for(const [,id,label,body] of buttons){assert(label&&body.startsWith('<svg'));assert(h.includes('data-settings-pane="'+id+'"'))}assert(!h.includes('<h2>Settings</h2>'));assert(h.includes('id="generate"')&&h.includes('id="auto-generate"')&&h.includes('id="defaults"'));for(const m of j.matchAll(/\$\('([^']+)'\)/g))assert(h.includes('id="'+m[1]+'"'),'Missing element '+m[1]);console.log('Compact icon navigation and preserved terrain control IDs verified');
// Keep the default mouse bindings and initial/runtime help in sync.
assert(j.includes("pan:panMode||e.shiftKey||(e.pointerType==='mouse'?e.button!==2:e.button!==0)"));
assert(h.includes("Left-drag to pan · Right-drag to orbit · Shift/middle-drag to pan · Scroll/pinch to zoom")&&j.includes("Left-drag to pan · Right-drag to orbit · Shift/middle-drag to pan · Scroll/pinch to zoom"));
assert(h.includes('creation/terrain-app.js?v=10'));
for(const id of ['ecologyPreset','denseCoverage','fragmentation','edgeRoughness','elongation','clearings','regularDensity','denseDensity','treeMode','pineWeight','spruceWeight','oakWeight','birchWeight','climateOverride','forest-stats'])assert(h.includes('id="'+id+'"'));
assert(h.includes('data-view="forest"'));

// Quick settings must be visible before the workspace and must not replace the canonical controls.
const quick=h.indexOf('class="terrain-quick-settings"');assert(quick>h.indexOf('class="view-tabs"')&&quick<h.indexOf('id="terrain-workspace"'));
for(const id of ['seed','world','resolution','quick-seed','quick-world','quick-resolution','quick-random-seed','quick-spacing'])assert.equal([...h.matchAll(new RegExp('id="'+id+'"','g'))].length,1);
assert(j.includes('function syncQuickSettings()'));assert(j.includes("$(k).onchange()"));assert(j.includes("()=>$('random-seed').onclick()"));

for(const id of ['random-sliders','random-all'])assert(h.includes('id="'+id+'"'));assert(j.includes("if(el.type!=='range'||"));assert(j.includes("()=>randomizeTerrain(false)"));assert(j.includes("()=>randomizeTerrain(true)"));

for(const id of ['scatter','scatterLink','scatterMin','scatterMax','scatterSpacing','scatterSpread','scatterSolo','scatterEdge','scatterMode','scatterPine','scatterSpruce','scatterOak','scatterBirch','treeSlope','treeSetback','treeFade','longGrass','ferns','logs','wheat','sunflowers','sceneryCluster','sceneryHeight','previewQuality','scenery-stats'])assert(h.includes('id="'+id+'"'));

for(const id of ['roads','roadWidth','roadSlope','roadBridges','roadFlatten','settlements','siteFlatten','infrastructure-stats'])assert(h.includes('id="'+id+'"'));
assert(h.includes('creation/terrain-infrastructure.js?v=10'));
