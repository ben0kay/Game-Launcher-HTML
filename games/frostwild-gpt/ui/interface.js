'use strict';
(function(F){
function create(){
 const $=id=>document.getElementById(id),canvas=$('world'),menu=$('menu'),hud=$('hud'),start=$('start'),fps=$('fps'),quality=$('quality'),invert=$('invert'),shake=$('shake'),bob=$('head-bob');
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){shake.checked=false;bob.checked=false;}
 const version=$('release-version'),history=$('release-history');
 version.textContent='v'+F.releases[0].version;
 for(const release of F.releases){const p=document.createElement('p');p.textContent=release.version+' · '+release.title+' — '+release.notes;history.append(p);}
 let frameCount=0,fpsAt=0;
 function running(){$('defeat-note').hidden=true;menu.hidden=true;hud.hidden=false;canvas.focus();frameCount=0;fpsAt=performance.now();}
 function paused(started,focus=true){menu.hidden=false;hud.hidden=true;start.textContent=started?'Resume exploration':'Start exploration';if(focus)start.focus();}
 function defeated(){start.textContent='Retry encounter';$('defeat-note').hidden=false;start.focus();}
 function hint(locked){$('hint').hidden=locked;}
 function loading(stats){start.disabled=stats.loaded<stats.target||!stats.target;$('loading').textContent=start.disabled?'Preparing forest · '+stats.loaded+' / '+stats.target+' chunks':'';}
 function unsupported(){start.disabled=true;$('loading').textContent='Desktop only — use a computer with a mouse and keyboard.';$('quality').disabled=true;$('invert').disabled=true;shake.disabled=true;bob.disabled=true;}
 function frame(t,stats){frameCount++;if(t-fpsAt>=750){fps.textContent=Math.round(frameCount*1000/(t-fpsAt))+' FPS';fps.title=stats.triangles.toLocaleString()+' / '+stats.totalTriangles.toLocaleString()+' triangles · '+stats.drawCalls+' draws · '+stats.width+' × '+stats.height+' · '+stats.loaded+'/'+stats.target+' chunks · LOD '+stats.lods.join('/')+' · '+(stats.bytes/1048576).toFixed(1)+' MiB';frameCount=0;fpsAt=t;}}
 function error(message){$('error').textContent=message;start.disabled=!!message;}
 return {canvas,start,quality,invert,shake,bob,defeated,pause:$('pause'),map:$('map-button'),running,paused,hint,frame,error,loading,unsupported};
}
F.ui={create};
})(globalThis.Frost);
