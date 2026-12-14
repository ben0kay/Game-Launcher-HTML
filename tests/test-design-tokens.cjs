'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {routes}=require('../core/navigation-registry.cjs'),{renderPage}=require('../core/navigation-renderer.cjs');
const {relativeLink}=require('../core/portal-paths.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const tokenCSS=read('core/design-tokens.css');
const tokens=new Map([...tokenCSS.matchAll(/(--nexus-[\w-]+):([^;]+);/g)].map(m=>[m[1],m[2]]));
assert(tokens.size>=40);
const cssFiles=new Set();
function inspect(css,label){
 for(const m of css.matchAll(/var\((--nexus-[\w-]+)\s*,/g)){
  if(m[1].startsWith('--nexus-page-')||m[1].startsWith('--nexus-skin-'))continue; // skin aliases are checked by test-themes.cjs
  assert(tokens.has(m[1]),label+' unknown token '+m[1]);
  // Parse the fallback including nested functions; it must equal the shared Classic default.
  let start=m.index+m[0].length,i=start,depth=0;
  for(;i<css.length;i++){const ch=css[i];if(ch==='(')depth++;if(ch===')'){if(depth===0)break;depth--}}
  assert(i<css.length,label+' unclosed variable');
  assert.equal(css.slice(start,i),tokens.get(m[1]),label+' mismatched fallback '+m[1]);
 }
}
for(const file of Object.keys(routes)){
 const link='href="'+relativeLink(file,'core/design-tokens.css?v=1')+'"',html=read(file);assert.equal(html.split(link).length,2,file+' token link');
 const first=html.indexOf(link),styleIndex=html.search(/<style\b/);
 assert(styleIndex<0||first<styleIndex,file+' tokens must precede inline CSS');
 assert.equal(renderPage(file,html),html,file+' navigation changed');
 for(const m of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)){
  const href=m[1];if(/^https?:/.test(href)||href===relativeLink(file,'core/design-tokens.css?v=1'))continue;
  assert(first<m.index,file+' tokens must precede feature CSS');
  cssFiles.add(path.posix.normalize(path.posix.join(path.posix.dirname(file),href.split('?')[0])));
 }
 for(const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g))inspect(m[1],file);
}
for(const file of cssFiles)inspect(read(file),file);
assert(read('watchlist/watchlist.css').includes('--nexus-color-accent-watchlist,#c4b5fd'));
assert(read('news/station.css').includes('--nexus-color-panel-news,#121c2b'));
assert(read('gps/gps.css').includes('data-gps-skin=nexus-dark'));
const recipes=read('recipes.html'),sw=read('kitchen-sw.js');
for(const m of recipes.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g))assert(sw.includes('"'+m[1]+'"'),m[1]+' missing from offline shell');
assert(sw.includes('bens-kitchen-offline-v17')&&sw.includes('shell.slice(0,18)'));
console.log('Shared design tokens, original fallback values, override hooks, all registered pages, navigation and kitchen precache verified');
