'use strict';
const ParkEntertainmentPanel=(()=>{
 const color='#f377be',opacity=.38;
 function create({inspector,model,view,getService,getMinute,onChange}){
  const {$,text}=inspector;
  const planned=$('staff-entertainment-plan'),details=$('staff-entertainment-details');
  const number=new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
  const counters=['encounters','unique','welcome','queue','happiness','boredom'];
  const section={
   id:'staff-entertainment',kind:'staff',root:'staff-entertainment',
   matches:({person})=>person.roleId==='entertainer'&&!!getService(),
   paint({person:worker}){
    const state=view();
    if(!state)return;
    text('staff-entertainment-status',state.status+' · '+state.radius+'-tile radius · '+
     (state.plan?'Assigned patrol':worker.record.patrol?'Patrol disconnected':'Automatic roaming'));
    planned.disabled=!state.plan;
    if(!details.open)return;
    const stats=getService().statistics(worker.id,getMinute());
    for(const key of counters)text('staff-entertainment-'+key,number.format(stats[key]));
   },
   bind(on){
    on('staff-entertainment-plan','change',onChange);
    on('staff-entertainment-details','toggle',onChange);
   }
  };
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
  return {section,mapGroups,planned:()=>planned.checked,color,opacity};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEntertainmentPanel;
