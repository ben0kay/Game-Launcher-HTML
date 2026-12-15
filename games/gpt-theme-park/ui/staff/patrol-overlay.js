'use strict';
// World-space circuit paths are compiled by the staff owner. Pan/orbit/zoom
// update a single SVG transform; no pathfinding or all-worker scan in paint.
const ParkPatrolOverlay=(()=>{
 const ns='http://www.w3.org/2000/svg';
 // One union path per strength band: overlapping guards do not multiply deterrence.
 function bandLayers(bands){
  let opacity=0;
  return [...bands].sort((a,b)=>b.radius-a.radius).map(b=>{
   const target=Math.min(.65,Math.max(opacity,b.strength*.45));
   const alpha=(target-opacity)/(1-opacity);opacity=target;
   return {radius:b.radius,opacity:alpha};
  });
 }
 function circlePath(points,radius){
  if(!(radius>0))return '';
  let d='';
  for(const {x,z} of points)d+='M'+(x-radius)+' '+z+'a'+radius+' '+radius+' 0 1 0 '+(2*radius)+' 0a'+radius+' '+radius+' 0 1 0 '+(-2*radius)+' 0Z';
  return d;
 }
 function guardMode(overview,selected){return overview?'all':selected?.roleId==='security'?'selected':null;}
 function create({doc,svg,scene,canvas,color}){
  const node=(tag,attrs={})=>{const el=doc.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el;};
  const defs=node('defs'),gradient=node('radialGradient',{id:'staff-entertainment-falloff'});
  const center=node('stop',{offset:0}),edge=node('stop',{offset:1});
  gradient.append(center,edge);defs.append(gradient);
  const coverage=node('g'),radius=node('circle',{fill:'url(#staff-entertainment-falloff)',stroke:'none'});
  const planned=node('path',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round','stroke-opacity':.16});
  const guardCoverage=node('g',{'data-layer':'guard-coverage'});coverage.append(planned,radius,guardCoverage);
  let guardBands=null,guardKey='',guardPaths=[];
  function paintGuards(view){
   const bands=view?.bands??null,points=view?.points;
   if(!points?.length||!bands){guardCoverage.style.display='none';guardKey='';return;}
   guardCoverage.style.display='';
   if(bands!==guardBands){guardBands=bands;guardPaths=bandLayers(bands).map(b=>({radius:b.radius,path:node('path',{fill:'#55e889','fill-opacity':b.opacity,stroke:'none','fill-rule':'nonzero'})}));guardCoverage.replaceChildren(...guardPaths.map(b=>b.path));guardKey='';}
   const key=points.map(p=>p.x+':'+p.z).join('|')+'@'+view.tile;
   if(key===guardKey)return;guardKey=key;
   for(const entry of guardPaths)entry.path.setAttribute('d',circlePath(points,entry.radius*view.tile));
  }
  const world=node('g'),routes=node('g'),labels=node('g');world.append(coverage,routes);svg.append(defs,world,labels);
  let lastCoverage='',lastPlan=null;
  function paintCoverage(view){
   const plan=view?.planned?view.plan:null;
   const signature=view?[view.active,view.x,view.z,view.radius,view.edge].join('|'):'';
   if(signature===lastCoverage&&plan===lastPlan)return;
   lastCoverage=signature;lastPlan=plan;
   radius.style.display=view?.active?'':'none';
   planned.style.display=view?.planned&&view.plan?.d?'':'none';
   if(!view)return;
   if(view.active){
    radius.setAttribute('cx',view.x);radius.setAttribute('cy',view.z);radius.setAttribute('r',view.worldRadius);
    center.setAttribute('stop-color',view.color);center.setAttribute('stop-opacity',view.opacity);
    edge.setAttribute('stop-color',view.color);edge.setAttribute('stop-opacity',view.opacity*view.edge);
   }
   if(view.planned&&view.plan?.d){
    planned.setAttribute('d',view.plan.d);planned.setAttribute('stroke',view.color);
    planned.setAttribute('stroke-width',view.worldRadius*2);
   }
  }
  radius.style.display=planned.style.display='none';
  let lastPlans=null,lastRevision=-1,lastSelected=null,lastDraft=null,lastOverview=false,lastCamera='',labelPoints=[];
  function hide(){svg.setAttribute('hidden','');}
  function paint({overview,selected,draft,plans,revision,entertainment,guards}){
   if(!scene.available||(!overview&&!draft&&!entertainment?.active&&!entertainment?.planned&&!guards?.points?.length)){hide();return;}
   paintCoverage(entertainment);paintGuards(guards);
   const changed=plans!==lastPlans||revision!==lastRevision||selected!==lastSelected||draft!==lastDraft||overview!==lastOverview;
   if(changed){
    lastPlans=plans;lastRevision=revision;lastSelected=selected;lastDraft=draft;lastOverview=overview;
    routes.replaceChildren();labels.replaceChildren();labelPoints=[];lastCamera='';
    const add=(worker,plan,preview=false)=>{
     if(!plan)return;
     const active=worker===selected,col=color(worker);
     const group=node('g',{opacity:overview&&selected&&!active&&!preview ? .26 : 1});
     if(plan.d){
      // Fill the real closed circuit, not a waypoint hull. Even-odd cancels
      // retraced spurs and leaves out-and-back routes with no invented area.
      if(plan.keys.length>=3)group.append(node('path',{d:plan.d+' Z',fill:col,'fill-opacity':active||preview ? .30 : .23,'fill-rule':'evenodd',stroke:'none'}));
      group.append(node('path',{d:plan.d,stroke:'#10222c','stroke-width':active||preview?6:5,'vector-effect':'non-scaling-stroke'}));
      group.append(node('path',{d:plan.d,stroke:col,'stroke-width':active||preview?3.5:2.5,'vector-effect':'non-scaling-stroke','stroke-dasharray':preview?'7 4':'none'}));
     }
     routes.append(group);
     if(active||preview){
      for(const [index,p] of plan.waypoints.entries()){
       const marker=node('g'),circle=node('circle',{r:10,fill:'#173b4c',stroke:col,'stroke-width':2}),text=node('text',{'text-anchor':'middle',y:4,fill:'#fff','font-size':11,'font-weight':800,stroke:'none'});
       text.textContent=String(index+1);marker.append(circle,text);labels.append(marker);labelPoints.push({p,marker});
      }
     }
    };
    if(overview){for(const [worker,plan] of plans)if(worker!==selected)add(worker,plan);if(selected&&!draft)add(selected,plans.get(selected));}
    if(draft&&selected)add(selected,draft,true);
   }
   if(!routes.childNodes.length&&!labelPoints.length&&!entertainment?.active&&!(entertainment?.planned&&entertainment.plan?.d)&&!guards?.points?.length){hide();return;}
   const r=canvas.getBoundingClientRect();if(!r.width||!r.height){hide();return;}
   const project=scene.projector(r),a=project(0,.22,0),b=project(1,.22,0),c=project(0,.22,1);
   if(!a||!b||!c){hide();return;}
   const matrix=[b.x-a.x,b.y-a.y,c.x-a.x,c.y-a.y,a.x-r.left,a.y-r.top];
   if(!matrix.every(Number.isFinite)){hide();return;}
   const signature=[r.left,r.top,r.width,r.height,...matrix].join('|');
   if(signature!==lastCamera){
    lastCamera=signature;
    svg.style.left=r.left+'px';svg.style.top=r.top+'px';svg.style.width=r.width+'px';svg.style.height=r.height+'px';
    svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);world.setAttribute('transform','matrix('+matrix.join(' ')+')');
    for(const {p,marker} of labelPoints){const q=project(p.x,.22,p.z);marker.setAttribute('transform','translate('+(q.x-r.left)+' '+(q.y-r.top)+')');}
   }
   svg.removeAttribute('hidden');
  }
  return {paint,hide};
 }
 return {create,bandLayers,circlePath,guardMode};
})();
if(typeof module!=='undefined')module.exports=ParkPatrolOverlay;
