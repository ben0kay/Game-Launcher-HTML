'use strict';
const fs=require('node:fs'),path=require('node:path');
// Match real HTML script order in mocked WebGL tests.
const dir=path.resolve(__dirname,'../../games/gpt-theme-park');
function sceneSource(){
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 return [...html.matchAll(/<script src="(track-core\.js|assets\/tracks\/presets\.js|assets\/models\/[^"?]+\.js|rendering\/[^"?]+\.js|scene\.js)\?v=\d+"/g)]
  .map(m=>fs.readFileSync(path.join(dir,m[1]),'utf8')).join('\n');
}
module.exports=sceneSource;


// Supply the production simulation dependencies to tests that initialize WebGL.
sceneSource.globals=Object.fromEntries(['model','rides','coaster','carnival','track','transport'].map(name=>[
 'Park'+name[0].toUpperCase()+name.slice(1),require(path.join(dir,name+'.js'))
]));
