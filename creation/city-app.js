'use strict';
(function cityApp(){
 const $=id=>document.getElementById('city-'+id),D=window.NexusCityData,C=window.NexusCity,R=window.NexusCityRenderer,canvas=$('canvas'),ctx=canvas.getContext('2d');
 if(!ctx){$('status').textContent='Canvas 2D is unavailable in this browser.';$('generate').disabled=true;return}
 const inputs=['layout',...Object.keys(D.ranges)],display=['districts','grid','junctions','outlines','hierarchyView','palette'],pointers=new Map();
 let model=null,camera={zoom:1,x:0,z:0},frame=0,busy=false,elapsed=0,autoTimer=0;
 NexusTabs.connect($('tabs'));
 for(const [id,p] of Object.entries(D.presets)){const option=document.createElement('option');option.value=id;option.textContent=p.label;$('preset').append(option)}
 for(const [id,label] of Object.entries(D.layouts)){const option=document.createElement('option');option.value=id;option.textContent=label;$('layout').append(option)}
 for(const [id] of Object.entries(R.palettes)){const option=document.createElement('option');option.value=id;option.textContent=id[0].toUpperCase()+id.slice(1);$('palette').append(option)}
 function read(){return C.normalize({seed:$('seed').value,preset:$('preset').value,...Object.fromEntries(inputs.map(k=>[k,$(k).value]))})}
 function output(){$('curvature').disabled=busy||$('layout').value==='grid';for(const k of inputs){const o=$(k+'-value');if(o)o.textContent=$(k).value+(['spacing','roadWidth','collectorWidth','arterialWidth'].includes(k)?' m':['variation','center','green','industry','density','curvature'].includes(k)?'%':'')}}
 function write(s){$('seed').value=s.seed;$('preset').value=s.preset;for(const k of inputs)$(k).value=s[k];output()}
 function view(){return {hierarchy:$('hierarchyView').checked,palette:$('palette').value,...Object.fromEntries(display.filter(k=>k!=='palette').map(k=>[k,$(k).checked]))}}
 function legend(){const p=R.palettes[$('palette').value];$('legend').hidden=!$('districts').checked;$('legend').replaceChildren(...D.uses.map(u=>{const li=document.createElement('span'),dot=document.createElement('i');dot.style.backgroundColor=p.uses[u.id];dot.setAttribute('aria-hidden','true');li.append(dot,document.createTextNode(u.label));return li}));$('road-legend').hidden=!$('hierarchyView').checked;$('road-legend').replaceChildren(...Object.entries(D.roadClasses).map(([k,v])=>{const li=document.createElement('span'),dot=document.createElement('i');dot.style.backgroundColor=k==='local'?p.road:p[k];li.append(dot,document.createTextNode(v.label));return li}))}
 function invalidate(){if(!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 function dimensions(){return {w:Math.max(1,canvas.clientWidth),h:Math.max(1,canvas.clientHeight)}}
 function paint(){frame=0;if(document.hidden)return;const {w,h}=dimensions(),dpr=Math.min(2,window.devicePixelRatio||1),bw=Math.round(w*dpr),bh=Math.round(h*dpr);if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh}ctx.setTransform(bw/w,0,0,bh/h,0,0);R.draw(ctx,model,w,h,camera,view());canvas.dataset.rendered=String(!!model);$('zoom-label').textContent=Math.round(camera.zoom*100)+'%'}
 function fit(){camera={zoom:1,x:0,z:0};invalidate()}
 function zoom(f,x,y){if(!model)return;const {w,h}=dimensions();camera=R.zoomAt(model,w,h,camera,f,x??w/2,y??h/2);invalidate()}
 function stats(){const s=model.stats;$('stat-size').textContent=(s.area/1e6).toFixed(2)+' km²';$('stat-blocks').textContent=s.blockCount.toLocaleString();$('stat-roads').textContent=(s.roadLength/1000).toFixed(2)+' km';$('stat-nodes').textContent=s.nodeCount.toLocaleString();$('stat-time').textContent=elapsed.toFixed(1)+' ms';$('stat-signature').textContent=model.signature;$('stat-segments').textContent=s.roadCount.toLocaleString();$('stat-coverage').textContent=(s.roadArea/s.area*100).toFixed(1)+'%';for(const k of Object.keys(D.roadClasses))$('stat-'+k).textContent=(s.roadClassLengths[k]/1000).toFixed(2)+' km';$('stat-connected').textContent=s.connected?'Connected':'Disconnected';canvas.dataset.layout=model.settings.layout;canvas.dataset.signature=model.signature}
 function clearAuto(){if(autoTimer){clearTimeout(autoTimer);autoTimer=0}}
 function validDimensions(){return ['width','depth'].every(k=>{const v=$(k).value;return v!==''&&Number.isFinite(+v)&&+v>=D.ranges[k][0]&&+v<=D.ranges[k][1]})}
 function setDirty(){
  output();clearAuto();if(busy)return;
  if(!validDimensions()){$('status').textContent='Enter a width and depth between 500 and 4,000 m.';return}
  if(!$('auto').checked){$('status').textContent='Settings changed — Generate to apply.';return}
  $('status').textContent='Updating preview…';autoTimer=setTimeout(()=>{autoTimer=0;generate(false)},250);
 }
 function setBusy(value){busy=value;$('generate').disabled=value;$('reset').disabled=value;$('random').disabled=value;$('preset').disabled=value;$('seed').disabled=value;for(const k of inputs)$(k).disabled=value;for(const b of sizeButtons)b.disabled=value;$('curvature').disabled=value||$('layout').value==='grid';$('workspace').setAttribute('aria-busy',String(value))}
 function generate(refit=true){
  clearAuto();if(busy)return;const settings=read();write(settings);setBusy(true);$('status').textContent='Generating city…';
  // Let the busy state paint before the bounded synchronous generation.
  setTimeout(()=>{try{const start=performance.now(),next=C.generate(settings);elapsed=performance.now()-start;const boundsChanged=!model||model.settings.width!==next.settings.width||model.settings.depth!==next.settings.depth;model=next;if(refit||boundsChanged)fit();stats();$('status').textContent='Generated '+next.settings.width+' × '+next.settings.depth+' m · Seed '+next.settings.seed+' · '+next.signature}
  catch(err){$('status').textContent='Generation failed: '+(err?.message||'Unknown error')+' — adjust settings and retry.'}
  finally{setBusy(false);invalidate()}},0)
 }
 $('preset').addEventListener('change',()=>{write(C.normalize({preset:$('preset').value,seed:$('seed').value}));generate()});
 const sizeButtons=[...document.querySelectorAll('[data-city-size]')];
 for(const b of sizeButtons)b.addEventListener('click',()=>{if(busy)return;$('width').value=b.dataset.citySize;$('depth').value=b.dataset.citySize;generate()});
 $('auto').addEventListener('change',()=>{clearAuto();if($('auto').checked)setDirty();else if(!busy)$('status').textContent='Auto update off — Generate to apply changes.'});
 $('seed').addEventListener('input',setDirty);for(const k of inputs)$(k).addEventListener(k==='layout'?'change':'input',setDirty);
 $('random').addEventListener('click',()=>{let value;if(window.crypto?.getRandomValues){const a=new Uint32Array(2);window.crypto.getRandomValues(a);value=Array.from(a,n=>n.toString(36)).join('-')}else value=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);$('seed').value=value;generate()});
 $('generate').addEventListener('click',()=>generate(false));$('seed').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();generate()}});
 $('reset').addEventListener('click',()=>{write(D.defaults);$('palette').value='atlas';$('districts').checked=true;$('outlines').checked=true;$('grid').checked=false;$('junctions').checked=false;$('hierarchyView').checked=true;legend();generate()});
 for(const k of display)$(k).addEventListener('change',()=>{legend();invalidate()});
 $('fit').addEventListener('click',fit);$('plus').addEventListener('click',()=>zoom(1.3));$('minus').addEventListener('click',()=>zoom(1/1.3));
 canvas.addEventListener('wheel',e=>{e.preventDefault();const r=canvas.getBoundingClientRect();zoom(Math.exp(-Math.max(-200,Math.min(200,e.deltaY))*.002),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointers.size>=2)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging')});
 canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p||!model)return;const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1],dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(other){const before=Math.hypot(p.x-other.x,p.y-other.y),after=Math.hypot(e.clientX-other.x,e.clientY-other.y),r=canvas.getBoundingClientRect();if(before>3)zoom(after/before,(p.x+other.x)/2-r.left,(p.y+other.y)/2-r.top);camera.x+=dx/2;camera.z+=dy/2}
  else{camera.x+=dx;camera.z+=dy}p.x=e.clientX;p.y=e.clientY;invalidate()});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('dragging')});
 canvas.addEventListener('keydown',e=>{const step=40;switch(e.key){case 'ArrowLeft':camera.x+=step;break;case 'ArrowRight':camera.x-=step;break;case 'ArrowUp':camera.z+=step;break;case 'ArrowDown':camera.z-=step;break;case '+':case '=':zoom(1.3);break;case '-':zoom(1/1.3);break;case 'Home':fit();break;default:return}e.preventDefault();invalidate()});
 $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('shell').requestFullscreen)await $('shell').requestFullscreen();else throw Error('unavailable')}catch{$('status').textContent='Fullscreen unavailable on this browser.'}});
 document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen';fit()});
 if(window.ResizeObserver)new ResizeObserver(invalidate).observe($('viewport'));else window.addEventListener('resize',invalidate);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else invalidate()});
 write(D.defaults);$('palette').value='atlas';legend();generate();
})();
