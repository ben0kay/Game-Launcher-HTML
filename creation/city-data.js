'use strict';
// CITY-02: editable preset and land-use descriptors. All lengths are metres.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusCityData=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const layouts=Object.freeze({grid:'Grid',organic:'Organic',radial:'Radial',hybrid:'Hybrid'});
 const roadClasses=Object.freeze({local:Object.freeze({label:'Local street',lanes:2}),collector:Object.freeze({label:'Collector',lanes:2}),arterial:Object.freeze({label:'Arterial',lanes:4})});
 const presets=Object.freeze({
  town:Object.freeze({label:'Small town',layout:'organic',curvature:45,density:100,hierarchy:4,collectorWidth:18,arterialWidth:26,width:800,depth:800,spacing:110,variation:28,roadWidth:12,center:45,green:18,industry:10}),
  suburb:Object.freeze({label:'Suburban district',layout:'organic',curvature:70,density:85,hierarchy:5,collectorWidth:20,arterialWidth:30,width:1600,depth:1200,spacing:155,variation:38,roadWidth:14,center:25,green:22,industry:8}),
  city:Object.freeze({label:'Balanced city',layout:'hybrid',curvature:50,density:100,hierarchy:4,collectorWidth:24,arterialWidth:36,width:1600,depth:1600,spacing:100,variation:20,roadWidth:16,center:62,green:13,industry:18}),
  downtown:Object.freeze({label:'Dense downtown',layout:'grid',curvature:0,density:110,hierarchy:4,collectorWidth:28,arterialWidth:40,width:1200,depth:1200,spacing:75,variation:10,roadWidth:20,center:85,green:7,industry:8}),
  industrial:Object.freeze({label:'Industrial district',layout:'grid',curvature:0,density:85,hierarchy:4,collectorWidth:32,arterialWidth:46,width:2000,depth:1400,spacing:180,variation:25,roadWidth:24,center:22,green:8,industry:65})
 });
 const ranges=Object.freeze({width:[500,4000],depth:[500,4000],spacing:[60,260],variation:[0,60],roadWidth:[8,30],collectorWidth:[12,40],arterialWidth:[16,50],density:[50,150],curvature:[0,100],hierarchy:[2,8],center:[0,100],green:[0,60],industry:[0,80]});
 const defaults=Object.freeze({seed:'Nexus-City-01',preset:'town',...Object.fromEntries(Object.entries(presets.town).filter(([k])=>k!=='label'))});
 const uses=Object.freeze([{id:'residential',label:'Residential'},{id:'commercial',label:'Commercial'},{id:'industrial',label:'Industrial'},{id:'civic',label:'Civic'},{id:'green',label:'Green space'}].map(Object.freeze));
 return Object.freeze({presets,ranges,defaults,uses,layouts,roadClasses});
});
