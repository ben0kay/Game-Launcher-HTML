'use strict';
// The full-screen viewer exists only while a single known asset is inspected.
const ParkAssetViewer=(()=>{
 function create({document:doc,model,preview,thumbnails,allowed,guide,renderer=ParkAssetOrbitRenderer,view=doc.defaultView}){
  let session=null;
  function open(id,trigger){
   if(session||!guide.open||!allowed(id)||!model.items[id]||model.items[id].capabilities?.placement==='landPurchase')return false;
   const asset=model.items[id],dialog=doc.createElement('dialog');
   dialog.id='asset-viewer';dialog.setAttribute('aria-labelledby','asset-viewer-title');
   const el=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
   const head=el('div','asset-viewer-head'),name=el('h2','',asset.name);
   name.id='asset-viewer-title';const close=el('button','','Close ×');close.type='button';head.append(name,close);
   const viewport=el('div','asset-viewer-viewport'),canvas=el('canvas');
   canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive 3D model. Arrow keys rotate; plus and minus zoom; Home resets.');
   viewport.append(canvas);
   const toolbar=el('div','asset-viewer-toolbar'),status=el('p','asset-viewer-status','Drag to orbit · Pinch or scroll to zoom');
   status.setAttribute('role','status');
   const info=el('p','asset-viewer-info',[asset.w+' × '+asset.h+' tiles',asset.height!=null?'Height '+asset.height+' wu':null,'$'+asset.cost.toLocaleString('en-US')].filter(Boolean).join('  ·  '));
   dialog.append(head,viewport,toolbar);
   // Combine instructions and metadata in one bottom grid row on small screens.
   const bottom=el('div','asset-viewer-bottom');bottom.append(status,info);dialog.append(bottom);
   let engine=null,frame=null,observer=null,closed=false,staticFallback=false,state=renderer.camera();
   let immersive=false,playing=false,detailLoaded=false,canAnimate=false,elapsed=0,lastTime=null;
   const points=new Map(),abort=new AbortController(),opts={signal:abort.signal};
   const current={dialog,cleanup};session=current;
   function cleanup(){
    if(closed)return;closed=true;
    if(frame!==null)view.cancelAnimationFrame(frame);frame=null;
    observer?.disconnect();abort.abort();points.clear();engine?.dispose();engine=null;
    if(dialog.open)dialog.close();dialog.remove();if(session===current)session=null;
    if(guide.open&&trigger?.isConnected)trigger.focus({preventScroll:true});
   }
   function schedule(){
    if(closed||!engine||frame!==null||doc.hidden)return;
    frame=view.requestAnimationFrame(now=>{frame=null;if(closed||!engine||doc.hidden)return;
     const rect=viewport.getBoundingClientRect();
     // Mobile orientation changes can briefly collapse the viewport. Resume
     // through the existing resize observer instead of drawing a zero-sized canvas.
     if(!(rect.width>0&&rect.height>0)){lastTime=null;return;}
     if(playing){if(lastTime!==null)elapsed+=Math.min(.1,Math.max(0,(now-lastTime)/1000));lastTime=now;}
     try{
      if(engine.draw(state,rect.width,rect.height,view.devicePixelRatio||1,immersive,playing?elapsed:null)===false){fallback();return;}
     }catch(error){fallback();return;}
     if(playing)schedule();
    });
   }
   function update(yaw=state.yaw,pitch=state.pitch,zoom=state.zoom){state=renderer.camera(yaw,pitch,zoom);schedule();}
   function rotate(dx,dy){update(state.yaw-dx*.008,state.pitch+dy*.008);}
   function zoom(factor){if(Number.isFinite(factor)&&factor>0)update(state.yaw,state.pitch,state.zoom*factor);}
   function reset(){state=renderer.camera();schedule();}
   function button(label,title,action){
    const node=el('button','',label);node.type='button';node.title=title;node.setAttribute('aria-label',title);
    node.addEventListener('click',action,opts);toolbar.append(node);return node;
   }
   button('↶','Rotate left',()=>rotate(40,0));button('↑','Tilt up',()=>rotate(0,32));
   button('↓','Tilt down',()=>rotate(0,-32));button('↷','Rotate right',()=>rotate(-40,0));
   button('−','Zoom out',()=>zoom(1/1.25));button('+','Zoom in',()=>zoom(1.25));button('Reset','Reset camera',reset);
   const mode=button('Immersive','Show immersive detail',()=>{
    if(!engine)return;
    if(!immersive&&!detailLoaded){
     let detail;try{detail=preview.captureImmersive({id},asset);}catch{}
     if(!detail||!engine.setDetail?.(detail)){status.textContent='Immersive preview unavailable.';mode.hidden=true;return;}
     detailLoaded=true;canAnimate=detail.animated;
    }
    immersive=!immersive;playing=false;elapsed=0;lastTime=null;
    mode.textContent=immersive?'Standard':'Immersive';mode.title=immersive?'Show standard model':'Show immersive detail';mode.setAttribute('aria-label',mode.title);mode.setAttribute('aria-pressed',String(immersive));
    play.hidden=!immersive||!canAnimate;play.textContent='Play animation';play.setAttribute('aria-pressed','false');
    status.textContent=immersive?'Immersive detail · Drag to orbit · Pinch or scroll to zoom':'Drag to orbit · Pinch or scroll to zoom';
    schedule();
   });
   mode.classList.add('asset-viewer-mode');mode.setAttribute('aria-pressed','false');
   mode.hidden=!preview?.hasImmersive?.(id);
   const play=button('Play animation','Play or stop demonstration animation',()=>{
    if(!immersive||!canAnimate)return;
    playing=!playing;elapsed=0;lastTime=null;play.textContent=playing?'Stop animation':'Play animation';
    play.setAttribute('aria-pressed',String(playing));schedule();
   });
   play.hidden=true;play.setAttribute('aria-pressed','false');
   function fallback(){
    if(closed||staticFallback)return;staticFallback=true;playing=false;
    if(frame!==null)view.cancelAnimationFrame(frame);frame=null;
    observer?.disconnect();observer=null;
    const oldEngine=engine;engine=null;oldEngine?.dispose();points.clear();toolbar.hidden=true;
    const src=thumbnails?.get(id);
    if(src){const img=el('img');img.alt=asset.name+' static model preview';img.src=src;viewport.replaceChildren(img);}
    else viewport.replaceChildren(el('p','','No model preview available.'));
    status.textContent='Interactive preview unavailable on this device.';
   }
   close.addEventListener('click',cleanup,opts);
   dialog.addEventListener('cancel',e=>{e.preventDefault();cleanup();},opts);
   dialog.addEventListener('close',cleanup,opts);
   guide.addEventListener('close',cleanup,opts);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();},opts);
   canvas.addEventListener('pointerdown',e=>{
    if(!engine||e.button!==0||points.size>=2)return;
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);
   },opts);
   function distance(){const [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;}
   canvas.addEventListener('pointermove',e=>{
    const old=points.get(e.pointerId);if(!old||!engine)return;
    const before=distance();points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(points.size===2){const after=distance();if(before>4&&after>4)zoom(after/before);}
    else rotate(e.clientX-old.x,e.clientY-old.y);
   },opts);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>points.delete(e.pointerId),opts);
   canvas.addEventListener('wheel',e=>{if(!engine)return;e.preventDefault();zoom(Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.003));},{...opts,passive:false});
   canvas.addEventListener('keydown',e=>{
    const actions={ArrowLeft:()=>rotate(40,0),ArrowRight:()=>rotate(-40,0),ArrowUp:()=>rotate(0,32),ArrowDown:()=>rotate(0,-32),'+':()=>zoom(1.25),'=':()=>zoom(1.25),'-':()=>zoom(.8),Home:reset};
    if(!engine||!actions[e.key])return;e.preventDefault();e.stopPropagation();actions[e.key]();
   },opts);
   doc.addEventListener('visibilitychange',()=>{lastTime=null;if(doc.hidden){points.clear();if(frame!==null)view.cancelAnimationFrame(frame);frame=null;}else schedule();},opts);
   view.addEventListener('resize',schedule,opts);
   try{
    doc.body.append(dialog);dialog.showModal();
    // No mesh capture or WebGL context before this explicit click.
    const data=preview?.capture?.({id,x:0,z:0,rot:0});
    engine=renderer.create(canvas,data);
    if(!engine)fallback();else{
     if(view.ResizeObserver){observer=new view.ResizeObserver(schedule);observer.observe(viewport);}
     schedule();canvas.focus({preventScroll:true});
    }
   }catch(error){
    if(dialog.open)fallback();else{cleanup();return false;}
   }
   return true;
  }
  return {open,close:()=>session?.cleanup(),get active(){return !!session;}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkAssetViewer;
