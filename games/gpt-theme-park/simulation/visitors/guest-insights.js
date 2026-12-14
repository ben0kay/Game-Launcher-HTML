'use strict';
// Read-only snapshot helpers. Called by the existing HUD traversal only on request.
const ParkGuestInsights=(()=>{
 const stages=Object.freeze({wandering:'Exploring',headingRide:'Travelling to an activity',headingShop:'Travelling to an activity',headingRest:'Travelling to an activity',headingCarnival:'Travelling to an activity',restApproach:'Travelling to an activity',queue:'Waiting',shopLine:'Waiting',carnivalWait:'Waiting',riding:'On rides / at shows',shopInside:'Inside shops / services',shopEntry:'Entering or exiting facilities',shopExit:'Entering or exiting facilities',queueExit:'Entering or exiting facilities',carnivalExit:'Entering or exiting facilities',resting:'Resting',carnivalPlay:'Playing carnival games',leaving:'Leaving park'});
 const lowStamina=30; // Reporting threshold only; does not change guest decisions.
 function create(ageProfiles){
  const ages=new Map(ageProfiles.map(p=>[p.label,{label:p.label,count:0,moodSum:0,moodCount:0,tired:0,activities:new Map()}]));
  const access=new Map(),activities=new Map();let count=0,tired=0;
  const add=(map,key)=>map.set(key,(map.get(key)??0)+1);
  function observe(g){
   if(!g.inside)return;
   count++;
   const label=g.ageGroup||'Unknown';
   if(!ages.has(label))ages.set(label,{label,count:0,moodSum:0,moodCount:0,tired:0,activities:new Map()});
   const age=ages.get(label);age.count++;
   if(Number.isFinite(g.mood)){age.moodSum+=g.mood;age.moodCount++}
   if(Number.isFinite(g.stamina)&&g.stamina<=lowStamina){tired++;age.tired++}
   add(access,g.accessibility||'Unknown');
   const activity=g.stage==='shopInside'&&g.shopPair?'Sports':g.stage==='shopInside'&&g.shopWalkthrough?'Walking through experiences':g.stage==='shopInside'&&g.shopActivity==='dining'?'Dining':stages[g.stage]??'Other activity';
   add(activities,activity);add(age.activities,activity);
  }
  const rows=map=>Array.from(map,([label,count])=>({label,count}));
  const snapshot=()=>({count,tired,lowStamina,ages:Array.from(ages.values(),a=>({label:a.label,count:a.count,mood:a.moodCount?Math.round(a.moodSum/a.moodCount):null,tired:a.tired,activities:rows(a.activities)})),access:rows(access),activities:rows(activities)});
  return {observe,snapshot};
 }
 function feedback(snapshot,demand=[]){
  const out=[];
  if(snapshot?.tired)out.push(snapshot.tired+' of '+snapshot.count+' guests have '+snapshot.lowStamina+'% stamina or less. Check seating and reachable rest facilities.');
  for(const row of demand){
   if(row.missed<5){
    if(row.waiting>0&&row.capacity>0&&row.occupied>=row.capacity)out.push(row.label+': '+row.waiting+' waiting; '+row.occupied+' / '+row.capacity+' recorded places occupied. Check open capacity and access in Facility Demand.');
    continue;
   }
   let action='Check the Facility Demand panel.';
   if(row.reason==='No facility')action='Consider adding a facility for this need.';
   else if(row.reason==='No reachable entrance')action='Check paths and facility entrances.';
   else if(row.reason==='Facilities closed or building')action='Check operating status and construction.';
   else if(row.reason==='No suitable facility')action='Check facility eligibility and service options.';
   else if(row.reason==='Too expensive')action='Review guest prices.';
   else if(row.reason==='Full')action='Review service capacity and queues.';
   out.push(row.label+': '+row.missed+' missed services over the past park day'+(row.reason?' (leading reason: '+row.reason+')':'')+'. '+action);
  }
  return out;
 }
 return {create,feedback};
})();
if(typeof module!=='undefined')module.exports=ParkGuestInsights;
