'use strict';
// Real browser checks against this checkout, never the owner's profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(file).pipe(res)}catch{res.writeHead(404);res.end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'allow'});
 // Local shell/interaction checks are deterministic and do not depend on external services.
 await context.route(url=>url.origin!==origin,route=>route.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);
 async function visit(file){errors.length=0;const response=await page.goto(origin+'/'+file,{waitUntil:'load',timeout:60000});assert(response&&response.ok(),file);assert.equal(await page.locator('.portal-nav a[aria-current]').count(),1,file+' main selection');}
 async function clean(label){assert.deepEqual(errors,[],label+' uncaught page errors');console.log('PASS '+label)}
 async function branches(expected){await page.waitForFunction(n=>document.querySelectorAll('nav[data-nexus-path-ready]').length===n,expected);const check=await page.evaluate(()=>[...document.querySelectorAll('nav[data-nexus-path-ready]')].every(n=>getComputedStyle(n).borderTopStyle==='solid'&&getComputedStyle(n,'::before').content!=='none'));assert(check,'desktop branch bubble')}
 async function tab(id,pane){await page.locator(id).click();assert.equal(await page.locator(id).getAttribute('aria-selected'),'true');assert(await page.locator(pane).isVisible());}

 async function assetGrid(){
  await page.locator('#asset-family-nav [data-family="scenery"]').click();await page.locator('#asset-type').selectOption('oak');
  await page.locator('#asset-settings-tabs [data-settings-tab="canopy"]').waitFor();
  const grid=await page.locator('#asset-settings-tabs').evaluate(n=>{const bounds=n.getBoundingClientRect(),buttons=[...n.querySelectorAll('button')],boxes=buttons.map(b=>b.getBoundingClientRect()),rows=new Set(boxes.map(b=>Math.round(b.top)));return {count:boxes.length,rows:rows.size,visible:boxes.every(b=>b.left>=bounds.left-1&&b.right<=bounds.right+1&&b.top>=bounds.top-1&&b.bottom<=bounds.bottom+1),scroll:n.scrollWidth-n.clientWidth}});
  assert(grid.count>5,'oak must exercise multiple icon rows');assert.equal(grid.rows,Math.ceil(grid.count/5),'five icons per row');assert(grid.rows>=2&&grid.visible&&grid.scroll<=1,'all category icons must be visible without horizontal scrolling');
  const canopy=page.locator('#asset-settings-tabs [data-settings-tab="canopy"]');await canopy.click();assert.equal(await canopy.getAttribute('aria-pressed'),'true');assert(await page.locator('#asset-pane-canopy').isVisible());assert(await page.locator('#asset-reset').isVisible());
 }
 await visit('index.html');assert.equal(await page.locator('.launch a').count(),7);await clean('Home dashboard');
 await visit('dev-options.html');await tab('#dev-tab-performance','#performance-panel');await tab('#dev-tab-backup','#settings-panel');await tab('#dev-tab-appearance','#appearance-panel');
 await page.evaluate(()=>{NexusSettings.save(window,'appearance',{...NexusSettings.defaults('appearance'),theme:'midnight'});localStorage.setItem('nexus-smoke-unrelated','keep')});
 await visit('arcade.html');await branches(1);assert.equal(await page.locator('html').getAttribute('data-nexus-theme'),'midnight');await clean('Dev Options, theme persistence and Arcade navigation');
 await visit('creation-dungeon.html');await branches(2);await tab('#dun-tab-rooms','#dun-pane-rooms');await page.locator('#dun-tab-rooms').press('ArrowRight');assert.equal(await page.locator('#dun-tab-corridors').getAttribute('aria-selected'),'true');await clean('Dungeon compact tabs and keyboard');
 await visit('creation-assets.html');await branches(2);await page.locator('#asset-settings-tabs button').first().waitFor();const button=page.locator('#asset-settings-tabs button').first();assert(await button.getAttribute('title'));await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');await assetGrid();await clean('Asset Tools shared desktop path, generated icon controls and wrapped grid');
 await visit('creation-units.html');await branches(2);await tab('#sim-tab-move','#sim-pane-move');await clean('Unit Simulation Studio compact categories');
 await visit('nexus-roadmap.html');await page.locator('[data-road-expand]').click();assert.equal(await page.locator('details.road-phase[open]').count(),await page.locator('details.road-phase').count());await page.locator('[data-road-collapse]').click();assert.equal(await page.locator('details.road-phase[open]').count(),0);await clean('Shared roadmap controls');
 await visit('recipes.html');await branches(1);await page.locator('#groceryTab').click();assert(await page.locator('#groceryView').isVisible());assert(page.url().endsWith('#groceries'));await page.locator('#recipeTab').click();assert(await page.locator('#recipeView').isVisible());await page.goBack();await page.locator('#groceryView').waitFor();assert.equal(await page.locator('#groceryTab').getAttribute('aria-current'),'page');await clean('Recipes same-document navigation and back history');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});await context.setOffline(true);await page.reload({waitUntil:'load',timeout:30000});await page.locator('#groceryView').waitFor();assert.equal(await page.locator('#groceryTab').getAttribute('aria-current'),'page');await page.locator('#recipeTab').click();assert(await page.locator('#recipeView').isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('nexus-smoke-unrelated')),'keep');await clean('Installed kitchen offline reload and unrelated storage preserved');await context.setOffline(false);
 await page.setViewportSize({width:390,height:844});await visit('creation-dungeon.html');await page.waitForFunction(()=>!document.querySelector('[data-nexus-path-ready]'));await tab('#dun-tab-theme','#dun-pane-theme');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile horizontal overflow');await clean('Phone navigation and category controls');
 await visit('creation-assets.html');await assetGrid();await clean('Phone Asset Tools icon grid');
 await visit('dev-options.html');await tab('#dev-tab-performance','#performance-panel');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile Dev Options overflow');await clean('Phone Dev Options');
 await context.close();
 // A separate no-JS profile confirms that portal links are real static HTML.
 const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:900}});const staticPage=await staticContext.newPage();await staticPage.goto(origin+'/index.html');assert.equal(await staticPage.locator('.launch a').count(),7);assert.equal(await staticPage.locator('.portal-nav a').count(),7);await staticContext.close();
 console.log('Browser smoke suite passed: local Chromium only; external feeds, live Pages deployment, GPS permissions and native engines are not covered.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
