'use strict';
const MetroRoadProfiles=(function profileFactory(){
 const asphalt={surface:"asphalt",asphalt:"#414951",edge:"#a5a69c",marking:"#e6d6a0",laneMarking:"#d4dce0",medianColor:"#64765b",laneWidth:3.25,shoulderWidth:.75,sidewalkWidth:1.5,medianWidth:0};
 const rows=[
  {id:"local-two-lane",label:"Two-lane road",category:"roads",lanesForward:1,lanesBackward:1,speedKph:40,buildable:true},
  {id:"local-three-lane",label:"Three-lane road (2+1)",category:"roads",lanesForward:2,lanesBackward:1,speedKph:50},
  {id:"arterial-four-lane",label:"Four-lane road",category:"roads",lanesForward:2,lanesBackward:2,speedKph:60},
  {id:"arterial-six-lane",label:"Six-lane road",category:"roads",lanesForward:3,lanesBackward:3,speedKph:60},
  {id:"highway-six-lane",label:"Six-lane highway",category:"highways",lanesForward:3,lanesBackward:3,speedKph:100,laneWidth:3.6,shoulderWidth:2,sidewalkWidth:0,medianWidth:3,controlledAccess:true},
  {id:"rural-dirt-road",label:"Dirt road",category:"rural",lanesForward:1,lanesBackward:1,speedKph:30,laneWidth:2.75,shoulderWidth:.5,sidewalkWidth:0,surface:"dirt",asphalt:"#a68b69",edge:"#bba783",marking:null}
 ];
 const roadTypes=Object.freeze(rows.map(row=>Object.freeze({...asphalt,buildable:true,controlledAccess:false,...row})));
 const byId=new Map();for(const t of roadTypes){
  if(byId.has(t.id)||![t.lanesForward,t.lanesBackward].every(n=>Number.isInteger(n)&&n>=0)||t.lanesForward+t.lanesBackward===0||![t.laneWidth,t.speedKph].every(n=>Number.isFinite(n)&&n>0)||![t.shoulderWidth,t.sidewalkWidth,t.medianWidth].every(n=>Number.isFinite(n)&&n>=0))throw Error("Invalid road profile: "+t.id);
  byId.set(t.id,t);
 }
 const type=id=>byId.get(id);
 const width=t=>(t.lanesForward+t.lanesBackward)*t.laneWidth+t.medianWidth+2*t.shoulderWidth;
 const totalWidth=t=>width(t)+2*t.sidewalkWidth;
 const divider=t=>(t.lanesBackward-t.lanesForward)*t.laneWidth/2;
 function markingOffsets(t){const center=divider(t),lanes=[];for(let i=1;i<t.lanesForward;i++)lanes.push(center+t.medianWidth/2+i*t.laneWidth);for(let i=1;i<t.lanesBackward;i++)lanes.push(center-t.medianWidth/2-i*t.laneWidth);return {divider:center,lanes,median:t.medianWidth?[center-t.medianWidth/2,center+t.medianWidth/2]:[]};}
 // Signed offset in metres from the segment axis (positive toward its right).
 // Lane zero is closest to the directional divider; reverse preserves orientation.
 function laneOffset(t,direction,index){
  if(!["forward","backward"].includes(direction)||!Number.isInteger(index)||index<0||index>=(direction==="forward"?t.lanesForward:t.lanesBackward))return null;
  const center=divider(t);
  const distance=t.medianWidth/2+(index+.5)*t.laneWidth;
  return center+(direction==="forward"?distance:-distance);
 }
 function lanes(edge){
  const t=type(edge.typeId);if(!t)return [];
  const result=[];for(const [direction,count] of [["forward",t.lanesForward],["backward",t.lanesBackward]])for(let index=0;index<count;index++)result.push({id:edge.id+":"+direction+":"+index,direction,index,offset:laneOffset(t,direction,index),from:direction==="forward"?edge.a:edge.b,to:direction==="forward"?edge.b:edge.a,speedKph:edge.speedLimitKph??t.speedKph});
  return result;
 }
 return Object.freeze({roadTypes,type,width,totalWidth,divider,markingOffsets,laneOffset,lanes});
})();
