'use strict';
// Real same-origin dual-prefix browser check, independent of gameplay regression suite.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),{routes}=require('../core/navigation-registry.cjs'),config=require('../core/site-config.json'),{create}=require('../core/urls.js');
const root=path.join(__dirname,'..'),prefixes=['/Game-Launcher-HTML/','/Nexus/'],urls=create(config);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{
 const u=new URL(req.url,'http://localhost'),prefix=prefixes.find(p=>u.pathname.startsWith(p));if(!prefix)throw Error();
 let relative=decodeURIComponent(u.pathname.slice(prefix.length));if(!relative||relative.endsWith('/'))relative+='index.html';
 const f=path.resolve(root,relative);if(!f.startsWith(root+path.sep)||!fs.statSync(f).isFile())throw Error();
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(f).pipe(res);
}catch{res.writeHead(404);res.end()}});
const consumers=['index.html','news.html','news-local.html','news-space.html','entertainment.html','arcade.html'];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 let browser;try{
  browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const staticContext=await browser.newContext({javaScriptEnabled:false});
  const st=await staticContext.newPage();
  for(const prefix of prefixes)for(const f of Object.keys(routes)){
   const response=await st.goto(origin+prefix+f,{waitUntil:'domcontentloaded'});assert(response?.ok(),prefix+f);
   const links=await st.locator('.portal-nav a').evaluateAll(nodes=>nodes.map(n=>n.href));assert(links.length>0&&links.every(l=>l.startsWith(origin+prefix)),prefix+f+' navigation');
  }
  await staticContext.close();console.log('PASS all registered routes and relative navigation at both prefixes');
  const ctx=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'allow'});
  await ctx.route(url=>url.origin!==origin,route=>route.abort());
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);
  async function visit(file,prefix){errors.length=0;const r=await p.goto(origin+prefix+file,{waitUntil:'load',timeout:60000});assert(r?.ok(),prefix+file);}
  const marker='nexus-mig04-disposable-save';
  await visit('index.html',prefixes[0]);await p.evaluate(k=>localStorage.setItem(k,'keep'),marker);
  for(const prefix of prefixes){
   for(const width of [1440,390]){
    await p.setViewportSize({width,height:900});
    await visit('home/web-explorer/index.html',prefix);
    const curatedCount=require('../home/web-explorer/catalogue.js').length;
    assert.equal(await p.locator('.web-card').count(),curatedCount);
    assert.equal(await p.locator('.web-card .web-link').first().getAttribute('href'),"https://osirisai.live/?layers=maritime,satellites,cctv,cctv_previews,live_news,earthquakes,global_incidents,day_night,cables,sdk_sea,sdk_air,sdk_naval,wind_controls,rain_controls");
    await p.locator('#web-edit').click();await p.locator('#web-name').fill('Browser fixture');await p.locator('#web-url').fill('https://example.com/?x=1#y');await p.locator('#web-save').click();
    assert.equal(await p.locator('.web-card').count(),curatedCount+1);await p.locator('#web-search').fill('Browser fixture');assert.equal(await p.locator('.web-card').count(),1);
    await p.locator('.web-card-head button').click();await p.reload();await p.locator('#web-search').fill('Browser fixture');
    assert.equal(await p.locator('.web-card-head button').getAttribute('aria-pressed'),'true');
    await p.evaluate(()=>localStorage.removeItem('nexus-web-explorer-v1'));assert.deepEqual(errors,[],'Web Explorer page errors');
    for(const f of consumers){
     await visit(f,prefix);
     const actual=await p.evaluate(()=>({base:NexusURLs.runtimeBase(),news:NexusURLs.data('news','latest.json'),entertainment:NexusURLs.data('entertainment','latest.json')}));
     assert.equal(actual.base,origin+prefix);assert.equal(actual.news,urls.data('news','latest.json'));assert.equal(actual.entertainment,urls.data('entertainment','latest.json'));
     assert.deepEqual(errors,[],prefix+f+' page errors');
    }
   }
   await visit('index.html',prefix);assert.equal(await p.evaluate(k=>localStorage.getItem(k),marker),'keep');
   for(const game of ['games/gpt-theme-park.html','games/gpt-theme-hospital.html','games/gpt-starfall/index.html','games/deadgrid-gpt/index.html']){
    await visit(game,prefix);assert(p.url().startsWith(origin+prefix+'games/'),game);
   }
  }
  console.log('PASS six URL consumers at desktop and phone sizes, representative game routes and same-origin storage');
  // Install each real worker under both prefixes before testing offline reloads.
  const installed=[];
  for(const prefix of prefixes)for(const f of ['recipes.html','games/gpt-theme-park/index.html']){
   const tab=await ctx.newPage();tab.setDefaultTimeout(45000);
   const response=await tab.goto(origin+prefix+f,{waitUntil:'load',timeout:60000});assert(response?.ok());
   await tab.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
   const scope=await tab.evaluate(async()=> (await navigator.serviceWorker.ready).scope);
   assert(scope.startsWith(origin+prefix));installed.push({tab,f,prefix,scope});
  }
  const keys=await p.evaluate(()=>caches.keys());for(const item of installed){const family=item.f==='recipes.html'?'kitchen':'theme-park';assert(keys.some(k=>k.startsWith('nexus-pwa:'+family+':'+encodeURIComponent(item.scope)+':')),item.scope);}
  await ctx.setOffline(true);
  for(const {tab,f,prefix} of installed){const response=await tab.reload({waitUntil:'load',timeout:60000});assert(response?.ok(),prefix+f+' offline');assert.equal(await tab.evaluate(k=>localStorage.getItem(k),marker),'keep');}
  await ctx.setOffline(false);await ctx.close();console.log('PASS both real offline workers coexist under both paths and reload offline; disposable storage preserved');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
