'use strict';
// Little Meadow Railway's independently authored preset circuit.
const ParkLittleMeadowRailwayTrack=(()=>{
 const T=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('../../../../../simulation/tracks/track-core.js');
 // Flat stadium-shaped miniature railway; station occupies the front straight.
 const railPoints=[],radius=4,halfStraight=4.7,railY=.25;
 const railAdd=(x,z)=>railPoints.push({x,y:railY,z});
 for(let i=0;i<=20;i++)railAdd(-halfStraight+2*halfStraight*i/20,radius);
 for(let i=1;i<=24;i++){const a=Math.PI*i/24;railAdd(halfStraight+radius*Math.sin(a),radius*Math.cos(a))}
 for(let i=1;i<=20;i++)railAdd(halfStraight-2*halfStraight*i/20,-radius);
 for(let i=1;i<24;i++){const a=Math.PI*i/24;railAdd(-halfStraight-radius*Math.sin(a),-radius*Math.cos(a))}
 const railway=T.createCircuit({points:railPoints,station:8,carSpacing:2.55,cars:3,width:20,depth:16,
  speeds:{flat:2.2,uphill:2.2,downhill:2.2,min:.65,departure:3,arrival:3}});
 const miniatureRailway=Object.freeze({...railway,placement:T.placementTimeline(railway.samples)});
 return miniatureRailway;
})();
if(typeof module!=='undefined')module.exports=ParkLittleMeadowRailwayTrack;
