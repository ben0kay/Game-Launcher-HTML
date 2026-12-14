'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {createFixture,root}=require('./helpers/org-03-fixture.cjs');
const fixture=createFixture(),prefixes=['/Nexus/','/Game-Launcher-HTML/','/deeper/arbitrary/project/','/'];
const baseline='e60f7fc53abe8abd99969f6ce3e4e345e6df71d7';
const prior=new Map(['recipes.html','kitchen-sw.js','core/performance.js','core/applications.js','nexus-history.js'].map(file=>[
 file,execFileSync('git',['show',baseline+':'+file],{cwd:root})
]));
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml',
 '.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
let upgraded=false;
const misses=[];
const approvedKitchenLinks=[{href:'deals/index.html',label:'Deals',current:null}];
const kitchenLinks=page=>page.locator('.portal-nav a').evaluateAll(links=>links.map(a=>({
 href:a.getAttribute('href'),label:a.textContent.trim(),current:a.getAttribute('aria-current')
})));
async function headerScreenshot(page){
 await page.evaluate(async()=>{await document.fonts.ready});
 return page.locator('.portal-header').screenshot({animations:'disabled',caret:'hide'});
}
async function withoutApprovedKitchenLinks(page,fn){
 // Temporarily remove only approved additions in this disposable fixture, restoring actual nodes.
 const removed=await page.evaluateHandle(links=>links.map(({href})=>{
  const matches=[...document.querySelectorAll('.portal-nav a')].filter(a=>a.getAttribute('href')===href);
  if(matches.length!==1)throw Error('Expected one approved navigation addition: '+href);
  const node=matches[0],parent=node.parentNode,next=node.nextSibling;
  node.remove();return {node,parent,next};
 }),approvedKitchenLinks);
 try{return await fn()}finally{
  await removed.evaluate(entries=>{for(const {node,parent,next} of entries)parent.insertBefore(node,next)});
  await removed.dispose();
 }
}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 try{
  const kitchen=url.pathname.startsWith('/upgrade/');
  const prefix=kitchen?'/upgrade/':prefixes.find(prefix=>url.pathname.startsWith(prefix));
  let file=decodeURIComponent(url.pathname.slice(prefix.length));
  if(!file||file.endsWith('/'))file+='index.html';
  const directory=kitchen?root:fixture.directory;
  const target=path.resolve(directory,file);
  if(!target.startsWith(directory+path.sep))throw Error('Outside fixture');
  const priorQuery={
   'core/performance.js':'?v=1','core/applications.js':'?v=2','nexus-history.js':'?v=2'
  };
  const old=kitchen&&!upgraded&&prior.has(file)&&url.search===(priorQuery[file]||'');
  const body=old?prior.get(file):fs.readFileSync(target);
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});
  res.end(body);
 }catch{if(url.pathname!=='/favicon.ico')misses.push(url.pathname);res.writeHead(404);res.end()}
});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const requireCacheRestore=process.env.NEXUS_REQUIRE_BFCACHE==='1';
  browser=await chromium.launch({
   channel:requireCacheRestore?'chromium':undefined,
   executablePath:process.env.NEXUS_CHROMIUM||undefined,
   ignoreDefaultArgs:['--disable-back-forward-cache']
  });
  const staticContext=await browser.newContext({javaScriptEnabled:false});
  const page=await staticContext.newPage();
  const dungeon='games/creation-studio/dungeon/';
  for(const prefix of prefixes){
   for(const spelling of [dungeon,dungeon+'index.html']){
    await page.goto(origin+prefix+spelling+'?camera=1#details');
    assert.equal(await page.locator('.portal-brand').evaluate(a=>a.href),origin+prefix+'index.html');
    assert.equal(await page.locator('.studio-tabs a[aria-current]').evaluate(a=>a.href),origin+prefix+dungeon+'index.html');
    assert.equal(await page.locator('script[data-nexus-page]').count(),1);
    assert.equal(await page.locator('link[href*="portal-header.css"]').evaluate(link=>link.href),origin+prefix+'portal-header.css?v=core05');
    assert.equal(await page.locator('link[rel="icon"]').evaluate(link=>link.href),origin+prefix+'nexus-icon.svg');
    assert(await page.locator('.portal-header a').evaluateAll((links,base)=>links.every(a=>a.href.startsWith(base)),origin+prefix));
   }
   const css=await staticContext.request.get(origin+prefix+'core/navigation-path.css');
   assert.match(css.headers()['content-type'],/^text\/css/);
   assert((await css.body()).equals(fs.readFileSync(path.join(root,'core/navigation-path.css'))));
  }
  await page.goto(origin+'/Nexus/recipes.html');
  assert.equal(await page.locator('#groceryTab').evaluate(a=>a.href),origin+'/Nexus/recipes.html#groceries');
  await page.goto(pathToFileURL(path.join(fixture.directory,dungeon,'index.html')).href);
  assert.equal(await page.locator('.portal-brand').evaluate(a=>a.href),pathToFileURL(path.join(fixture.directory,'index.html')).href);
  await staticContext.close();
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  const live=await context.newPage(),base=origin+'/deeper/arbitrary/project/',history='nexus-recent-pages-v1',perf='nexus-performance-session-v1';
  const errors=[];
  live.on('pageerror',error=>errors.push(error.message));
  await live.addInitScript(()=>{
   addEventListener('pageshow',event=>{window.restored=event.persisted});
  });
  await live.goto(base+dungeon);
  await live.evaluate(({history,perf})=>{
   localStorage.setItem(history,JSON.stringify([{path:'gps.html',time:11},{path:'creation-dungeon.html',time:9},{path:'https://other.test/',time:20}]));
   sessionStorage.setItem(perf,JSON.stringify([{page:'gps.html',at:10}]));
  },{history,perf});
  await live.reload();
  await live.waitForFunction(key=>JSON.parse(sessionStorage.getItem(key)||'[]').some(s=>s.page==='creation-dungeon.html'),perf);
  assert.deepEqual(await live.evaluate(key=>JSON.parse(localStorage.getItem(key)).map(e=>e.path),history),['creation-dungeon.html','gps.html']);
  for(const width of [1440,390]){
   await live.setViewportSize({width,height:900});
   await live.goto(base+dungeon+'index.html');
   assert.equal(await live.evaluate(()=>NexusApps.byLocation(location.href).id),'dungeon');
   const home=live.locator('.portal-brand');
   await live.keyboard.press('Tab');
   assert(await home.evaluate(a=>document.activeElement===a));
   assert.equal(await live.locator('[data-nexus-path-group="studio"]').getAttribute('data-nexus-path-parent'),'games');
   // Clear the old pageshow marker before leaving the document.
   await live.evaluate(()=>{window.restored=undefined});
   await live.goto(base+'life-planner/');
   await live.waitForFunction(key=>JSON.parse(sessionStorage.getItem(key)||'[]').some(s=>s.page==='planner.html'),perf);
   // A BFCache restoration need not dispatch a fresh load event.
   await live.goBack({waitUntil:'commit'});
   await live.waitForURL(base+dungeon+'index.html',{waitUntil:'commit'});
   await live.waitForFunction(()=>typeof window.restored==='boolean');
   if(requireCacheRestore)assert.equal(await live.evaluate(()=>window.restored),true,'Chromium back-forward cache restore at '+width+'px');
   assert.equal(await live.evaluate(()=>NexusApps.byLocation(location.href).id),'dungeon');
  }
  const restoration=await live.evaluate(()=>({
   persisted:window.restored,
   reason:performance.getEntriesByType('navigation')[0]?.notRestoredReasons?.toJSON()
  }));
  console.log('Chromium back navigation',JSON.stringify(restoration));
  if(requireCacheRestore)assert.equal(restoration.persisted,true,'Chromium back-forward cache restore');
  await live.goto(base+'creation-dungeon.html?query=1#details');
  assert.equal(await live.evaluate(()=>NexusApps.byLocation(location.href).id),'dungeon');
  assert.equal(new URL(live.url()).search,'?query=1');
  assert.equal(new URL(live.url()).hash,'#details');

  await live.goto(origin+'/upgrade/dev-options.html');
  await live.locator('#dev-tab-performance').click();
  assert.match(await live.locator('#performance-samples').innerText(),/creation-dungeon\.html/);
  assert.match(await live.locator('#performance-samples').innerText(),/planner\.html/);
  const kitchen=await context.newPage(),entry=origin+'/upgrade/recipes.html';
  await kitchen.goto(entry);
  await kitchen.waitForFunction(()=>!!navigator.serviceWorker.controller);
  console.log('Kitchen v15 worker installed');
  const oldLinks=await kitchenLinks(kitchen);
  for(const {href} of approvedKitchenLinks)assert(!oldLinks.some(link=>link.href===href),'Approved addition must not exist in v15');
  const before=await headerScreenshot(kitchen);
  await context.setOffline(true);
  await kitchen.reload();
  assert(await kitchen.locator('#recipeTab').isVisible());
  await context.setOffline(false);
  console.log('Kitchen v15 offline reload passed');
  upgraded=true;
  await kitchen.evaluate(async()=>{(await navigator.serviceWorker.ready).update()});
  await kitchen.waitForFunction(async()=>{
   const keys=await caches.keys();
   return keys.some(key=>key.endsWith('bens-kitchen-offline-v18'))&&!keys.some(key=>key.endsWith('bens-kitchen-offline-v15'));
  });
  console.log('Kitchen v18 worker activated');
  await kitchen.reload();
  await kitchen.waitForFunction(()=>typeof NexusApps?.byLocation==='function');
  const newLinks=await kitchenLinks(kitchen);
  assert.deepEqual(newLinks,[...oldLinks,...approvedKitchenLinks],'Only reviewed navigation additions may differ from Kitchen v15');
  const normalized=await withoutApprovedKitchenLinks(kitchen,()=>headerScreenshot(kitchen));
  assert(normalized.equals(before),'Kitchen v15 header screenshot parity after isolating approved additions');
  const upgradedHeader=await headerScreenshot(kitchen);
  const freshContext=await browser.newContext({viewport:kitchen.viewportSize(),serviceWorkers:'block'});
  try{
   const fresh=await freshContext.newPage();
   await fresh.goto(entry);
   await fresh.waitForFunction(()=>typeof NexusApps?.byLocation==='function');
   assert.deepEqual(await kitchenLinks(fresh),newLinks,'Fresh and upgraded Kitchen navigation');
   assert((await headerScreenshot(fresh)).equals(upgradedHeader),'Fresh and upgraded Kitchen header screenshot parity');
  }finally{await freshContext.close()}
  console.log('Kitchen historical and fresh header parity passed');
  await context.setOffline(true);
  await kitchen.reload();
  assert(await kitchen.locator('#recipeTab').isVisible());
  assert.equal(await kitchen.evaluate(()=>NexusApps.byLocation(location.href).id),'recipes');
  assert.deepEqual(await kitchenLinks(kitchen),newLinks,'Offline upgraded Kitchen navigation');
  assert((await headerScreenshot(kitchen)).equals(upgradedHeader),'Online and offline upgraded Kitchen header screenshot parity');
  const legacyResponse=await kitchen.evaluate(async()=>{const response=await fetch('core/applications.js?v=2');return [response.status,(await response.text()).includes('byLocation')]});
  assert.deepEqual(legacyResponse,[200,true]);
  await context.setOffline(false);
  for(const asset of ['core/applications.js','nexus-history.js']){
   const mixed=await browser.newContext({serviceWorkers:'block'});
   await mixed.route('**/'+asset+'?v=3',route=>route.fulfill({contentType:'text/javascript',body:prior.get(asset)}));
   const tab=await mixed.newPage();
   await tab.addInitScript(key=>localStorage.setItem(key,JSON.stringify([{path:'gps.html',time:10}])),history);
   await tab.goto(entry);
   assert.deepEqual(await tab.evaluate(key=>JSON.parse(localStorage.getItem(key)).map(e=>e.path),history),['recipes.html','gps.html']);
   await mixed.close();
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(misses,[]);
  console.log('ORG-03 Chromium prefixes, file links, desktop/mobile, history, diagnostics and v15 → v18 Kitchen upgrade passed');
 }finally{
  await browser?.close();server.close();fixture.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1});
