'use strict';
// ORG-05: pure shell/inventory guard; no browser or simulation dependencies.
function audit({read,exists,gameFiles,assert}){
 const html=read('index.html'),sw=read('park-sw.js'),manifest=JSON.parse(read('park.webmanifest')),model=read('model.js');
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const names=scripts.map(url=>url.split('?')[0]);
 const urls=[...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]).filter(url=>!/^\w+:/.test(url));
 const local=urls.filter(url=>!url.startsWith('../'));
 const list=sw.match(/const assets = new Set\(\[([\s\S]*?)\]\.map/);
 assert(list,'literal offline inventory');
 const cache=[...list[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 const wanted=new Set(['index.html',...local,...manifest.icons.map(icon=>icon.src)]);
 assert.equal(new Set(names).size,names.length,'duplicate classic runtime script');
 assert.equal(new Set(cache).size,cache.length,'duplicate offline URL');
 assert.equal(new Set(cache.map(url=>url.split('?')[0])).size,cache.length,'multiple cached versions of one module');
 assert.deepEqual([...new Set(cache)].sort(),[...wanted].sort(),'shell and offline URLs match exactly');
 for(const url of [...urls,...cache])assert(exists(url.split('?')[0]),'missing '+url);
 assert.deepEqual(gameFiles.filter(p=>p.endsWith('.js')&&p!=='park-sw.js').sort(),names.slice().sort(),'all game runtime scripts loaded once; no orphan or duplicate relocation');
 const order=(a,b)=>assert(names.indexOf(a)>=0&&names.indexOf(b)>names.indexOf(a),a+' must load before '+b);
 for(const owner of ['assets/definitions.js','assets/registry.js','maps/configuration.js','simulation/land/ownership.js','simulation/construction/lifecycle.js','simulation/finance/guest-pricing.js','simulation/placement/footprint-validation.js','persistence/settings.js','persistence/migrations.js','persistence/map-slots.js'])order(owner,'model.js');
 for(const owner of ['model.js','simulation/visitors/visitors.js','simulation/staff/staff.js','rendering/scene.js','audio/audio.js','ui/input/gestures.js','ui/settings/dialog.js','ui/hud/display.js','persistence/map-dialogs.js','ui/placement/demolition.js','runtime/frame-loop.js'])order(owner,'app.js');
 order('app.js','park-install.js');
 assert.equal(manifest.id,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./index.html');assert.equal(manifest.display,'standalone');
 assert(read('park-install.js').includes("register('./park-sw.js')"));
 assert(sw.includes("encodeURIComponent(scope)"));
 for(const key of ['save','maps','settings','favorites'])assert(model.includes("'gpt-theme-park-"+key+"-v1'"),'stable storage key '+key);
 const version=html.match(/class="version">(v[\d.]+) · /)[1];
 const cacheVersion=sw.match(/const CACHE = PREFIX \+ '(v[\d.]+)(?:-runtime\.\d+)?';/)?.[1];
 assert.equal(cacheVersion,version,'release/cache generation mismatch');
 assert(read('README.md').startsWith('# GPT Theme Park — '+version),'README release mismatch');
 return {scripts:scripts.length,cache:cache.length};
}
module.exports={audit};
if(require.main===module){
 const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const dir=path.resolve(__dirname,'../games/gpt-theme-park');
 const read=p=>fs.readFileSync(path.resolve(dir,p),'utf8'),exists=p=>fs.existsSync(path.resolve(dir,p));
 function walk(root){return fs.readdirSync(root,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(root,entry.name)):[path.join(root,entry.name)]);}
 const gameFiles=walk(dir).map(file=>path.relative(dir,file).split(path.sep).join('/'));
 const result=audit({read,exists,gameFiles,assert});
 const scripts=[...read('index.html').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)].map(m=>m[1]);
 // One classic global scope: catch duplicate top-level lexical declarations as well as syntax.
 new vm.Script(scripts.map(p=>read(p)).join('\n;\n'),{filename:'theme-park-classic-inventory.js'});
 for(const file of gameFiles.filter(p=>p.endsWith('.css'))){
  for(const m of read(file).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)){
   const url=m[1].trim();
   if(/^(data:|https?:|#)/.test(url))continue;
   assert(exists(path.join(path.dirname(file),url.split(/[?#]/)[0])),file+' missing CSS URL '+url);
  }
 }
 for(const file of gameFiles.filter(p=>p.endsWith('.md'))){
  for(const m of read(file).matchAll(/\]\(([^)\s]+)\)/g)){
   const url=m[1];if(/^(https?:|#|mailto:)/.test(url))continue;
   assert(exists(path.join(path.dirname(file),url.split(/[?#]/)[0])),file+' missing documentation link '+url);
  }
 }
 // Existing ORG-01 covers runtime require resolution and seeded classic/CommonJS parity;
 // ORG-03 covers the pre-extraction model fingerprint. Do not duplicate those fixtures.
 console.log('ORG-05: '+result.scripts+' unique classic scripts, '+result.cache+' exact precache URLs, scope, storage keys, shell, CSS and documentation references passed.');
}
