'use strict';
// Pure route-local matching: no network, map rendering, GPS writes or storage.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusRouteMatcher=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
 const delta=(a,b)=>((b-a+540)%360+360)%360-180,lon=x=>((x+180)%360+360)%360-180;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const distance=(a,b)=>{const p=rad(b[1]-a[1]),q=rad(delta(a[0],b[0]));const h=Math.sin(p/2)**2+Math.cos(rad(a[1]))*Math.cos(rad(b[1]))*Math.sin(q/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.min(1,h)))};
 const bearing=(a,b)=>{const l=rad(delta(a[0],b[0])),p=rad(a[1]),q=rad(b[1]);return (deg(Math.atan2(Math.sin(l)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(l)))+360)%360};
 function create(){return {accepted:null,previous:null,goodCount:0,badCount:0,badSince:0,pending:null,lastGlobal:-Infinity,state:'acquiring'};}
 function project(seg,p,lo,hi){
   const k=111195,scale=Math.max(.01,Math.cos(rad(p[1]))),ax=delta(p[0],seg.a[0])*k*scale,ay=(seg.a[1]-p[1])*k;
   const dx=delta(seg.a[0],seg.b[0])*k*scale,dy=(seg.b[1]-seg.a[1])*k;
   const t=clamp(-(ax*dx+ay*dy)/(dx*dx+dy*dy||1),clamp((lo-seg.start)/seg.len,0,1),clamp((hi-seg.start)/seg.len,0,1));
   return {along:seg.start+t*seg.len,gap:Math.hypot(ax+t*dx,ay+t*dy),point:[lon(seg.a[0]+delta(seg.a[0],seg.b[0])*t),seg.a[1]+(seg.b[1]-seg.a[1])*t],heading:seg.bearing??bearing(seg.a,seg.b)};
 }
 function candidates(segments,fix,lo,hi,expected,continuity){
   const result=[];let start=0,end=segments.length;
   while(start<end){const mid=(start+end)>>1;if(segments[mid].start+segments[mid].len<lo)start=mid+1;else end=mid}
   const course=Number.isFinite(fix.course)&&Number.isFinite(fix.speed)&&fix.speed>=1.5?fix.course:null,radius=clamp(fix.accuracy*1.7,22,65);
   for(let i=start;i<segments.length;i++){
     const seg=segments[i];if(seg.start>hi)break;const c=project(seg,fix.point,lo,hi);if(c.gap>radius)continue;
     const turn=course===null?0:Math.abs(delta(course,c.heading));c.incompatible=course!==null&&turn>115;
     c.score=c.gap+(course===null?0:Math.max(0,turn-25)*.23)+(continuity?Math.min(28,Math.abs(c.along-expected)*.12):0);result.push(c);
   }
   result.sort((a,b)=>a.score-b.score);const best=result.find(c=>!c.incompatible)||null;
   const other=best?result.find(c=>!c.incompatible&&Math.abs(c.along-best.along)>Math.max(45,fix.accuracy*2)&&c.score-best.score<Math.max(6,fix.accuracy*.3)):null;
   return {best,ambiguous:!!other};
 }
 function result(state,status,match=null,extra={}){state.state=status;return {status,match,snap:false,...extra}}
 function matchFix(state,segments,total,fix,progress=0){
   if(!segments.length||!Number.isFinite(fix.time)||!Number.isFinite(fix.accuracy)||fix.accuracy<0||fix.accuracy>50||fix.stale){
     state.goodCount=0;state.badCount=0;state.badSince=0;state.pending=null;state.previous=null;
     return result(state,fix.stale?'stale':'low-accuracy');
   }
   const previous=state.previous,accepted=state.accepted;state.previous={point:fix.point,time:fix.time};
   const dt=accepted?clamp((fix.time-accepted.time)/1000,0,30):0,rawDt=previous?clamp((fix.time-previous.time)/1000,0,10):0;
   const shift=previous&&rawDt>0?Math.min(distance(previous.point,fix.point),rawDt*65+fix.accuracy):0;
   const speed=Number.isFinite(fix.speed)?clamp(fix.speed,0,60):rawDt>0?clamp(shift/rawDt,0,60):0;
   const base=accepted?.along??progress,expected=base+speed*dt,backward=Math.max(35,fix.accuracy*1.5);
   const forward=accepted?clamp(speed*dt+Math.max(35,fix.accuracy*2)+shift,45,700):Math.max(90,fix.accuracy*3);
   const local=candidates(segments,fix,Math.max(0,base-backward),Math.min(total,base+forward),expected,!!accepted);
   let c=local.best,recovered=false,globalSearch=false,globalAmbiguous=false;
   if(c&&!local.ambiguous&&c.gap<=Math.max(16,fix.accuracy*1.25)){state.pending=null;}
   else{
     c=null;
     const canRecover=state.badCount>=2||state.state==='off-route'||!!state.pending||!accepted||dt>=10;
     if(canRecover&&fix.time-state.lastGlobal>=1800){
       state.lastGlobal=fix.time;globalSearch=true;
       const global=candidates(segments,fix,0,total,0,false),g=global.best;globalAmbiguous=global.ambiguous;
       if(g&&!global.ambiguous&&g.gap<=Math.max(12,fix.accuracy)){
         const old=state.pending,elapsed=old?(fix.time-old.time)/1000:0;
         const consistent=old&&elapsed>0&&elapsed<=6&&Math.abs(g.along-old.along)<=Math.max(30,speed*elapsed+fix.accuracy*2);
         state.pending=consistent?{along:g.along,time:fix.time,first:old.first,count:old.count+1}:{along:g.along,time:fix.time,first:fix.time,count:1};
         if(state.pending.count>=3&&fix.time-state.pending.first>=3500){c=g;recovered=true;state.pending=null;}
       }else state.pending=null;
     }
   }
   if(c){
     const continuous=accepted&&!recovered&&state.state==='on-route'&&fix.time-accepted.time<=5000;
     state.goodCount=continuous?state.goodCount+1:1;state.badCount=0;state.badSince=0;state.accepted={along:c.along,time:fix.time};
     const snap=state.goodCount>=2&&fix.accuracy<=25&&c.gap<=Math.min(22,Math.max(8,fix.accuracy*1.2));
     return result(state,'on-route',c,{snap,recovered,globalSearch,confidence:snap?'high':'provisional'});
   }
   state.goodCount=0;
   // Ambiguity never authorizes advancing the turn or rerouting.
   if(local.ambiguous||globalAmbiguous||state.pending||fix.accuracy>30){state.badCount=0;state.badSince=0;return result(state,'uncertain',null,{globalSearch})}
   if(!state.badCount||!previous||fix.time-previous.time>6000){state.badCount=1;state.badSince=fix.time}else state.badCount++;
   const confirmed=state.badCount>=3&&fix.time-state.badSince>=4000;
   return result(state,confirmed?'off-route':'checking',null,{offSince:state.badSince,globalSearch});
 }
 return Object.freeze({create,matchFix,project});
});
