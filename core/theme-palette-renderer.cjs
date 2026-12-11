'use strict';
const palette=require('./theme-palette.json');
const clamp=x=>Math.min(255,Math.max(0,Math.round(x))),rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>a.map(x=>clamp(x).toString(16).padStart(2,'0')).join('');
const luma=a=>.2126*a[0]+.7152*a[1]+.0722*a[2],mix=(a,b,t)=>a.map((x,i)=>x*(1-t)+b[i]*t);
function mapped(theme,role,h){
 const a=rgb(h),l=luma(a),spread=Math.max(...a)-Math.min(...a),alpha=h.slice(6);let result;
 if(theme.scheme==='light'){
  if(role==='bg')result=l<125?mix(theme.surfaceHue,a,Math.min(.16,spread/500+.06)):mix([255,255,255],a,.5);
  else if(role==='fg')result=l<105?mix(a,[23,37,54],.35):spread>34?mix(a,[14,36,50],.72):mix([23,37,54],a,.16);
  else result=l<130?mix(theme.edgeHue,a,.10):mix(theme.edgeHue,a,.32);
 }else{
  if(role==='bg')result=l<125?mix(theme.surfaceHue,a,spread>55?.5:.24):a;
  else if(role==='fg')result=l<95?a:spread>35?mix(a,rgb(theme.accent.slice(1)),.27):mix(a,rgb(theme.text.slice(1)),.35);
  else result=l<125?mix(theme.edgeHue,a,.34):a;
 }
 return '#'+hex(result)+alpha;
}
const rootVars={'color-bg':'bg','color-panel':'panel','color-panel-news':'news','color-border':'border','color-text':'text','color-muted':'muted','color-accent':'accent','color-accent-watchlist':'watch','color-blue':'blue','color-gold':'gold','color-partial':'partial'};
function render(){
 let css='/* CORE-05 · Optional portal palettes. Classic is the unmodified source CSS. */\n';
 for(const [id,t] of Object.entries(palette.themes)){
  css+='html[data-nexus-theme="'+id+'"]{\n  color-scheme:'+t.scheme+';\n'+Object.entries(rootVars).map(([k,v])=>'  --nexus-'+k+':'+t[v]+';').join('\n')+'\n'+Object.entries(palette.aliases).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>'  '+k+':'+mapped(t,v.role,v.hex)+';').join('\n')+'\n}\n';
 }
 css+='html[data-nexus-theme="light"][data-nexus-page="gps"] body{color-scheme:dark}\nhtml[data-nexus-theme="light"]{--nexus-page-accent-fill:#c3e7df}\n';
 for(const [id,t] of Object.entries({classic:palette.classic,...palette.themes})){
  css+='[data-preview-theme="'+id+'"]{--preview-bg:'+t.bg+';--preview-panel:'+t.panel+';--preview-text:'+t.text+';--preview-accent:'+t.accent+';--preview-line:'+t.border+'}\n';
 }
 return css;
}
module.exports={palette,render,mapped};
