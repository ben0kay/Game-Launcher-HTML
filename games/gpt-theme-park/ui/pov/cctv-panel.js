'use strict';
const ParkCCTVPanel=(()=>{
 const profiles=Object.freeze({low:{fps:2,width:240,large:360},standard:{fps:4,width:320,large:480},high:{fps:6,width:480,large:640}});
 function schedule(){
  let next=0,cursor=0;
  return {reset(){next=0;cursor=0;},pick(now,rows,profile,selected=null){
   if(now<next||!rows.length)return null;
   const row=selected?rows.find(r=>r===selected):rows[cursor++%rows.length];
   if(!row)return null;
   next=now+1000/profile.fps;return row;
  }};
 }
 function dimensions(profile,aspect,large){
  const width=large?profile.large:profile.width;
  const safe=Number.isFinite(aspect)&&aspect>0?aspect:16/9;
  const height=Math.max(1,Math.round(width/safe));
  return height<=640?{width,height}:{width:Math.max(1,Math.round(640*safe)),height:640};
 }
 function create({$,scene,canvas,land,getRuntime,invalidate}){
  const dialog=$('cctv-dialog'),grid=$('cctv-grid'),quality=$('cctv-quality'),doc=dialog.ownerDocument;
  const scheduler=schedule(),rows=new Map();
  let office=null,selected=null,profile=profiles.standard,nextPoll=0;
  const maximize=ParkInsightMaximize.connectDialog({dialog,button:$('cctv-maximize'),title:'Camera Feeds',onChange:invalidate});
  function element(tag,cls,text){const e=doc.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  function makeRow(build){
   const button=element('button','cctv-card');button.type='button';
   const monitor=element('span','cctv-monitor'),screen=element('canvas','cctv-image'),noise=element('span','cctv-noise'),top=element('span','cctv-top'),live=element('span','cctv-live','● LIVE'),id=element('span','cctv-id'),time=element('span','cctv-time'),offline=element('span','cctv-offline','NO SIGNAL'),frame=element('span','cctv-viewfinder');
   screen.width=1;screen.height=1;screen.setAttribute('aria-label','Live CCTV image');screen.hidden=true;
   top.append(live,id);monitor.append(screen,noise,frame,top,time,offline);
   const title=element('span','cctv-caption');button.append(monitor,title);
   const row={build,button,screen,live,id,time,offline,title,camera:null,fov:null,ready:false,active:false};
   button.onclick=()=>{selected=selected===row?null:row;scheduler.reset();nextPoll=0;layout();invalidate();};
   return row;
  }
  function layout(){
   grid.classList.toggle('cctv-enlarged',!!selected);
   $('cctv-back').hidden=!selected;
   for(const row of rows.values()){row.button.hidden=!!selected&&selected!==row;row.button.setAttribute('aria-pressed',String(selected===row));}
  }
  function clear(){office=null;selected=null;rows.clear();grid.replaceChildren();scheduler.reset();nextPoll=0;scene.releaseFeedTarget?.();maximize.restore();}
  function close(){if(dialog.open)dialog.close();clear();invalidate();}
  function open(build){
   if(!scene.available||!scene.captureFeed||dialog.open)return false;
   clear();office=build;$('cctv-title').textContent='Security Office · '+build.x+', '+build.z;
   dialog.showModal();invalidate();return true;
  }
  $('cctv-close').onclick=close;
  $('cctv-back').onclick=()=>{selected=null;scheduler.reset();nextPoll=0;layout();invalidate();};
  quality.onchange=()=>{profile=profiles[quality.value]??profiles.standard;scheduler.reset();nextPoll=0;invalidate();};
  dialog.addEventListener('close',()=>{if(!dialog.open){clear();invalidate();}});
  function tick(now,args){
   if(!dialog.open||!office||doc.hidden||now<nextPoll)return;
   nextPoll=now+1000/profile.fps;
   const runtime=getRuntime(),cameras=runtime.cameras;
   if(!runtime.builds.includes(office)||!cameras){close();return;}
   const linked=cameras.camerasFor(office),liveSet=new Set(linked);
   for(const [build,row] of rows)if(!liveSet.has(build)){if(selected===row)selected=null;row.button.remove();rows.delete(build);}
   const eligible=[];
   linked.forEach((build,i)=>{
    let row=rows.get(build);if(!row){row=makeRow(build);rows.set(build,row);grid.append(row.button);}
    const info=cameras.info(build),active=info?.active===true;
    row.id.textContent='CAM '+String(i+1).padStart(2,'0');
    row.title.textContent='Camera '+(i+1)+' · '+build.x+', '+build.z+' · '+(info?.status??'Offline');
    row.button.setAttribute('aria-label',row.title.textContent+' · '+(selected===row?'return to grid':'enlarge'));
    if(!active&&row.active){row.ready=false;row.screen.width=1;row.screen.height=1;}
    row.active=active;row.live.hidden=!active||!row.ready;row.time.hidden=!active||!row.ready;row.screen.hidden=!active||!row.ready;row.offline.hidden=active&&row.ready;
    row.offline.textContent=active?'ACQUIRING SIGNAL':(info?.status??'Offline').toUpperCase()+' · NO SIGNAL';
    if(active)eligible.push(row);
   });
   $('cctv-empty').hidden=linked.length!==0;
   $('cctv-summary').textContent=eligible.length+' / '+linked.length+' cameras online';
   layout();
   const viewport=dialog.querySelector('.park-dialog-content').getBoundingClientRect();
   const visible=eligible.filter(r=>{if(r.button.hidden)return false;const b=r.button.getBoundingClientRect();return b.bottom>viewport.top&&b.top<viewport.bottom&&b.right>viewport.left&&b.left<viewport.right;});
   const row=scheduler.pick(now,visible,profile,selected);
   if(!row)return;
   const pose=cameras.feedPose(row.build);if(!pose?.active)return;
   if(!row.camera||row.fov!==pose.fov){row.fov=pose.fov;row.camera=ParkPerspectiveCamera.create(canvas,land,{fov:pose.fov});}
   row.camera.freePose(pose,0);
   const {width,height}=dimensions(profile,pose.aspect,!!selected);
   const success=scene.captureFeed(row.camera,row.screen,width,height,args());
   row.ready=success;row.screen.hidden=!success;row.offline.hidden=success;row.live.hidden=!success;row.time.hidden=!success;
   if(success){const clock=ParkCalendar.clock(runtime.minutes);row.time.textContent='DAY '+clock.day+'  '+clock.time;}
   else row.offline.textContent='FEED UNAVAILABLE';
  }
  return {open,close,tick,get active(){return dialog.open},get interval(){return 1000/profile.fps}};
 }
 return {create,schedule,dimensions,profiles};
})();
if(typeof module!=='undefined')module.exports=ParkCCTVPanel;
