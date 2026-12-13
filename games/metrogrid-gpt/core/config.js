'use strict';
const MetroConfig=(()=>{
 const map=Object.freeze({cells:128,cellMetres:16,chunkCells:16,roadNodeCells:10});
 const categories=Object.freeze([Object.freeze({id:"roads",label:"Roads"}),Object.freeze({id:"highways",label:"Highways"}),Object.freeze({id:"rural",label:"Rural"})]);
 const {roadTypes,type,width,totalWidth}=MetroRoadProfiles;
 return Object.freeze({map,trafficSide:'right',categories,roadTypes,type,width,totalWidth});
})();
