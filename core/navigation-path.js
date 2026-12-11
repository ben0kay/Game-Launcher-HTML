'use strict';
// Desktop branch indicators for generated portal navigation. No polling or saved state.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 api.connect(root);
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 // Coordinates are relative to the content shell. Prefer centering the group
 // under its active parent, while keeping it within the available width.
 function placement(anchor,width,available){
  const offset=clamp(anchor-width/2,0,Math.max(0,available-width));
  return {offset:Math.round(offset),pointer:Math.round(clamp(anchor-offset,Math.min(14,width/2),Math.max(width-14,width/2)))};
 }
 function connect(window){
  const doc=window.document,navs=[...doc.querySelectorAll('nav[data-nexus-path-group]')];if(!navs.length)return;
  const main=doc.querySelector('nav.portal-nav'),groups=new Map([['main',main],...navs.map(n=>[n.dataset.nexusPathGroup,n])]);
  const mobile=/* nexus-responsive:nav-path-mobile:start */window.matchMedia("(max-width:800px)")/* nexus-responsive:nav-path-mobile:end */;
  let queued=false;
  function clear(nav){nav.removeAttribute('data-nexus-path-ready');nav.style.removeProperty('--nexus-path-offset');nav.style.removeProperty('--nexus-path-pointer')}
  function layout(){
   queued=false;
   if(mobile.matches){navs.forEach(clear);return}
   for(const nav of navs){
    const parent=groups.get(nav.dataset.nexusPathParent)?.querySelector('a[aria-current]');
    if(!parent||!nav.parentElement||!parent.getClientRects().length){clear(nav);continue}
    nav.setAttribute('data-nexus-path-ready','');
    nav.style.setProperty('--nexus-path-offset','0px');
    const rect=nav.getBoundingClientRect(),pr=parent.getBoundingClientRect(),shell=nav.parentElement,style=window.getComputedStyle(shell);
    const available=shell.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0);
    if(!(rect.width>0&&available>0)){clear(nav);continue}
    const {offset,pointer}=placement(pr.left+pr.width/2-rect.left,rect.width,available);
    nav.style.setProperty('--nexus-path-offset',offset+'px');nav.style.setProperty('--nexus-path-pointer',pointer+'px');
   }
  }
  function schedule(){if(!queued){queued=true;window.requestAnimationFrame(layout)}}
  window.addEventListener('resize',schedule,{passive:true});
  if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener?.(schedule);
  if(window.ResizeObserver){const observer=new window.ResizeObserver(schedule);for(const n of new Set([main,...navs.map(n=>n.parentElement)]))if(n)observer.observe(n)}
  doc.fonts?.ready.then(schedule).catch(()=>{});
  window.addEventListener('pageshow',schedule);layout();
 }
 return Object.freeze({placement,connect});
});
