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
 // Title motion must work after explicit opt-in even when the OS requests reduced motion.
 const parkContext=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce',serviceWorkers:'block'});
 await parkContext.route(url=>url.origin!==origin,route=>route.abort());
 const parkPage=await parkContext.newPage(),parkErrors=[];
 parkPage.on('pageerror',e=>parkErrors.push(e.message));
 await parkPage.goto(origin+'/games/gpt-theme-park/index.html',{waitUntil:'load',timeout:60000});
 assert.deepEqual(parkErrors,[],'Theme Park initial script errors');
 await parkPage.waitForFunction(()=>typeof ParkScene!=='undefined'&&ParkScene.available);
 async function verifyGuide(button,label){
  const modal=parkPage.locator('#guide-dialog');
  await parkPage.locator(button).click();
  await modal.waitFor({state:'visible',timeout:15000});
  for(const tabId of ['thoughts','buildings','tags','mechanics','controls','assets','milestones']){
   await modal.locator('#guide-tab-'+tabId).click();
   assert(await modal.locator('#guide-panel-'+tabId).isVisible(),label+' '+tabId);
  }
  await modal.locator('#guide-tab-mechanics').click();
  await modal.locator('#guide-panel-mechanics-topic-park-tab').click();
  assert(await modal.locator('#guide-panel-mechanics-topic-park').getByText('Land & demolition',{exact:true}).isVisible());
  await modal.locator('#guide-panel-mechanics-topic-operations-tab').click();
  assert(await modal.locator('#guide-panel-mechanics-topic-operations').getByText('Ride Prestige',{exact:true}).isVisible());
  await modal.locator('#guide-tab-thoughts').click();
  await modal.locator('#guide-panel-thoughts-topic-queues-tab').click();
  assert(await modal.getByRole('heading',{name:'Queue tolerance by Prestige',exact:true}).isVisible());
  await modal.locator('#guide-panel-thoughts-topic-visits-tab').click();
  assert(await modal.getByRole('heading',{name:'Car arrival opportunity interval',exact:true}).isVisible());
  await modal.locator('#guide-done').click();
  assert(!await modal.isVisible());
  assert.deepEqual(parkErrors,[],label+' uncaught page errors');
  console.log('PASS '+label+' Guide opening, tabs, charts and close');
 }
 // An actual rendering exception must leave the modal usable, and a retry
 // must restore all Guide tabs instead of preserving partially moved mounts.
 await parkPage.evaluate(()=>{
  const original=ParkGuide.render;
  ParkGuide.render=function(root,...args){
   ParkGuide.render=original;
   root.querySelector('#guide-panel-thoughts').replaceChildren(document.createElement('span'));
   throw Error('Injected Guide render failure');
  };
 });
 await parkPage.locator('#title-guide').click();
 const guideModal=parkPage.locator('#guide-dialog'),guideStatus=guideModal.locator('#guide-render-status');
 await guideModal.waitFor({state:'visible'});
 assert(await guideStatus.isVisible());
 assert((await guideStatus.textContent()).includes('Injected Guide render failure'));
 await guideModal.locator('#guide-done').click();
 assert(!await guideModal.isVisible());
 await verifyGuide('#title-guide','Theme Park title');
 assert(!await guideStatus.isVisible(),'reopening clears recovered diagnostic');
 console.log('PASS Guide render exception recovery');
 await parkPage.evaluate(()=>{
  window.titleFrames=[];
  const draw=ParkScene.draw;
  ParkScene.draw=function(...args){
   const triangles=draw.apply(this,args);
   if(args[0]){window.titleFrames.push({phase:args[1],enabled:args[8],triangles});if(window.titleFrames.length>120)window.titleFrames.shift()}
   return triangles;
  };
 });
 async function setMenuMotion(value){
  await parkPage.locator('#title-settings').click();
  await parkPage.locator('#settings-tab-motion').click();
  await parkPage.locator('#menu-motion').setChecked(value);
  await parkPage.locator('#done-settings').click();
 }
 await parkPage.locator('#title-settings').click();
 await parkPage.locator('#settings-tab-motion').click();
 assert.equal(await parkPage.locator('#menu-motion').isChecked(),false);
 await parkPage.locator('#menu-motion').check();
 await parkPage.locator('#done-settings').click();
 const waitMotion=()=>parkPage.waitForFunction(()=>{const f=window.titleFrames.filter(x=>x.enabled&&x.triangles>0);return f.length>=4&&f.at(-1).phase!==f[0].phase},null,{timeout:20000});
 await waitMotion();
 const first=await parkPage.locator('#world').screenshot();
 await parkPage.waitForTimeout(800);
 const second=await parkPage.locator('#world').screenshot();
 assert(!first.equals(second),'actual title canvas changes when animated');
 await setMenuMotion(false);
 await parkPage.waitForTimeout(200);
 await parkPage.evaluate(()=>{window.titleFrames=[]});
 await parkPage.waitForTimeout(350);
 assert.equal(await parkPage.evaluate(()=>window.titleFrames.length),0,'disabled title stops redraws');
 await parkPage.setViewportSize({width:390,height:844});
 await setMenuMotion(true);
 await waitMotion();
 assert.deepEqual(parkErrors,[],'Theme Park menu uncaught page errors');
 console.log('PASS Theme Park title animation opt-in, stop, resume and portrait redraw');
 await parkPage.setViewportSize({width:1280,height:800});
 await setMenuMotion(false);
 await parkPage.locator('#new-park').click();
 await parkPage.locator('#park-screen').waitFor({state:'visible'});
 assert(!await parkPage.locator('#title-screen').isVisible(),'New Park leaves the title screen');
 assert.deepEqual(parkErrors,[],'New Park startup errors');
 console.log('PASS Theme Park New Park startup');
 await verifyGuide('#park-guide-button','Theme Park in-game');
 // OPS-04K: exercise actual marker hit-testing and the shared native modal
 // with a deterministic saved critical incident in a disposable browser.
 await parkPage.evaluate(()=>{
  const p=ParkModel.defaults(),point=(x,z)=>({x,z});
  const b=ParkModel.place(p,'carousel',14,24).build;
  if(!b||!ParkModel.placeQueue(p,point(14,28),point(14,32)).ok||
     !ParkModel.placeQueue(p,point(14,32),point(18,32)).ok||
     !ParkModel.placePaths(p,'plaza',point(19,28),point(19,39)).ok||
     !ParkModel.placePaths(p,'plaza',point(17,28),point(19,28)).ok)throw Error('Repair fixture layout');
  p.minutes=b.completesAt;ParkModel.finishConstruction(p.builds,p.minutes);p.speed=0;
  ParkModel.setDownReason(b,'breakdown',true,p,null,'critical_breakdown');
  if(!ParkModel.saveMap(localStorage,'OPS-04K repair smoke',p).ok)throw Error('Repair fixture save');
 });
 await parkPage.reload({waitUntil:'load'});
 await parkPage.locator('#continue').click();await parkPage.locator('#load-form button[type=submit]').click();
 await parkPage.locator('#park-screen').waitFor({state:'visible'});
 const repairMarker=parkPage.locator('.critical-repair-warning'),repairDialog=parkPage.locator('#assignment-prompt-dialog');
 await repairMarker.waitFor({state:'visible'});
 await repairMarker.click();
 assert(await repairDialog.isVisible());assert.equal(await repairDialog.locator('h2').textContent(),'Critical Breakdown');
 assert((await repairDialog.textContent()).includes('3 mechanics'));
 await repairDialog.locator('#assignment-prompt-no').click();
 assert(!await repairDialog.isVisible());await repairMarker.waitFor({state:'visible'});
 await repairMarker.click();await parkPage.keyboard.press('Escape');
 assert(!await repairDialog.isVisible());await repairMarker.waitFor({state:'visible'});
 await parkPage.setViewportSize({width:390,height:844});
 await parkPage.evaluate(()=>{ParkScene.focusAt(32,52,false);window.dispatchEvent(new Event('resize'));});
 await repairMarker.waitFor({state:'visible'});
 await repairMarker.click();
 const modalBounds=await repairDialog.boundingBox();assert(modalBounds.x>=0&&modalBounds.x+modalBounds.width<=391,'portrait dialog fits viewport');
 await repairDialog.locator('#assignment-prompt-yes').click();
 assert(!await repairDialog.isVisible());await repairMarker.waitFor({state:'detached'});
 assert.deepEqual(parkErrors,[],'repair marker and modal uncaught page errors');
 console.log('PASS OPS-04K real Chromium marker, defer, Escape, portrait approval and warning removal');
 // Restore the original independent Lab fixture's empty storage.
 await parkPage.evaluate(()=>localStorage.clear());
 await parkPage.setViewportSize({width:1280,height:800});

 await parkPage.evaluate(()=>{
  const p=ParkModel.defaults(),point=(x,z)=>({x,z});
  if(!ParkModel.placePaths(p,'plaza',point(16,37),point(22,37)).ok||!ParkModel.placePaths(p,'garden',point(19,38),point(19,39)).ok)throw Error('Lab fixture paths');
  const b=ParkModel.place(p,'balloon_shop',16,35,0).build;if(!b)throw Error('Lab fixture shop');
  p.minutes=b.completesAt;ParkModel.finishConstruction(p.builds,p.minutes);p.speed=0;
  if(!ParkModel.saveMap(localStorage,'Visitor Lab smoke',p).ok)throw Error('Lab fixture save');
 });
 await parkPage.reload({waitUntil:'load'});
 await parkPage.locator('#continue').click();await parkPage.locator('#load-form button[type=submit]').click();
 await parkPage.locator('#park-debug').waitFor({state:'visible'});
 const debugPanel=parkPage.locator('#park-debug'),debugTab=name=>debugPanel.getByRole('tab',{name,exact:true});
 const compact=await debugPanel.boundingBox(),hudBefore=await parkPage.locator('#park-performance').boundingBox();
 await debugTab('Visitors').click();
 assert((await debugPanel.boundingBox()).width>compact.width*2,'lab expands only the debug panel');
 const lab=debugPanel.locator('.visitor-lab');
 assert(await lab.getByRole('heading',{name:'Visitor Behaviour Lab'}).isVisible());
 assert.equal(await lab.locator('.lab-table tbody tr').count(),9);
 const shopping=lab.locator('.lab-fill[data-channel="shopping"]');
 assert(parseFloat(await shopping.evaluate(n=>n.style.width))>0);
 await lab.getByRole('tab',{name:'Channels',exact:true}).click();
 const shoppingSlider=lab.locator('label.lab-slider').filter({hasText:'Shopping'}).filter({hasNotText:'preference curve'}).locator('input');
 await shoppingSlider.fill('0');
 assert.equal(parseFloat(await shopping.evaluate(n=>n.style.width)),0);
 assert(await lab.getByRole('button',{name:'Apply to current park'}).isEnabled());
 await lab.getByRole('button',{name:'Apply to current park'}).click();
 assert(await lab.getByRole('button',{name:'Apply to current park'}).isDisabled());
 await debugTab('Profiler').click();
 assert.equal(Math.round((await debugPanel.boundingBox()).width),Math.round(compact.width));
 assert.deepEqual(await parkPage.locator('#park-performance').boundingBox(),hudBefore,'normal HUD layout unchanged');
 await debugTab('Cheats').click();
 await debugPanel.getByRole('button',{name:'+500',exact:true}).click();
 await parkPage.locator('[data-speed="4"]').click();
 await parkPage.waitForFunction(()=>/\d+ \/ 500 spawned/.test(document.getElementById('park-debug').textContent)&&!/Starting · 0 \/ 500 spawned/.test(document.getElementById('park-debug').textContent),null,{timeout:20000});
 await debugPanel.getByRole('button',{name:'Cancel arrivals'}).click();
 await parkPage.locator('[data-speed="0"]').click();
 await debugTab('Visitors').click();assert.equal(parseFloat(await shopping.evaluate(n=>n.style.width)),0);
 await debugTab('Cheats').click();
 await parkPage.setViewportSize({width:390,height:844});assert(!await debugPanel.isVisible(),'desktop debug remains hidden in portrait');
 assert.deepEqual(parkErrors,[],'Theme Park gameplay and Visitor Lab uncaught page errors');
 await parkContext.close();console.log('PASS Theme Park saved park, Visitor Lab sliders/apply, compact debug restore, arrivals and portrait visibility');
 await visit('index.html');assert.equal(await page.locator('.launch a').count(),7);await clean('Home dashboard');
 await visit('home/web-explorer/index.html');
 const webCount=await page.locator('.web-card').count();assert(webCount>=16,'curated Web Explorer cards');
 await page.locator('#web-search').fill('CamSphere');assert.equal(await page.locator('.web-card').count(),1);
 assert.equal(await page.locator('.web-card .web-link').first().getAttribute('href'),'https://camsphere.live/');
 await page.locator('#web-search').fill('');
 const webTracks=()=>page.locator('#web-grid').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length);
 assert((await webTracks())>=3,'desktop grid retains multiple columns');
 await page.setViewportSize({width:390,height:844});assert.equal(await webTracks(),2,'two phone card columns');
 assert(await page.locator('.web-card .web-actions .web-link').first().isVisible());
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'phone Web Explorer overflow');
 await page.locator('#web-layout').selectOption('compact');assert.equal(await webTracks(),2);
 await page.setViewportSize({width:480,height:844});assert.equal(await webTracks(),3,'compact mode wider phone columns');
 await page.locator('#web-layout').selectOption('cards');await page.setViewportSize({width:1440,height:900});await clean('Web Explorer real-world catalogue and responsive cards');
 await visit('dev-options.html');await tab('#dev-tab-performance','#performance-panel');await tab('#dev-tab-backup','#settings-panel');await tab('#dev-tab-appearance','#appearance-panel');
 await page.evaluate(()=>{NexusSettings.save(window,'appearance',{...NexusSettings.defaults('appearance'),theme:'midnight'});localStorage.setItem('nexus-smoke-unrelated','keep')});
 await visit('arcade.html');await branches(1);assert.equal(await page.locator('html').getAttribute('data-nexus-theme'),'midnight');await clean('Dev Options, theme persistence and Arcade navigation');
 const platform=id=>page.locator('#platform-filters [data-platform-filter="'+id+'"]'),cards=page.locator('#grid .card');
 const allCount=await cards.count();
 await platform('gpt').click();assert.equal(await platform('gpt').getAttribute('aria-pressed'),'true');
 const gptCount=await cards.count();assert(gptCount>=3);assert.equal(await page.locator('#grid .card[data-platform="gpt"]').count(),gptCount);
 await page.locator('#developer-toggle').click();
 const park=page.locator('#grid [data-game-id="gpt-theme-park"]');
 if(await park.locator('details.dev-fold').count())await park.locator('details.dev-fold summary').click();
 assert(await park.getByRole('link',{name:/Source code on GitHub/}).isVisible());
 assert.equal(await park.getByRole('link',{name:/Edit in Perchance/}).count(),0);
 await platform('perchance').click();assert((await cards.count())>0);assert.equal(await page.locator('#grid .card[data-platform="gpt"]').count(),0);
 await page.locator('#developer-toggle').click();
 await platform('all').click();assert.equal(await cards.count(),allCount);
 await page.setViewportSize({width:390,height:844});await platform('gpt').click();assert.equal(await cards.count(),gptCount);
 assert(await platform('perchance').isVisible());await platform('all').click();await page.setViewportSize({width:1440,height:900});
 await clean('Arcade platform collections and platform-specific developer tools');
 await visit('creation-dungeon.html');await branches(2);await tab('#dun-tab-rooms','#dun-pane-rooms');await page.locator('#dun-tab-rooms').press('ArrowRight');assert.equal(await page.locator('#dun-tab-corridors').getAttribute('aria-selected'),'true');await clean('Dungeon compact tabs and keyboard');
 await page.locator('#dun-view-3d').click();await page.waitForFunction(()=>document.getElementById('dun-gl').dataset.rendered==='true');assert(await page.locator('#dun-gl').isVisible());assert((await page.locator('#dun-mesh-info').textContent()).includes('triangles'));await tab('#dun-tab-architecture','#dun-pane-architecture');await page.locator('#dun-cutaway').uncheck();await page.locator('#dun-roof').check();await page.locator('#dun-orbit-right').click();await page.locator('[data-dun-view="plan"]').click();assert(await page.locator('#dun-canvas').isVisible());await page.locator('#dun-view-3d').click();await clean('Dungeon 3D WebGL, architectural controls and 2D switching');
 await visit('creation-city.html');await branches(2);assert.equal(await page.locator('.studio-tabs a[aria-current]').getAttribute('href'),'creation-city.html');
 assert(await page.getByRole('heading',{name:'City Generator',exact:true}).isVisible());
 await page.waitForFunction(()=>document.getElementById('city-canvas').dataset.rendered==='true'&&!document.getElementById('city-generate').disabled);
 const citySignature=await page.locator('#city-stat-signature').textContent();assert(/^[a-f0-9]{8}$/.test(citySignature));
 await tab('#city-tab-roads','#city-pane-roads');await page.locator('#city-generate').click();await page.waitForFunction(()=>!document.getElementById('city-generate').disabled);assert.equal(await page.locator('#city-stat-signature').textContent(),citySignature);
 await page.locator('#city-seed').fill('city-smoke-other');await page.locator('#city-generate').click();await page.waitForFunction(()=>!document.getElementById('city-generate').disabled);assert.notEqual(await page.locator('#city-stat-signature').textContent(),citySignature);
 await page.locator('#city-preset').selectOption('downtown');await page.waitForFunction(()=>document.getElementById('city-status').textContent.startsWith('Generated 1200 × 1200 m'));
 await tab('#city-tab-layout','#city-pane-layout');await page.locator('[data-city-size="500"]').click();await page.waitForFunction(()=>document.getElementById('city-status').textContent.startsWith('Generated 500 × 500 m'));
 await page.locator('#city-width').fill('800');await page.waitForFunction(()=>document.getElementById('city-status').textContent.startsWith('Generated 800 × 500 m'));
 await page.locator('#city-auto').uncheck();const beforeManual=await page.locator('#city-stat-size').textContent();await page.locator('#city-depth').fill('900');assert.equal(await page.locator('#city-stat-size').textContent(),beforeManual);await page.locator('#city-generate').click();await page.waitForFunction(()=>document.getElementById('city-status').textContent.startsWith('Generated 800 × 900 m'));
 await page.locator('#city-auto').check();await page.waitForFunction(()=>document.getElementById('city-status').textContent.startsWith('Generated 800 × 900 m'));
 await page.locator('#city-plus').click();await page.waitForFunction(()=>document.getElementById('city-zoom-label').textContent==='130%');await page.locator('#city-fit').click();await page.waitForFunction(()=>document.getElementById('city-zoom-label').textContent==='100%');
 await tab('#city-tab-roads','#city-pane-roads');
 for(const layout of ['radial','grid','organic','hybrid']){await page.locator('#city-layout').selectOption(layout);await page.waitForFunction(l=>document.getElementById('city-canvas').dataset.layout===l&&!document.getElementById('city-generate').disabled,layout);assert.equal(await page.locator('#city-stat-connected').textContent(),'Connected');}
 await tab('#city-tab-display','#city-pane-display');await page.locator('#city-palette').selectOption('blueprint');
 await page.locator('#city-hierarchyView').uncheck();await page.locator('#city-hierarchyView').check();

 await page.locator('.studio-hero .studio-link').first().click();assert(page.url().endsWith('/creation-city-roadmap.html'));
 assert.equal(await page.locator('.road-phase').count(),12);assert.equal(await page.locator('[data-road-stat="planned"]').textContent(),'10');
 await page.locator('[data-road-expand]').click();assert.equal(await page.locator('.road-phase[open]').count(),12);
 await clean('City Generator seeded generation, camera, tabs and roadmap');
 await visit('creation-fantasy.html');await branches(2);await page.waitForFunction(()=>document.getElementById('fm-canvas').dataset.rendered==='true');await tab('#fm-tab-coast','#fm-pane-coast');await tab('#fm-tab-world','#fm-pane-world');await page.locator('#fm-preset').selectOption('archipelago');await page.locator('#fm-generate').click();await page.waitForFunction(()=>!document.getElementById('fm-generate').disabled&&document.getElementById('fm-stat-land').textContent==='29.0%');await page.locator('[data-fm-view="regions"]').click();await page.locator('#fm-plus').click();await tab('#fm-tab-geography','#fm-pane-geography');await tab('#fm-tab-water','#fm-pane-water');await tab('#fm-tab-climate','#fm-pane-climate');await page.locator('#fm-warmth').fill('75');await page.locator('#fm-generate').click();await page.waitForFunction(()=>!document.getElementById('fm-generate').disabled);assert((await page.locator('#fm-geo-stats').textContent()).includes('river cells'));await page.locator('[data-fm-view="biomes"]').click();assert(await page.locator('#fm-legend span').count()===12);await page.locator('[data-fm-view="temperature"]').click();assert(await page.locator('#fm-legend span').count()===2);await page.locator('#fm-view-3d').click();await page.waitForFunction(()=>document.getElementById('fm-gl').dataset.rendered==='true');assert(await page.locator('#fm-gl').isVisible());await tab('#fm-tab-3d','#fm-pane-3d');await page.locator('#fm-height-scale').fill('150');await page.locator('#fm-quality').selectOption('high');await page.waitForFunction(()=>document.getElementById('fm-mesh-stats').textContent.includes('Full detail'));await page.locator('#fm-orbit-right').click();await page.locator('[data-fm-view="map"]').click();assert(await page.locator('#fm-canvas').isVisible());await clean('Fantasy Map Studio worker generation, geography, climate and 3D views');
 await visit('creation-assets.html');await branches(2);await page.locator('#asset-settings-tabs button').first().waitFor();const button=page.locator('#asset-settings-tabs button').first();assert(await button.getAttribute('title'));await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');await assetGrid();await clean('Asset Tools shared desktop path, generated icon controls and wrapped grid');
 await page.locator('#asset-family-nav [data-family="modular"]').click();await page.locator('#asset-type').selectOption('kitCorridor');await page.waitForFunction(()=>document.getElementById('asset-status').textContent.startsWith('Ready'));assert(await page.locator('#asset-kit-preview').isVisible());await page.locator('#asset-kit-preview').click();assert.equal(await page.locator('#asset-kit-preview').getAttribute('aria-pressed'),'true');assert((await page.locator('#asset-kit-info').textContent()).includes('Snap preview:'));const single=await page.locator('#asset-triangles').textContent();await page.locator('#asset-kit-preview').click();assert.equal(await page.locator('#asset-triangles').textContent(),single);await page.locator('#asset-settings-tabs [data-settings-tab="export"]').click();const [kitDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#asset-kit-export').click()]);const kitBytes=fs.readFileSync(await kitDownload.path());assert.equal(kitBytes.readUInt32LE(0),0x04034b50);assert.equal(kitBytes.readUInt16LE(kitBytes.length-12),15);await clean('Modular kit preview, single-piece stats and kit ZIP download');
 await visit('creation-units.html');await branches(2);await tab('#sim-tab-move','#sim-pane-move');await tab('#sim-tab-setup','#sim-pane-setup');await page.locator('#sim-count').fill('20');await tab('#sim-tab-bench','#sim-pane-bench');await page.locator('#sim-bench-ticks').fill('60');await page.locator('#sim-bench-repeats').fill('1');await page.locator('#sim-bench').click();await page.waitForFunction(()=>document.getElementById('sim-match').textContent.includes('A retained'),null,{timeout:30000});await tab('#sim-tab-target','#sim-pane-target');await page.locator('#sim-target').selectOption('slot');await page.locator('#sim-bench-b').click();await page.waitForFunction(()=>document.getElementById('sim-match').textContent.includes('Matched target'),null,{timeout:30000});await tab('#sim-tab-bench','#sim-pane-bench');assert(await page.locator('#sim-results tr').count()>10);await page.locator('#sim-clear-ab').click();assert(await page.locator('#sim-bench-b').isDisabled());await tab('#sim-tab-sep','#sim-pane-sep');await page.locator('#sim-separation').selectOption('iterative');await page.locator('#sim-sepIterations').fill('3');await tab('#sim-tab-setup','#sim-pane-setup');await page.locator('#sim-scenario').selectOption('crossflow');await page.locator('#sim-reset').click();await page.locator('#sim-step').click();await tab('#sim-tab-view','#sim-pane-view');await page.locator('#sim-heat').check();await page.locator('#sim-vectors').check();await page.locator('#sim-stalls').check();await page.locator('#sim-step').click();await page.waitForFunction(()=>document.getElementById('sim-tick').textContent.startsWith('2 ·'));await tab('#sim-tab-setup','#sim-pane-setup');await page.locator('#sim-scenario').selectOption('clash');await page.locator('#sim-blueProfile').selectOption('melee');await page.locator('#sim-redProfile').selectOption('ranged');await tab('#sim-tab-move','#sim-pane-move');await page.locator('#sim-moveMode').selectOption('standoff');await page.locator('#sim-retreat').check();await page.locator('#sim-reset').click();await page.locator('#sim-step').click();await tab('#sim-tab-view','#sim-pane-view');await page.locator('#sim-engagement').check();await page.locator('#sim-intent').check();await page.waitForFunction(()=>document.getElementById('sim-engagement-stats').textContent.includes('Approach 20'));await tab('#sim-tab-setup','#sim-pane-setup');await page.locator('#sim-blueProfile').selectOption('melee');await page.locator('#sim-redProfile').selectOption('melee');await tab('#sim-tab-terrain','#sim-pane-terrain');await page.locator('#sim-terrain').selectOption('wall');await page.locator('#sim-regions').selectOption('blue');await page.locator('#sim-reset').click();await page.locator('#sim-step').click();await page.waitForFunction(()=>document.getElementById('sim-terrain-stats').textContent.includes('Regions B/R 2/2')&&document.getElementById('sim-terrain-stats').textContent.includes('No reachable target 20'));await page.locator('#sim-terrain').selectOption('bridge');await page.locator('#sim-reset').click();await page.locator('#sim-step').click();await page.waitForFunction(()=>document.getElementById('sim-terrain-stats').textContent.includes('Regions B/R 1/1'));await tab('#sim-tab-nav','#sim-pane-nav');await page.locator('#sim-navMode').selectOption('shared');await page.locator('#sim-navBudget').fill('256');await page.locator('#sim-reset').click();await page.locator('#sim-step').click();await page.waitForFunction(()=>document.getElementById('sim-nav-stats').textContent.includes('Nav queue'));await tab('#sim-tab-view','#sim-pane-view');await page.locator('#sim-routes').check();await page.locator('#sim-step').click();await clean('Unit Simulation Studio compact categories and matched worker benchmarks');
 await visit('nexus-roadmap.html');await page.locator('[data-road-expand]').click();assert.equal(await page.locator('details.road-phase[open]').count(),await page.locator('details.road-phase').count());await page.locator('[data-road-collapse]').click();assert.equal(await page.locator('details.road-phase[open]').count(),0);await clean('Shared roadmap controls');
 await visit('recipes.html');await branches(1);await page.locator('#groceryTab').click();assert(await page.locator('#groceryView').isVisible());assert(page.url().endsWith('#groceries'));await page.locator('#recipeTab').click();assert(await page.locator('#recipeView').isVisible());await page.goBack();await page.locator('#groceryView').waitFor();assert.equal(await page.locator('#groceryTab').getAttribute('aria-current'),'page');await clean('Recipes same-document navigation and back history');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});await context.setOffline(true);await page.reload({waitUntil:'load',timeout:30000});await page.locator('#groceryView').waitFor();assert.equal(await page.locator('#groceryTab').getAttribute('aria-current'),'page');await page.locator('#recipeTab').click();assert(await page.locator('#recipeView').isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('nexus-smoke-unrelated')),'keep');await clean('Installed kitchen offline reload and unrelated storage preserved');await context.setOffline(false);
 await visit('techdesk/index.html');await page.locator('#codex-layout').waitFor();assert.equal(await page.locator('#codex-new').count(),1);assert.equal(await page.locator('#codex-tree button').count(),0);assert.equal(await page.locator('#codex-main-categories [data-category-id=""]').getAttribute('aria-pressed'),'true');
 const rootButton=id=>page.locator('#codex-main-categories [data-category-id="'+id+'"]'),subButton=id=>page.locator('#codex-tree [data-category-id="'+id+'"]');
 await rootButton('hardware').click();assert.equal(await subButton('hardware').count(),0);assert.equal(await subButton('printers').count(),1);await subButton('hp').click();assert.equal(await rootButton('hardware').getAttribute('aria-pressed'),'true');assert.equal(await subButton('hp').getAttribute('aria-pressed'),'true');assert(await page.locator('#codex-category-resources').isVisible());
 await rootButton('software').click();assert.equal(await subButton('software').count(),0);assert.equal(await subButton('hardware').count(),0);await subButton('gmail').click();await page.locator('#codex-new').click();assert.equal(await page.locator('#codex-form [name="categoryId"]').inputValue(),'gmail');await page.locator('#codex-cancel').click();
 await rootButton('software').click();assert.equal(await subButton('gmail').getAttribute('aria-pressed'),'false');await rootButton('').click();assert.equal(await page.locator('#codex-tree button').count(),0);await page.locator('#codex-new').click();assert.equal(await page.locator('#codex-form [name="categoryId"]').inputValue(),'');await page.locator('#codex-cancel').click();
 await page.locator('#tech-simulator-open').click();assert(await page.locator('#tech-simulator').isVisible());await page.locator('#tech-simulator-close').click();assert(!(await page.locator('#tech-simulator').isVisible()));await clean('TechDesk single action, root-only top navigation and descendant sidebar');
 await page.setViewportSize({width:390,height:844});await visit('techdesk/index.html');await page.locator('#codex-layout').waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'TechDesk phone horizontal overflow');await rootButton('software').click();await subButton('gmail').click();assert.equal(await subButton('gmail').getAttribute('aria-pressed'),'true');await clean('Phone TechDesk compact workspace');
 await page.setViewportSize({width:390,height:844});await visit('creation-dungeon.html');await page.waitForFunction(()=>!document.querySelector('[data-nexus-path-ready]'));await tab('#dun-tab-theme','#dun-pane-theme');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile horizontal overflow');await clean('Phone navigation and category controls');
 await visit('creation-city.html');await page.waitForFunction(()=>document.getElementById('city-canvas').dataset.rendered==='true');await tab('#city-tab-districts','#city-pane-districts');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'city workspace mobile overflow');await clean('Phone City Generator');
 await visit('creation-fantasy.html');await page.waitForFunction(()=>document.getElementById('fm-canvas').dataset.rendered==='true');await tab('#fm-tab-display','#fm-pane-display');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'fantasy map mobile overflow');await clean('Phone Fantasy Map Studio');
 await visit('creation-assets.html');await assetGrid();await clean('Phone Asset Tools icon grid');
 await visit('dev-options.html');await tab('#dev-tab-performance','#performance-panel');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile Dev Options overflow');await clean('Phone Dev Options');
 await context.close();
 // A separate no-JS profile confirms that portal links are real static HTML.
 const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:900}});const staticPage=await staticContext.newPage();await staticPage.goto(origin+'/index.html');const registry=require('../core/application-registry.cjs');assert.equal(await staticPage.locator('.launch a').count(),registry.quick().length);assert.equal(await staticPage.locator('.portal-nav a').count(),registry.links('main').length);assert.equal(await staticPage.locator('.portal-nav a').filter({hasText:'Web Explorer'}).count(),1);await staticPage.locator('.portal-nav a').filter({hasText:/^Tools$/}).click();assert.equal(await staticPage.locator('nav[data-nexus-path-group="tools"] a').count(),3);assert.equal(await staticPage.locator('nav[data-nexus-path-group="tools"] a[aria-current]').textContent(),'Utility Toolbox');await staticPage.locator('nav[data-nexus-path-group="tools"] a').filter({hasText:'TechDesk'}).click();assert.equal(await staticPage.locator('nav[data-nexus-path-group="tools"] a[aria-current]').textContent(),'TechDesk');await staticContext.close();
 console.log('Browser smoke suite passed: local Chromium only; external feeds, live Pages deployment, GPS permissions and native engines are not covered.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
