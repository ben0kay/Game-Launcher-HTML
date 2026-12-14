'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),M=require(path.join(dir,'model.js')),W=require(path.join(dir,'simulation/time-climate/weather-system.js'));
assert.equal(M.weather,W);
assert.deepEqual(Object.keys(W.types),['sunny','light_rain']);assert(W.types.light_rain.precipitation>0);assert.equal(W.types.light_rain.screenEffect,'rain');
assert.equal(W.types.sunny.lightMultiplier,1);assert.equal(W.types.sunny.precipitation,0);assert.equal(W.types.sunny.cloudCover,0);
assert.deepEqual(Array.from({length:12},(_,i)=>W.season(i+1).id),['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter']);
for(const s of Object.values(W.seasons))assert.deepEqual(s.weights,{sunny:50,light_rain:50});
const s=M.defaults(),noRandom=()=>{throw Error('Existing daily weather or single type must not consume random numbers')};
for(let i=0;i<730;i++){
 s.minutes=i*1440;const date=M.clock(s.minutes);
 const id=i%2?'light_rain':'sunny';assert.equal(W.update(s,date,()=>i%2?.5:.4999).id,id);assert.deepEqual(s.weather,{day:i+1,id});
 const current=s.weather;W.update(s,date,noRandom);assert.equal(s.weather,current);
}
assert.equal(W.select({unknown:100,sunny:0},noRandom),'sunny');
assert.equal(W.select({unknown:100,sunny:100},noRandom),'sunny');
const saved=M.normalize(JSON.parse(JSON.stringify(s)));assert.deepEqual(saved,s);
assert.equal(W.update(saved,M.clock(saved.minutes),noRandom).id,'light_rain');
assert(W.setToday(saved,'sunny'));assert.equal(W.update(saved,M.clock(saved.minutes),noRandom).id,'sunny');assert(!W.setToday(saved,'invalid'));assert.equal(saved.weather.id,'sunny');saved.minutes+=1440;assert.equal(W.update(saved,M.clock(saved.minutes),()=>.8).id,'light_rain');
assert.equal(W.restore({day:1,id:'sunny'},s.minutes),null);
assert.equal(W.restore({day:s.weather.day,id:'unknown'},s.minutes),null);
const old=M.normalize({...M.defaults(),minutes:1505});assert(!old.weather);W.update(old,M.clock(old.minutes),()=>.1);assert.deepEqual(old.weather,{day:2,id:'sunny'});
const malformed=M.normalize({...old,weather:{day:2,id:'rain'}});assert(!malformed.weather);
const storage=new Map(),store={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
assert(M.saveMap(store,'Weather test',old).ok);assert.deepEqual(M.savedMaps(store)[0].park.weather,old.weather);
const legacy=M.defaults();assert(M.saveMap(store,'Legacy test',legacy).ok);assert.equal(M.savedMaps(store)[0].park.weather.day,1);assert(Object.hasOwn(W.types,M.savedMaps(store)[0].park.weather.id));
assert(W.setToday(old,'light_rain'));assert(M.saveMap(store,'Weather test',old,'Weather test').ok);assert.equal(M.savedMaps(store)[0].park.weather.id,'light_rain');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),hud=read('ui/hud/display.js'),html=read('index.html'),sw=read('park-sw.js');
assert(hud.includes('M.weather.update(state,c)'));assert(hud.includes("$('weather-status')"));
assert(html.includes('id="weather-status">Spring · Sunny'));
const modules=['calendar','weather-types','climate-profiles','weather-system'].map(n=>'simulation/time-climate/'+n+'.js?v='+2);
let prior=-1;for(const url of modules){const index=html.indexOf(url);assert(index>prior);prior=index;assert(sw.includes("'"+url+"'"))}assert(prior<html.indexOf('model.js?v='));
console.log('Weather foundation: four seasons, 730 deterministic daily selections, daily persistence, legacy saves, invalid weather and HUD/cache wiring passed.');

assert(html.includes('id="weather-overlay"'));assert(sw.includes("'ui/hud/weather.css?v=2'"));assert(hud.includes('weather.screenEffect'));const css=read('ui/hud/weather.css');assert(css.includes('pointer-events:none')&&css.includes('.park-active #weather-overlay[data-effect="rain"]'));assert(read('debug/debug.js').includes('model.weather.setToday(getPark(),weather.id)'));

const H=require(path.join(dir,'ui/hud/display.js')),overlay={dataset:{}};let writes=0;
Object.defineProperty(overlay.dataset,'running',{get(){return this.value},set(v){writes++;this.value=v}});
const display=H.create({$:id=>id==='weather-overlay'?overlay:null,document:{}});
display.setWeatherRunning(true);assert.equal(overlay.dataset.running,'true');
display.setWeatherRunning(true);assert.equal(writes,1,'unchanged run state avoids repeated DOM writes');
display.setWeatherRunning(false);assert.equal(overlay.dataset.running,'false');
display.setWeatherRunning(true);assert.equal(overlay.dataset.running,'true');assert.equal(writes,3);
assert(css.includes('animation-play-state:paused')&&css.includes('[data-running="true"]::before{animation-play-state:running}'));
assert(!css.includes('animation:none'),'rain motion must not be disabled by reduced-motion');
assert(read('app.js').includes('setWeatherRunning(inPark&&run&&!document.hidden)'));
assert(read('app.js').includes('if(document.hidden){setWeatherRunning(false)'));
