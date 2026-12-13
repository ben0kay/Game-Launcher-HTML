'use strict';
(function(R){
 // Illustrative diesel-electric specification, not a certified prototype.
 const definitions=Object.freeze({
  'diesel-01':Object.freeze({id:'diesel-01',name:'Diesel electric locomotive',mass:120000,power:2000000,tractiveEffort:180000,brakeEffort:84000,rollingCoefficient:.0018,dragCoefficient:7,maxSpeed:100/3.6,length:6.6}),
  'coach-01':Object.freeze({id:'coach-01',name:'Future passenger coach',mass:42000,power:0,tractiveEffort:0,brakeEffort:26000,rollingCoefficient:.002,dragCoefficient:2,maxSpeed:120/3.6,length:24})
 });
 function consist(ids=['diesel-01']){
  const vehicles=ids.map(id=>{if(!definitions[id])throw Error('Unknown vehicle: '+id);return definitions[id];});
  if(!vehicles.length||vehicles[0].power<=0)throw Error('A powered lead vehicle is required');
  const total={mass:0,power:0,tractiveEffort:0,brakeEffort:0,rollingForce:0,dragCoefficient:0,maxSpeed:Infinity,length:0};
  for(const v of vehicles){for(const k of ['mass','power','tractiveEffort','brakeEffort','dragCoefficient','length'])total[k]+=v[k];total.rollingForce+=v.mass*9.81*v.rollingCoefficient;total.maxSpeed=Math.min(total.maxSpeed,v.maxSpeed);}
  return Object.freeze({...total,vehicles:Object.freeze([...ids])});
 }
 R.vehicles={definitions,consist};
})(globalThis.Rail);
