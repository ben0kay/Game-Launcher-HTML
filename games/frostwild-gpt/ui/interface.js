'use strict';
(function(F){
function create(){
 const $=id=>document.getElementById(id),canvas=$('world'),menu=$('menu'),hud=$('hud'),start=$('start'),fps=$('fps'),quality=$('quality'),invert=$('invert');
 const version=$('release-version'),history=$('release-history');
 version.textContent='v'+F.releases[0].version;
 for(const release of F.releases){const p=document.createElement('p');p.textContent=release.version+' · '+release.title+' — '+release.notes;history.append(p);}
 let frameCount=0,fpsAt=0;
 function running(touch){menu.hidden=true;hud.hidden=false;$('touch').hidden=!touch;canvas.focus();frameCount=0;fpsAt=performance.now();}
 function paused(started,focus=true){menu.hidden=false;hud.hidden=true;start.textContent=started?'Resume exploration':'Start exploration';if(focus)start.focus();}
 function hint(locked,touch){$('hint').hidden=locked||touch;}
 function frame(t,stats){frameCount++;if(t-fpsAt>=750){fps.textContent=Math.round(frameCount*1000/(t-fpsAt))+' FPS';fps.title=stats.triangles.toLocaleString()+' / '+stats.totalTriangles.toLocaleString()+' triangles · '+stats.drawCalls+' draws · '+stats.width+' × '+stats.height;frameCount=0;fpsAt=t;}}
 function error(message){$('error').textContent=message;start.disabled=!!message;}
 return {canvas,start,quality,invert,pause:$('pause'),running,paused,hint,frame,error};
}
F.ui={create};
})(globalThis.Frost);
