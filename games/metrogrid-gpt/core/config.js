'use strict';
const MetroConfig=(()=>{
 const map=Object.freeze({cells:128,cellMetres:16,chunkCells:16,roadNodeCells:10});
 const categories=Object.freeze([Object.freeze({id:"roads",label:"Roads"}),Object.freeze({id:"highways",label:"Highways"}),Object.freeze({id:"rural",label:"Rural"})]);
 const {roadTypes,type,width,totalWidth}=MetroRoadProfiles;
 const traffic=Object.freeze({stepSeconds:1/30,maxCars:64,spawnSeconds:2.5,searchLimit:1500,carLength:4.4,followingGap:3,acceleration:3,braking:5,turnSpeed:5,stopSeconds:.65});
 return Object.freeze({map,traffic,trafficSide:'right',categories,roadTypes,type,width,totalWidth});
})();
