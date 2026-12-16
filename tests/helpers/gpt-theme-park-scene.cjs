'use strict';
const fs=require('node:fs'),path=require('node:path');
// Match real HTML script order in mocked WebGL tests.
const dir=path.resolve(__dirname,'../../games/gpt-theme-park');
function sceneSource(){
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 return [...html.matchAll(/<script src="(persistence\/settings\.js|simulation\/tracks\/(?:profiles|track-core)\.js|assets\/tracks\/(?:miniature-railway|presets)\.js|assets\/models\/[^"?]+\.js|assets\/buildings\/[^"?]+\/(?:model|track|interior|train-model|layout)\.js|rendering\/[^"?]+\.js|scene\.js)\?v=\d+"/g)]
  .map(m=>fs.readFileSync(path.join(dir,m[1]),'utf8')).join('\n');
}
module.exports=sceneSource;


// Supply the production simulation dependencies to tests that initialize WebGL.
sceneSource.globals=Object.fromEntries(['model','rides','coaster','carnival','track','transport'].map(name=>[
 'Park'+name[0].toUpperCase()+name.slice(1),require(path.join(dir,({model:'model.js',rides:'simulation/rides/rides.js',coaster:'assets/tracks/coaster.js',carnival:'simulation/facilities/carnival.js',track:'simulation/tracks/track.js',transport:'simulation/transport/transport.js'})[name]))
]));
