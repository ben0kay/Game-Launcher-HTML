'use strict';
const ParkPersonStaffSections=(()=>{
 function identity(worker){
  return {
   name:worker.name+' · '+worker.age,
   profile:worker.role+' · '+worker.stars+'/5 stars · '+ParkStaff.walkingPace(worker).toFixed(2)+' units/s'
  };
 }
 function register(inspector,{model,getCrew,getMinute,getPatrol,setPatrol,togglePatrol,undoPatrol,assign,changed,toast}){
  const {$,text}=inspector;
  const staff=()=>true;
  const assignmentLabels={ride_attendant:'ride',medic:'Trauma Centre'};
  inspector.register({id:'staff-status',kind:'staff',root:'staff-status',matches:staff,paint({person:worker}){
   const draft=getPatrol();
   text('staff-wage','$'+model.staffDailyWage(worker.record.id,worker.stars)+'/park day'+(worker.payrollPaused?' · Payroll paused':''));
   text('staff-task',draft?'Patrol points '+draft.points.length+'/'+ParkStaffPatrol.maxPoints+' · '+
    (draft.points.length>=ParkStaffPatrol.minPoints?'Add point or Done · RMB undo':'Tap a connected public path · RMB undo'):ParkStaff.activity(worker));
  }});
  inspector.register({id:'staff-welfare',kind:'staff',root:'staff-welfare',matches:staff,paint({person:worker}){
   const crew=getCrew();
   const mood=ParkStaff.moodFactors(worker,getMinute());
   text('staff-mood-factors',mood);
   $('staff-mood-factors').hidden=!mood;
   const training=crew.trainingInfo(worker);
   $('staff-training-status').hidden=!training;
   text('staff-training-status',training?training.name+' · '+training.percent+'% · '+training.status+' · '+Math.ceil(training.remaining)+' park min left':'');
   const retention=crew.retentionInfo(worker),status=crew.retentionStatus(worker);
   $('staff-retention-status').hidden=!status;
   text('staff-retention-status',status);
   $('staff-retention-status').toggleAttribute('data-retention-warning',retention.warning||retention.leaving);
  }});
  inspector.register({id:'staff-patrol',kind:'staff',root:'staff-patrol-actions',matches:({person})=>person.roleId!=='ride_attendant',
   paint({person:worker}){
    const draft=getPatrol();
    text('staff-patrol',draft?'Cancel':worker.record.patrol?'Edit patrol':'Set patrol');
    $('staff-patrol-undo').hidden=!draft;
    $('staff-patrol-done').hidden=!draft;
    $('staff-patrol-undo').disabled=!draft?.points.length;
    $('staff-patrol-done').disabled=(draft?.points.length??0)<ParkStaffPatrol.minPoints;
    $('staff-clear-patrol').hidden=!worker.record.patrol||!!draft;
   },
   bind(on){
    on('staff-patrol','click',togglePatrol);
    on('staff-patrol-undo','click',undoPatrol);
    on('staff-patrol-done','click',({person})=>{
     if(!getCrew().setPatrol(person,getPatrol().points)){toast('Patrol is no longer connected');return}
     setPatrol(null);
     toast('Patrol loop assigned');
     changed('patrol');
    });
    on('staff-clear-patrol','click',({person})=>{
     if(getCrew().clearPatrol(person))changed('patrol');
    });
   }});
  inspector.register({id:'staff-assignment',kind:'staff',root:'staff-assignment-actions',matches:({person})=>Object.hasOwn(assignmentLabels,person.roleId),
   paint({person:worker}){
    const assigned=worker.record.assignment;
    text('staff-assign-ride',(assigned?'Reassign ':'Assign ')+assignmentLabels[worker.roleId]);
    $('staff-clear-assignment').hidden=!assigned;
    text('staff-assignment-label',assigned?(model.items[assigned.assetId]?.name??'Ride')+' · '+assigned.owner:'Automatic assignment');
   },
   bind(on){
    on('staff-assign-ride','click',({person})=>assign(person));
    on('staff-clear-assignment','click',({person})=>{
     if(!getCrew().clearAssignment(person))return;
     changed('assignment');
     toast('Automatic assignment enabled');
    });
   }});
 }
 return {identity,register};
})();
