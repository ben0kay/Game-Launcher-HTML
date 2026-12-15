'use strict';
const ParkEntertainmentPanel=(()=>{
 const color='#f377be',opacity=.38;
 function create({$,model,view,onChange}){
  const section=$('staff-entertainment'),planned=$('staff-entertainment-plan'),details=$('staff-entertainment-details');
  const number=new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
  const impact=['happiness','boredom'];
  planned.onchange=onChange;
  details.ontoggle=onChange;
  function paint(service,worker,minute){
   const state=view();
   section.hidden=!state;
   if(!state)return;
   $('staff-entertainment-status').textContent=state.status+' · '+state.radius+'-tile radius · '+
    (state.plan?'Assigned patrol':worker.record.patrol?'Patrol disconnected':'Automatic roaming');
   planned.disabled=!state.plan;
   if(!details.open)return;
   const stats=service.statistics(worker.id,minute);
   for(const key of ['encounters','unique','welcome','queue',...impact]){
    const cell=$('staff-entertainment-'+key),value=number.format(stats[key]);
    if(cell.textContent!==value)cell.textContent=value;
   }
  }
  function mapGroups(){
   const state=view();
   if(!state)return [];
   const groups=[];
   if(state.plan&&planned.checked)groups.push({id:'entertainer-plan',label:'Planned patrol coverage',
    lines:[state.plan.corners],stroke:color,alpha:.16,width:state.radius*model.TILE*2});
   if(state.active)groups.push({id:'entertainer-live',label:'Live entertainer coverage',fill:color,
    radial:{x:state.x,z:state.z,r:state.radius*model.TILE,edge:state.edge,opacity}});
   return groups;
  }
  return {paint,mapGroups,planned:()=>planned.checked,color,opacity};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEntertainmentPanel;
