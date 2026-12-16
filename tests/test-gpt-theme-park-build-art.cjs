'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/index.html'),'utf8');
const M=require('../games/gpt-theme-park/model.js');
const ids=[...html.matchAll(/<symbol id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'unique sprite IDs');
const symbols=new Set(ids),nav=html.match(/<nav class="bottom-tools"[\s\S]*?<\/nav>/)[0];
const refs=[...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(refs,['build-paths','build-rides','build-attractions','build-shops','build-scenery','build-facilities','build-manage','build-favorites','build-view']);
assert(refs.every(id=>id.startsWith('build-')&&symbols.has(id)));
assert.equal(new Set(refs).size,refs.length);
for(const id of M.catalogue.rides.ids){
 const art=M.items[id].capabilities?.catalogueArt;
 assert(art&&symbols.has(art),'missing dedicated ride art: '+id);
}
assert.equal(new Set(M.catalogue.rides.ids.map(id=>M.items[id].capabilities.catalogueArt)).size,M.catalogue.rides.ids.length);
for(const id of ['burger','lemonade'])assert(symbols.has(M.items[id].capabilities.catalogueArt));
console.log('Build toolbar and public ride artwork references verified.');
