'use strict';
const MetroConfig=(function configFactory(){
 const map=Object.freeze({cells:128,cellMetres:16,chunkCells:16});
 const categories=Object.freeze([Object.freeze({id:"roads",label:"Roads"})]);
 const roadTypes=Object.freeze([Object.freeze({id:"local-two-lane",category:"roads",label:"Two-lane road",lanesForward:1,lanesBackward:1,laneWidth:3.25,shoulderWidth:0.75,sidewalkWidth:1.5,speedKph:40,asphalt:"#414951",edge:"#a5a69c",marking:"#e6d6a0"})]);
 const types=new Map(roadTypes.map(t=>[t.id,t]));
 const width=t=>(t.lanesForward+t.lanesBackward)*t.laneWidth+2*t.shoulderWidth;
 return Object.freeze({map,categories,roadTypes,type:id=>types.get(id),width});
})();
