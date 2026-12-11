'use strict';
const fs=require('node:fs'),path=require('node:path'),{registry,renderFile}=require('./responsive-renderer.cjs');
const root=path.join(__dirname,'..'),check=process.argv.includes('--check'),pending=[];
for(const file of new Set(registry.bindings.map(b=>b.path))){
 const full=path.join(root,file),source=fs.readFileSync(full,'utf8'),next=renderFile(file,source);
 if(next!==source)pending.push({file,full,next});
}
if(check&&pending.length){console.error('Stale responsive rules: '+pending.map(x=>x.file).join(', '));process.exitCode=1}
else{if(!check)for(const {full,next} of pending)fs.writeFileSync(full,next);console.log('Nexus responsive: '+registry.bindings.length+' slots; '+pending.length+' '+(check?'stale':'updated'))}
