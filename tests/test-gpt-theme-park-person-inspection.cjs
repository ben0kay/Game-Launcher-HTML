'use strict';
const {readStaff}=require('../games/gpt-theme-park/simulation/visitors/route-preview.js');
function verify(readStaff){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const center=k=>({x:k,z:0}),net={paths:new Set([0,1,2,3]),neighbors:k=>[k-1,k+1].filter(x=>x>=0&&x<4)};
 const worker={x:0,z:0,node:0,target:1,record:{}},xs=p=>p.map(q=>q.x).join(',');
 const target={entry:3,route:[1,2,3,-1],waypoints:[{x:4,z:0},{x:5,z:0}],exitPoint:center(3)};
 assert(xs(readStaff({...worker,job:{target,phase:'approach'}},net,center))==='0,1,2,3,4,5','job approach');
 assert(xs(readStaff({...worker,job:{target,phase:'approach',local:true,route:[1,2,3],index:1}},net,center))==='0,1,2,3','local job');
 assert(xs(readStaff({...worker,x:4,job:{target,phase:'enter',index:1}},net,center))==='4,5','service entry');
 assert(xs(readStaff({...worker,x:5,job:{target,phase:'exit',index:0},rest:{phase:'approach'}},net,center))==='5,4,3','service exit priority');
 assert(readStaff({...worker,job:{target,phase:'work'}},net,center).length===0,'stationary job');
 const rest={entry:3,site:{route:target.route,door:{x:4,z:0}}};
 assert(xs(readStaff({...worker,rest:{...rest,phase:'approach'}},net,center))==='0,1,2,3,4','welfare approach');
 assert(xs(readStaff({...worker,x:3,rest:{...rest,phase:'enter'}},net,center))==='3,4','welfare enter');
 assert(xs(readStaff({...worker,x:4,rest:{...rest,phase:'exit'}},net,center))==='4,3','welfare exit');
 assert(readStaff({...worker,rest:{...rest,phase:'resting'}},net,center).length===0,'resting');
 assert(xs(readStaff({...worker,record:{patrol:[3,0]},routes:[target.route],goal:0},net,center))==='0,1,2,3','patrol');
 assert(xs(readStaff(worker,net,center))==='0,1','unplanned current hop');
 assert(xs(readStaff({...worker,roaming:{goal:3,next:target.route}},net,center))==='0,1,2,3','complete committed roaming route');
 assert(readStaff({...worker,payrollPaused:true},net,center).length===0,'payroll pause');
 assert(readStaff({...worker,hidden:true},net,center).length===0,'hidden');
 assert(xs(readStaff({...worker,job:{target:{...target,route:[1,0,3,-1]},phase:'approach'}},net,center))==='0,1','cycle bounded, no fabricated corridor');
 assert(xs(readStaff({...worker,job:{target:{...target,route:[1,3,3,-1]},phase:'approach'}},net,center))==='0,1','invalid edge');
 const frozen=Object.freeze({...worker,job:Object.freeze({target:Object.freeze(target),phase:'approach'})});readStaff(frozen,net,center);
}
verify(readStaff);
console.log('Staff route preview fixtures passed');
