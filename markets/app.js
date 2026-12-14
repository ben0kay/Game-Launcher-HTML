'use strict';
(function(){
 const I=window.NexusMarketInstruments,P=window.NexusMarketProviders;
 const select=document.getElementById('market-symbol'),host=document.getElementById('market-feed-frame'),status=document.getElementById('market-feed-status'),link=document.getElementById('market-source-link'),reload=document.getElementById('market-reload'),meta=document.getElementById('market-symbol-meta');
 if(!I||!P||!select||!host||!status||!link||!reload||!meta)return;
 const panel=document.getElementById('market-feed-controls');panel.hidden=false;
 const overview=document.createElement('option');overview.value='overview';overview.textContent='Canada & US · Market overview';select.append(overview);
 for(const i of I.entries){const option=document.createElement('option');option.value=i.id;option.textContent=i.exchange+' · '+i.name;select.append(option)}
 select.value='overview';
 let current=null,timeout=null,lastAttempt=0,collapsed=false;
 const toggle=document.getElementById('market-chart-toggle');
 function clear(){if(timeout!==null){window.clearTimeout(timeout);timeout=null}host.replaceChildren();host.hidden=true;current=null}
 function theme(){const t=document.documentElement.dataset.nexusTheme;return t==='light'?'light':'dark'}
 function updateMeta(){if(select.value==='overview'){meta.textContent='Canada (CAD reference) · United States (USD reference) · benchmarks in index points, not share prices.';link.href=P.overviewUrl;link.textContent='Open North American indices on TradingView ↗';return}const i=I.get(select.value);if(!i)return;meta.textContent=i.exchange+' · '+i.currency+' · '+({stock:'Stock',etf:'ETF',index:'Index (points, not a share)'})[i.kind];link.href=P.symbolUrl(i.id);link.textContent='Open '+i.name+' on TradingView ↗'}
 function mount(force=false){
  updateMeta();if(document.hidden||collapsed)return;
  if(navigator.onLine===false){clear();status.textContent='Offline · external quotes unavailable. Educational example remains below.';return}
  const key=select.value+':'+theme();if(!force&&current===key)return;
  clear();current=key;lastAttempt=Date.now();
  const isOverview=select.value==='overview';
  const frame=document.createElement('iframe');frame.title=isOverview?'TradingView Canada and US market overview':'TradingView chart for '+I.get(select.value).name;frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');frame.referrerPolicy='strict-origin-when-cross-origin';
  status.textContent='Opening provider chart… Prices and quote time are shown by the provider.';
  frame.src=P.widgetUrl(select.value,theme());
  frame.addEventListener('load',()=>{if(frame.parentNode!==host)return;if(timeout!==null){window.clearTimeout(timeout);timeout=null}status.textContent='External chart requested · if the chart is blank, use the TradingView link above or reload. Quote availability and render status cannot be verified by Nexus.'},{once:true});
  frame.addEventListener('error',()=>{if(frame.parentNode!==host)return;clear();status.textContent='Chart could not open. Use the TradingView link above or reload.'},{once:true});
  timeout=window.setTimeout(()=>{if(frame.parentNode!==host)return;status.textContent='Chart is taking longer than expected. Use the TradingView link above or reload if needed.';timeout=null},12000);
  host.hidden=false;host.append(frame);
 }
 function setCollapsed(value){collapsed=value;if(toggle){toggle.textContent=value?'Show chart':'Hide chart';toggle.setAttribute('aria-expanded',String(!value))}if(value){clear();status.textContent='Chart hidden · use the provider link or show the chart.'}else mount(true)}
 if(toggle)toggle.addEventListener('click',()=>setCollapsed(!collapsed));
 select.addEventListener('change',()=>{if(collapsed){updateMeta();return}mount(true)});
 reload.addEventListener('click',()=>{if(collapsed){setCollapsed(false);return}if(Date.now()-lastAttempt<1500)return;mount(true)});
 window.addEventListener('offline',()=>{clear();if(!collapsed)status.textContent='Offline · external market data unavailable.'});
 window.addEventListener('online',()=>mount());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)mount()});
 window.addEventListener('pageshow',()=>mount());
 // No recurring requests from Nexus, no quote reads from the frame, no data export.
 mount();
})();
