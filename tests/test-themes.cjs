'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../core/appearance.js'),{palette,render}=require('../core/theme-palette-renderer.cjs'),{routes}=require('../core/navigation-registry.cjs'),nav=require('../core/navigation-renderer.cjs');
const {relativeLink}=require('../core/portal-paths.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
assert.deepEqual(Object.keys(A.themes),['classic',...Object.keys(palette.themes)]);
assert.equal(read('core/themes.css'),render());
assert(!render().includes('html[data-nexus-theme="classic"]'));
const storage=new Map([['game-save','keep'],['gps-skin','keep']]),host={localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}};
assert.deepEqual(A.read(host),A.defaults());assert.equal(A.effective(A.defaults(),true),'classic');
const s={version:1,theme:'midnight',homeTheme:'light',density:'compact',width:'wide',hidden:['news','invalid','news']};
assert.equal(A.save(host,s).ok,true);assert.deepEqual(A.read(host).hidden,['news']);assert.equal(A.effective(A.read(host),false),'midnight');assert.equal(A.effective(A.read(host),true),'light');
const attrs=new Set(),el={dataset:{},setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k)};
A.apply(el,A.read(host),true);assert.equal(el.dataset.nexusTheme,'light');assert.equal(el.dataset.nexusHomeDensity,'compact');assert(attrs.has('data-nexus-hide-news'));
A.apply(el,A.read(host),false);assert.equal(el.dataset.nexusTheme,'midnight');assert(!('nexusHomeDensity' in el.dataset));assert(!attrs.has('data-nexus-hide-news'));
assert.equal(A.reset(host).ok,true);A.apply(el,A.read(host),true);assert.deepEqual(el.dataset,{});assert.equal(attrs.size,0);assert.equal(storage.get('game-save'),'keep');assert.equal(storage.get('gps-skin'),'keep');
const bad={get localStorage(){throw Error('blocked')}};assert.deepEqual(A.read(bad),A.defaults());assert.equal(A.save(bad,s).ok,false);assert.equal(A.reset(bad).ok,false);
assert.deepEqual(A.normalize({version:1,theme:'bad',homeTheme:'bad',density:'bad',width:'bad',hidden:[42]}),A.defaults());
assert.deepEqual(A.normalize({version:2,theme:'light'}),A.defaults());
const cssFiles=new Set();
function inspect(css,file){for(const m of css.matchAll(/var\((--nexus-skin-[\w-]+),(#[0-9a-f]{3,8})\)/gi)){
 const a=palette.aliases[m[1]];assert(a,file+' missing palette alias '+m[1]);let h=m[2].slice(1).toLowerCase();if(h.length<=4)h=[...h].map(c=>c+c).join('');assert.equal(a.hex,h,file+' Classic fallback');
}}
for(const file of Object.keys(routes)){
 const h=read(file),boot=h.indexOf('<script src="'+relativeLink(file,'core/appearance.js?v=2')+'"></script>'),token=h.indexOf('href="'+relativeLink(file,'core/design-tokens.css?v=1')+'"'),theme=h.indexOf('href="'+relativeLink(file,'core/themes.css?v=1')+'"');
 assert(h.indexOf('<script src="'+relativeLink(file,'core/settings.js?v=1')+'"></script>')>=0&&h.indexOf('<script src="'+relativeLink(file,'core/settings.js?v=1')+'"></script>')<boot&&boot<token&&token<theme,file+' early settings and appearance assets');
 assert.equal(nav.renderPage(file,h),h,file+' nav');
 for(const m of h.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g))if(!/^https?:/.test(m[1]))cssFiles.add(path.posix.normalize(path.posix.join(path.posix.dirname(file),m[1].split('?')[0])));
 for(const m of h.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g))inspect(m[1],file);
}
for(const file of cssFiles)inspect(read(file),file);
const home=read('index.html');assert(home.includes('href="dev-options.html"')&&home.includes('data-nexus-page="home"'));
for(const k of Object.keys(A.widgets)){assert(home.includes('data-nexus-widget="'+k+'"'));assert(read('nexus-dashboard.css').includes('data-nexus-hide-'+k))}
const sw=read('kitchen-sw.js');for(const key of ['core/appearance.js?v=2','core/themes.css?v=1','portal-header.css?v=core05'])assert(sw.includes('"'+key+'"'));
assert(sw.includes('bens-kitchen-offline-v17')&&sw.includes('shell.slice(0,18)'));
assert(read('gps.html').includes('data-nexus-page="gps"'));
assert(read('gps/gps.css').includes('data-gps-skin=nexus-dark'));
console.log('Appearance defaults, independent homepage override, sanitized storage/reset, all portal links, palette aliases and offline precache verified');
