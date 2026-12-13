'use strict';
(function(R){
 const canvas=document.getElementById('view'),camera=R.camera.create(),train=R.train.create();
 let renderer=null,frame=0,lost=false;
 const ui=R.ui.create(wake);
 function wake(){if(!frame&&renderer&&!lost&&!document.hidden)frame=requestAnimationFrame(render);}
 function render(){frame=0;if(lost||document.hidden||!renderer)return;try{const s=renderer.draw(camera,train,ui.settings.quality);ui.stats(s);if(renderer.stream.busy)wake();}catch(e){ui.error(e.message);renderer.dispose();renderer=null;}}
 function init(){try{renderer=R.renderer.create(canvas,wake);ui.clear();wake();}catch(e){ui.error(e.message);}}
 if(matchMedia('(pointer:coarse) and (hover:none)').matches){ui.error('Railfront GPT is designed for desktop mouse and keyboard.');return;}
 R.input.attach(canvas,camera,ui.settings,wake,ui.status);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelAnimationFrame(frame);frame=0;renderer?.dispose();renderer=null;ui.error('Graphics context lost — waiting for restoration.');});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;init();});
 window.addEventListener('resize',wake);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();});
 init();
})(globalThis.Rail);
