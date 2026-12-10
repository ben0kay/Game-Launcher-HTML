'use strict';
const $=id=>document.getElementById(id);
const DATA='https://raw.githubusercontent.com/ben0kay/Game-Launcher-HTML/news-data/latest.json';
const CACHE='news-station-snapshot-v1', PREF='news-station-prefs-v1';
let config={categories:[],sources:[]}, snapshot=null, category='All', visible=40, busy=false, failed=false, tickerIndex=0;
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
let prefs=read(PREF,{compact:false,disabled:[]});if(!prefs||!Array.isArray(prefs.disabled))prefs={compact:false,disabled:[]};
prefs.images=prefs.images!==false;prefs.view=['headlines','multi'].includes(prefs.view)?prefs.view:'stories';$('view').value=prefs.view;const expanded=new Set();let groupedCache={snapshot:null,key:'',groups:[]};
function node(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function safeLink(raw){try{const u=new URL(raw);return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}}
function link(url,label,cls){const a=node('a',cls,label);a.href=safeLink(url)||'#';a.target='_blank';a.rel='noopener noreferrer';return a}
function timeAgo(s){const date=Date.parse(s);if(!Number.isFinite(date))return 'Time unavailable';const m=Math.max(0,Math.floor((Date.now()-date)/60000));return m<1?'Just now':m<60?m+'m ago':m<1440?Math.floor(m/60)+'h ago':Math.floor(m/1440)+'d ago'}
function valid(data){return data&&Array.isArray(data.articles)&&Array.isArray(data.feeds)&&typeof data.generatedAt==='string'}
function active(){return (snapshot?.articles||[]).filter(a=>a&&safeLink(a.url)&&typeof a.title==='string'&&Array.isArray(a.categories)&&!prefs.disabled.includes(a.source))}
function sourceNames(){return [...new Set(config.sources.map(s=>s.name))].sort((a,b)=>a.localeCompare(b))}
function sources(){
const el=$('sources'), names=sourceNames(), query=$('source-search').value.trim().toLowerCase(), statuses=new Map((snapshot?.feeds||[]).map(s=>[s.id,s])), counts=new Map();
for(const a of snapshot?.articles||[])counts.set(a.source,(counts.get(a.source)||0)+1);
$('source-count').textContent='('+names.filter(n=>!prefs.disabled.includes(n)).length+'/'+names.length+')';
el.replaceChildren();for(const name of names.filter(n=>n.toLowerCase().includes(query))){
const row=node('div','source-row'), label=node('label'), box=node('input'), feedList=config.sources.filter(s=>s.name===name);
box.type='checkbox';box.checked=!prefs.disabled.includes(name);box.addEventListener('change',()=>{prefs.disabled=box.checked?prefs.disabled.filter(x=>x!==name):[...prefs.disabled,name];save(PREF,prefs);visible=40;render()});
const labelText=node('span','source-name',name);label.append(box,labelText);const meta=node('div','source-meta'), online=feedList.filter(s=>statuses.get(s.id)?.ok).length, known=feedList.filter(s=>statuses.has(s.id)).length;
meta.append(node('span','source-health '+(online===feedList.length?'good':known?'partial':''),known?online+'/'+feedList.length+' feeds':'Awaiting collection'),node('span','',String(counts.get(name)||0)+' reports'));row.append(label,meta);el.append(row)}
if(!el.children.length)el.append(node('p','note','No matching outlets.'))}
function setSources(enabled){prefs.disabled=enabled?[]:sourceNames();save(PREF,prefs);visible=40;render();sources()}
function groupedActive(all){const key=JSON.stringify([...prefs.disabled].sort());if(groupedCache.snapshot!==snapshot||groupedCache.key!==key){groupedCache={snapshot,key,groups:groupStories(all)}}return groupedCache.groups}
const outletCount=g=>new Set(g.articles.map(a=>a.source)).size;
function render(){
const all=active(), query=$('search').value.trim().toLowerCase(), filtered=all.filter(a=>(category==='All'||a.categories.includes(category))&&(!query||[a.title,a.source,...a.categories].join(' ').toLowerCase().includes(query))).sort((a,b)=>{const x=Date.parse(a.publishedAt),y=Date.parse(b.publishedAt);if(!Number.isFinite(x))return Number.isFinite(y)?1:0;if(!Number.isFinite(y))return -1;return $('sort').value==='old'?x-y:y-x});
$('categories').replaceChildren();for(const cat of ['All',...config.categories]){const b=node('button');b.type='button';b.setAttribute('aria-pressed',String(cat===category));b.append(node('span','',cat),node('small','',String(cat==='All'?all.length:all.filter(a=>a.categories.includes(cat)).length)));b.onclick=()=>{category=cat;visible=40;render();$('categories').querySelector('[aria-pressed=true]')?.focus()};$('categories').append(b)}
$('heading').textContent=category==='All'?'All headlines':category;$('results').textContent=filtered.length+' results';$('count').textContent=String(all.length);
const statuses=snapshot?.feeds||[], online=statuses.filter(f=>f.ok).length, age=Date.now()-Date.parse(snapshot?.generatedAt||'');$('feeds').textContent=snapshot?online+' / '+statuses.length:'—';$('updated').textContent=snapshot?timeAgo(snapshot.generatedAt):'—';$('health').textContent=failed?'Offline / waiting':!snapshot?'Connecting':age>45*60000?'Stale':online===0?'Unavailable':online<statuses.length?'Partial':'Online';
$('diagnostics').replaceChildren();for(const f of statuses){$('diagnostics').append(node('span','diag',(f.ok?'● ':'○ ')+f.id+' · '+(f.ok?f.count+' headlines':(f.error||'Unavailable'))))}
$('status').textContent=failed?(snapshot?'Could not refresh. Showing last available snapshot.':'No feed snapshot yet. The automatic collector may not have completed its first run. Try refreshing later.'):!snapshot?'Loading news…':age>45*60000?'The last collection is older than 45 minutes. Scheduled jobs or publishers may be delayed.':online<statuses.length?'Some feeds are unavailable; previously collected headlines may remain visible.':filtered.length?'':'No headlines match your filters.';
const grouped=prefs.view!=='headlines', matching=new Set(filtered.map(a=>a.url));
let groups=grouped?groupedActive(all).filter(g=>g.articles.some(a=>matching.has(a.url))):filtered.map(a=>({id:a.url,articles:[a]}));
if(prefs.view==='multi')groups=groups.filter(g=>outletCount(g)>1);
if(grouped&&$('sort').value==='old')groups.sort((a,b)=>(Date.parse(a.articles.at(-1).publishedAt)||Infinity)-(Date.parse(b.articles.at(-1).publishedAt)||Infinity));
if(grouped&&$('sort').value==='coverage')groups.sort((a,b)=>outletCount(b)-outletCount(a)||b.articles.length-a.articles.length||(Date.parse(b.articles[0].publishedAt)||0)-(Date.parse(a.articles[0].publishedAt)||0));
$('heading').textContent=(category==='All'?'All':category)+(prefs.view==='multi'?' multi-outlet stories':grouped?' stories':' headlines');
$('results').textContent=grouped?groups.length+' stories · '+groups.reduce((n,g)=>n+g.articles.length,0)+' reports':filtered.length+' reports';
const multi=groups.filter(g=>outletCount(g)>1).length;
$('coverage').hidden=!grouped||!groups.length;$('coverage').textContent=multi+' multi-outlet stories · related coverage may include other channels';
if(snapshot&&!groups.length&&!failed)$('status').textContent=prefs.view==='multi'?'No matching stories from multiple enabled outlets. Try another channel or switch views.':'No headlines match your filters.';
// Keep a matching headline as the lead when the selected category/search only matches part of a group.
groups=groups.map(g=>({...g,lead:g.articles.find(a=>matching.has(a.url))||g.articles[0]}));
$('articles').classList.toggle('compact',!!prefs.compact);$('compact').setAttribute('aria-pressed',String(!!prefs.compact));$('images').setAttribute('aria-pressed',String(prefs.images));$('images').textContent='Images: '+(prefs.images?'on':'off');$('articles').replaceChildren();
for(const group of groups.slice(0,visible)){$('articles').append(articleCard(group))}
$('more').hidden=visible>=groups.length;updateTicker();WorldNewsMap.update(filtered)}
function articleCard(group){
const reports=group.articles,a=group.lead||reports[0],card=node('article','article'),meta=node('div','meta');
meta.append(node('span','category',a.categories.join(' / ')),node('span','','·'),node('span','',timeAgo(a.publishedAt)));if(a.publishedAt)meta.lastChild.title=new Date(a.publishedAt).toLocaleString();
if(prefs.images&&a.imageUrl){let url;try{url=new URL(a.imageUrl)}catch{}if(url?.protocol==='https:'){const media=node('a','article-image');media.href=a.url;media.target='_blank';media.rel='noopener noreferrer';media.setAttribute('aria-label','Read: '+a.title);const img=node('img');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>media.remove(),{once:true});img.src=url.href;media.append(img);card.append(media)}}
const title=node('h3');title.append(link(a.url,a.title));const bottom=node('div','bottom');bottom.append(link(a.sourceUrl||a.url,a.source,'source'),link(a.url,'Read article ↗','open'));card.append(meta,title,bottom);
if(reports.length>1){const outlets=[...new Set(reports.map(x=>x.source))],details=node('details','story-details');details.open=expanded.has(group.id);const summary=node('summary','',reports.length+' related reports · '+outlets.length+' '+(outlets.length===1?'source':'sources'));details.append(summary,node('p','story-note','Possible related coverage · publication timeline (oldest first)'));
const list=node('ol','timeline');for(const report of [...reports].sort((x,y)=>Date.parse(x.publishedAt)-Date.parse(y.publishedAt))){const li=node('li');const when=node('time','',timeAgo(report.publishedAt));if(report.publishedAt){when.dateTime=report.publishedAt;when.title=new Date(report.publishedAt).toLocaleString()}li.append(when,node('span','timeline-source',report.source),link(report.url,report.title,'timeline-title'));list.append(li)}details.append(list);details.addEventListener('toggle',()=>{if(details.open)expanded.add(group.id);else expanded.delete(group.id)});card.append(details);card.classList.add('related');if(outlets.length>1)card.classList.add('multi-outlet')}
return card}
function updateTicker(){const all=active().filter(a=>a.publishedAt).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));$('ticker').replaceChildren();if(!all.length){$('ticker').textContent='No recent headlines available';return}const a=all[tickerIndex%Math.min(12,all.length)];$('ticker').append(link(a.url,a.source+' · '+a.title))}
async function refresh(){if(busy)return;busy=true;$('refresh').disabled=true;try{const r=await fetch(DATA+'?v='+Math.floor(Date.now()/120000),{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);const next=await r.json();if(!valid(next))throw Error('Invalid snapshot');snapshot=next;save(CACHE,next);failed=false}catch{failed=true}finally{busy=false;$('refresh').disabled=false;render();sources()}}
$('sources-all').onclick=()=>setSources(true);$('sources-none').onclick=()=>setSources(false);$('source-search').oninput=sources;$('sort').querySelector('[value=coverage]').disabled=prefs.view==='headlines';WorldNewsMap.init();$('refresh').onclick=refresh;$('images').onclick=()=>{prefs.images=!prefs.images;save(PREF,prefs);render()};$('view').onchange=()=>{prefs.view=$('view').value;save(PREF,prefs);visible=40;$('sort').querySelector('[value=coverage]').disabled=prefs.view==='headlines';if(prefs.view==='headlines'&&$('sort').value==='coverage')$('sort').value='new';render()};$('compact').onclick=()=>{prefs.compact=!prefs.compact;save(PREF,prefs);render()};$('more').onclick=()=>{visible+=40;render()};$('search').oninput=$('sort').onchange=()=>{visible=40;render()};
(async()=>{try{const r=await fetch('news/sources.json?v=3.1');if(!r.ok)throw Error();config=await r.json()}catch{$('status').textContent='Source configuration unavailable.'}const cached=read(CACHE,null);if(valid(cached))snapshot=cached;sources();render();await refresh();setInterval(()=>{if(!document.hidden)refresh()},120000);setInterval(()=>{if(!document.hidden){tickerIndex++;updateTicker()}},12000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})})();