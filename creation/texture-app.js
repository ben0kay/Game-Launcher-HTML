'use strict';
(()=>{
 const C=TextureCore,$=id=>document.getElementById(id),keys=['family','seed','resolution','scale','detail','contrast','wear','base','accent'],canvas=$('texture-preview'),ctx=canvas.getContext('2d'),tile=document.createElement('canvas'),tc=tile.getContext('2d');let view=3,last=null,worker=null,request=0,pending=false,timer=0,start=0;
 function settings(){return C.sanitize(Object.fromEntries(keys.map(k=>[k,$('texture-'+k).value])))}
 function apply(s){s=C.sanitize(s);for(const k of keys)$('texture-'+k).value=s[k];readout()}
 function readout(){for(const k of ['scale','detail','contrast','wear'])$('texture-'+k+'-value').textContent=$('texture-'+k).value+(k==='scale'?'':'%')}
 function busy(b,msg){pending=b;$('texture-status').textContent=msg;$('texture-download').disabled=b||!last||JSON.stringify(last.settings)!==JSON.stringify(settings())}
 function draw(){if(!last)return;const rect=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2),n=Math.max(1,Math.min(1536,Math.round(Math.min(rect.width,rect.height)*d)));if(canvas.width!==n)canvas.width=n;if(canvas.height!==n)canvas.height=n;ctx.imageSmoothingEnabled=true;for(let y=0;y<view;y++)for(let x=0;x<view;x++){const a=Math.round(x*n/view),b=Math.round(y*n/view),c=Math.round((x+1)*n/view),e=Math.round((y+1)*n/view);ctx.drawImage(tile,a,b,c-a,e-b)}if($('texture-grid').checked&&view>1){ctx.strokeStyle='rgba(255,255,255,.48)';ctx.lineWidth=1;ctx.beginPath();for(let i=1;i<view;i++){const p=Math.round(i*n/view)+.5;ctx.moveTo(p,0);ctx.lineTo(p,n);ctx.moveTo(0,p);ctx.lineTo(n,p)}ctx.stroke()}}
 function present(result,id){if(id!==request)return;last=result;tile.width=tile.height=result.n;const image=tc.createImageData(result.n,result.n);image.data.set(result.pixels);tc.putImageData(image,0,0);draw();$('texture-size').textContent=result.n+' × '+result.n;$('texture-memory').textContent=(result.pixels.length/1048576).toFixed(2)+' MiB RGBA';$('texture-seed-label').textContent=result.settings.seed;busy(false,'Ready · '+Math.round(performance.now()-start)+' ms')}
 function fail(id,error){if(id!==request)return;last=null;busy(false,'Generation failed: '+String(error))}
 function startWorker(){try{worker=new Worker('creation/texture-worker.js?v=1');worker.onmessage=e=>{const {id,result,error}=e.data;if(error)fail(id,error);else present(result,id)};worker.onerror=()=>{worker?.terminate();worker=null;generate()}}catch{worker=null}}
 function generate(){clearTimeout(timer);const id=++request,s=settings();readout();if(pending&&worker){worker.terminate();worker=null;startWorker()}start=performance.now();busy(true,'Generating seamless texture…');if(worker){worker.postMessage({id,settings:s});return}setTimeout(()=>{if(id!==request)return;try{present(C.generate(s),id)}catch(e){fail(id,e.message)}},20)}
 function changed(){readout();clearTimeout(timer);$('texture-download').disabled=true;if($('texture-auto').checked)timer=setTimeout(generate,160);else $('texture-status').textContent='Settings changed · Generate to apply'}
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 for(const [key,p] of Object.entries(C.FAMILIES))$('texture-family').append(new Option(p.label,key));
 $('texture-family').onchange=()=>{apply(C.preset($('texture-family').value,settings()));changed()};
 for(const k of keys.filter(k=>k!=='family'))$('texture-'+k).addEventListener(k==='resolution'||k==='seed'?'change':'input',changed);
 $('texture-seed').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();generate()}};
 $('texture-random').onclick=()=>{$('texture-seed').value='Nexus-'+Math.random().toString(36).slice(2,10);generate()};
 $('texture-reset').onclick=()=>{apply(C.preset($('texture-family').value,settings()));generate()};
 $('texture-generate').onclick=generate;$('texture-auto').onchange=()=>{$('texture-auto').checked?generate():clearTimeout(timer)};
 for(const b of document.querySelectorAll('[data-texture-view]'))b.onclick=()=>{view=+b.dataset.textureView;for(const q of document.querySelectorAll('[data-texture-view]'))q.setAttribute('aria-pressed',String(q===b));draw()};$('texture-grid').onchange=draw;
 $('texture-download').onclick=()=>{if(!last||pending||JSON.stringify(last.settings)!==JSON.stringify(settings()))return;const name='nexus-'+last.settings.family+'-'+last.n+'-'+last.settings.seed.replace(/[^a-z0-9_-]/gi,'_')+'.png';tile.toBlob(b=>{if(b)download(b,name);else $('texture-status').textContent='PNG export failed'},'image/png')};
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(canvas);else window.addEventListener('resize',draw);
 startWorker();apply(C.DEFAULTS);generate();
})();