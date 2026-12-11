'use strict';
const fs=require('node:fs'),path=require('node:path'),{render}=require('./theme-palette-renderer.cjs');
const file=path.join(__dirname,'themes.css'),next=render(),old=fs.readFileSync(file,'utf8');
if(process.argv.includes('--check')&&old!==next){console.error('Stale theme palettes; run node core/sync-themes.cjs');process.exitCode=1}
else{if(old!==next)fs.writeFileSync(file,next);console.log('Theme palettes synchronized')}
