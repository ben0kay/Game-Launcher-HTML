'use strict';
const fs=require('node:fs'),path=require('node:path');
// Match real HTML script order in mocked WebGL tests.
const dir=path.resolve(__dirname,'../../games/gpt-theme-park');
function sceneSource(){
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 return [...html.matchAll(/<script src="(assets\/models\/[^"?]+\.js|scene\.js)\?v=\d+"/g)]
  .map(m=>fs.readFileSync(path.join(dir,m[1]),'utf8')).join('\n');
}
module.exports=sceneSource;
