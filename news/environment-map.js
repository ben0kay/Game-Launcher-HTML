'use strict';
// Standalone sampled weather and imagery rendering, integrated with the existing atlas.
const EnvironmentMap=(()=>{
 const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
 const modes={temperature:{title:'Temperature',key:'temperature_2m',unit:'°C',dataset:'world-weather',scale:[[-40,'#7569cc'],[-20,'#447fd8'],[0,'#69c9f0'],[10,'#84d9b0'],[20,'#e3db68'],[30,'#f7a54e'],[40,'#ee555c'],[50,'#ac245c']]},wind:{title:'Wind',key:'wind_speed_10m',unit:'km/h',dataset:'world-weather',scale:[[0,'#91d9c6'],[15,'#73c7e9'],[30,'#b4a2f2'],[50,'#f4be75'],[75,'#f47a67']]},precipitation:{title:'Precipitation',key:'precipitation',unit:'mm',dataset:'world-weather',scale:[[0,'#647d91'],[.1,'#8ed6dd'],[1,'#70b6ee'],[3,'#9d91f7'],[10,'#e69bea']]},'air-quality':{title:'Air quality',key:'us_aqi',unit:'US AQI',dataset:'world-air',scale:[[0,'#77d9a0'],[51,'#efdb70'],[101,'#ffae67'],[151,'#f27777'],[201,'#bc92ed'],[301,'#c35b8a']]},satellite:{title:'Satellite imagery',dataset:null}};
 let mode=null,data=null,error='',selected='',token=0,redraw=null;
 function el(t,txt,cls){const n=document.createElement(t);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
 function svg(t,a){const n=document.createElementNS(NS,t);for(const [k,v] of Object.entries(a))n.setAttribute(k,String(v));return n}
 function color(value,scale){return 'rgb('+MapHeat.gradient(value,scale).join(',')+')'}
 const format=(v,u='')=>Number.isFinite(v)?Math.round(v*10)/10+' '+u:'Unavailable';
 function date(){return new Date(Date.now()-86400000).toISOString().slice(0,10)}
 function init(){const d=$('environment-date');d.value=date();d.max=new Date().toISOString().slice(0,10);d.onchange=()=>redraw?.();$('environment-city').onchange=()=>{selected=$('environment-city').value;redraw?.()}}
 async function activate(id,draw){mode=id;redraw=draw;selected='';data=null;error='';$('environment-controls').hidden=false;$('environment-date-label').hidden=id!=='satellite';$('environment-city-label').hidden=id==='satellite';$('environment-city').replaceChildren(new Option('Choose a location',''));await refresh()}
 function deactivate(){mode=null;token++;$('environment-controls').hidden=true}
 async function refresh(force=false){const id=mode,k=++token,cfg=modes[id];if(!cfg)return;if(!cfg.dataset){redraw?.();return}try{const d=await MapData.load(cfg.dataset,force);if(k!==token||mode!==id)return;data=d;error=''}catch{if(k!==token)return;error='Model snapshot unavailable'}redraw?.()}
 function draw({zoom,land,pins,geometry,heat,borders,showHeat,showMarkers,xy}){
  const cfg=modes[mode];if(!cfg)return;
  $('map-clear').hidden=!selected; $('map-selection').textContent=cfg.title;
  const out=$('map-reports');out.replaceChildren();
  if(mode==='satellite'){
   const day=$('environment-date').value||date();const params=new URLSearchParams({SERVICE:'WMS',VERSION:'1.1.1',REQUEST:'GetMap',LAYERS:'MODIS_Terra_CorrectedReflectance_TrueColor',STYLES:'',SRS:'EPSG:4326',BBOX:'-180,-70,180,85',WIDTH:'1440',HEIGHT:'620',FORMAT:'image/png',TRANSPARENT:'TRUE',TIME:day});
   const url='https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?'+params;
   const image=svg('image',{x:0,y:0,width:1000,height:460,preserveAspectRatio:'none',href:url});image.addEventListener('error',()=>{$('map-stat').textContent='Satellite image unavailable for '+day+'; choose another date.'});geometry.append(image);
   $('map-stat').textContent='NASA Terra MODIS · requested '+day+' UTC';$('map-legend').textContent='True-colour satellite composite · daily imagery, not live radar';
   out.append(el('p','Visible-light imagery can contain cloud cover, gaps and swath edges. Availability is delayed and depends on satellite overpasses.','map-disclaimer'));
   const a=el('a','Open NASA Worldview ↗');a.href='https://worldview.earthdata.nasa.gov/';a.target='_blank';a.rel='noopener noreferrer';out.append(a);return
  }
  const values=Array.isArray(data?.data)?data.data:[],good=values.filter(c=>Number.isFinite(c.current?.[cfg.key]));
  $('map-stat').textContent=error||(!data?'Loading model data…':(data.ok&&!data.clientStale&&Date.now()-Date.parse(data.lastSuccess)<(data.intervalMinutes*2+20)*60000?'':'Stale or degraded · ')+good.length+' sampled cities · collected '+(data.lastSuccess?new Date(data.lastSuccess).toLocaleString():'unavailable'));
  if(showHeat&&good.length){
   const radius=mode==='temperature'?2300:mode==='wind'?1200:mode==='precipitation'?850:750;
   const samples=good.map(c=>({lon:c.lon,lat:c.lat,value:c.current[cfg.key]}));
   const key='field|'+mode+'|'+(data.lastSuccess||data.generatedAt||'')+'|'+good.length;
   MapHeat.raster(heat,key,()=>MapHeat.field(samples,cfg.scale,radius),true);borders.style.display='';
  }
  const legend=$('map-legend');legend.replaceChildren(el('span',cfg.title+' · '+cfg.unit+' · '+(showHeat?'interpolated city samples; uncoloured = insufficient nearby data':'sampled city markers')));
  const scale=el('div',undefined,'heat-scale');const bar=el('div',undefined,'heat-gradient');bar.style.background='linear-gradient(to right,'+cfg.scale.map(([v,c],i)=>c+' '+((v-cfg.scale[0][0])/(cfg.scale.at(-1)[0]-cfg.scale[0][0])*100)+'%').join(',')+')';scale.append(bar);const ticks=el('div',undefined,'heat-ticks');for(const [v] of cfg.scale){const s=el('span',String(v));ticks.append(s)}scale.append(ticks);legend.append(scale);
  const select=$('environment-city');select.replaceChildren(new Option('Choose a location',''));for(const c of values.slice().sort((a,b)=>a.name.localeCompare(b.name)))select.append(new Option(c.name,c.name));select.value=selected;
  for(const c of good){if(!showMarkers&&c.name!==selected)continue;const [x,y]=xy(c.lon,c.lat),v=c.current[cfg.key],r=3.8/Math.sqrt(zoom),col=color(v,cfg.scale),g=svg('g',{transform:'translate('+x+' '+y+')',class:'map-pin',role:'button',tabindex:0,'aria-label':c.name+' '+format(v,cfg.unit)});g.append(svg('circle',{r:r+2,fill:col,opacity:.2}),svg('circle',{r,fill:col,stroke:selected===c.name?'#fff':'#122535','stroke-width':.7}));
   if(mode==='wind'&&Number.isFinite(c.current.wind_direction_10m)){const a=svg('path',{d:'M0 -8 L-2 -4 L0 -5 L2 -4 Z M0 -5 V4',stroke:col,fill:col,'stroke-width':.6,transform:'rotate('+((c.current.wind_direction_10m+180)%360)+') scale('+(1/Math.sqrt(zoom))+')'});g.append(a)}
   const t=svg('title',{});t.textContent=c.name+' · '+format(v,cfg.unit);g.append(t);
   const pick=()=>{selected=c.name;redraw?.()};g.onclick=pick;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};pins.append(g)
  }
  const c=values.find(x=>x.name===selected);
  if(c){$('map-selection').textContent=c.name+' · '+cfg.title;const cur=c.current;const facts=mode==='air-quality'?[['US AQI',cur.us_aqi,''],['PM2.5',cur.pm2_5,'µg/m³'],['PM10',cur.pm10,'µg/m³'],['Ozone',cur.ozone,'µg/m³'],['NO₂',cur.nitrogen_dioxide,'µg/m³']]:[['Temperature',cur.temperature_2m,'°C'],['Feels like',cur.apparent_temperature,'°C'],['Wind',cur.wind_speed_10m,'km/h'],['Wind from',cur.wind_direction_10m,'°'],['Precipitation',cur.precipitation,'mm'],['Cloud cover',cur.cloud_cover,'%'],['Humidity',cur.relative_humidity_2m,'%']];
   const grid=el('div',undefined,'country-facts');for(const [k,v,u] of facts){const n=el('div');n.append(el('small',k),el('strong',format(v,u)));grid.append(n)}out.append(grid,el('p','Model time '+cur.time+' UTC','map-disclaimer'));
   if(c.daily){out.append(el('h4','3-day forecast','map-subtitle'));for(let i=0;i<(c.daily.time||[]).length;i++)out.append(el('p',c.daily.time[i]+' · '+format(c.daily.temperature_2m_min[i],'°C')+' to '+format(c.daily.temperature_2m_max[i],'°C')+' · precipitation chance '+format(c.daily.precipitation_probability_max[i],'%'),'map-meta'))}
  }else{out.append(el('p','Choose a city from the menu or markers to see its model conditions. Heat colours interpolate nearby city samples and do not represent measured values at every location. Uncoloured regions lack nearby data.','map-disclaimer'));for(const c of good.slice().sort((a,b)=>b.current[cfg.key]-a.current[cfg.key]).slice(0,15)){const b=el('button',undefined,'map-rank');b.type='button';b.append(el('span',c.name),el('strong',format(c.current[cfg.key],cfg.unit)));b.onclick=()=>{selected=c.name;redraw?.()};out.append(b)}}
  const a=el('a',mode==='air-quality'?'Open-Meteo / CAMS ↗':'Open-Meteo ↗');a.href=mode==='air-quality'?'https://open-meteo.com/en/docs/air-quality-api':'https://open-meteo.com/';a.target='_blank';a.rel='noopener noreferrer';out.append(a);
 }
 return {modes,has:id=>Object.hasOwn(modes,id),init,activate,deactivate,refresh,draw,clear:()=>{selected='';redraw?.()}}
})();
