'use strict';
// One static entry point for contributors and CI; no production dependencies.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),dirs=['core','creation','planner','science','arcade','kitchen','gps','watchlist','toolbox','news','roadmap','entertainment','utility','markets','deals','service-monitor','techdesk','home'];
function run(args){const r=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)throw Error(args.join(' ')+' failed: '+r.status)}
function files(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)])}
try{
 const generators=['navigation','ui','responsive','themes','config'];for(const g of generators)run(['core/sync-'+g+'.cjs','--check']);
 run(['arcade/sync-catalog.cjs','--check']);
 const scripts=[...dirs.flatMap(files),...fs.readdirSync(root).filter(f=>f.endsWith('.js'))].filter(f=>/\.(?:js|cjs)$/.test(f)&&!f.endsWith('core/check.cjs'));
 for(const f of scripts.sort())run(['--check',f]);
 const tests=files('tests').filter(f=>/^test-.*\.cjs$/.test(path.basename(f))).sort();if(!tests.length)throw Error('No regression tests discovered');
 for(const f of tests)run([f]);console.log('All '+tests.length+' regression files, '+scripts.length+' script syntax checks and '+generators.length+' generators passed.');
}catch(e){console.error(e.message);process.exitCode=1}
