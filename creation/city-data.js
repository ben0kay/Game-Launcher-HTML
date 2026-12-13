'use strict';
// CITY-01: editable preset and land-use descriptors. All lengths are metres.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusCityData=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const presets=Object.freeze({
  town:Object.freeze({label:'Small town',width:800,depth:800,spacing:110,variation:28,roadWidth:12,center:45,green:18,industry:10}),
  suburb:Object.freeze({label:'Suburban district',width:1600,depth:1200,spacing:155,variation:38,roadWidth:14,center:25,green:22,industry:8}),
  city:Object.freeze({label:'Balanced city',width:1600,depth:1600,spacing:100,variation:20,roadWidth:16,center:62,green:13,industry:18}),
  downtown:Object.freeze({label:'Dense downtown',width:1200,depth:1200,spacing:75,variation:10,roadWidth:20,center:85,green:7,industry:8}),
  industrial:Object.freeze({label:'Industrial district',width:2000,depth:1400,spacing:180,variation:25,roadWidth:24,center:22,green:8,industry:65})
 });
 const ranges=Object.freeze({width:[500,4000],depth:[500,4000],spacing:[60,260],variation:[0,60],roadWidth:[8,30],center:[0,100],green:[0,60],industry:[0,80]});
 const defaults=Object.freeze({seed:'Nexus-City-01',preset:'town',...Object.fromEntries(Object.entries(presets.town).filter(([k])=>k!=='label'))});
 const uses=Object.freeze([{id:'residential',label:'Residential'},{id:'commercial',label:'Commercial'},{id:'industrial',label:'Industrial'},{id:'civic',label:'Civic'},{id:'green',label:'Green space'}].map(Object.freeze));
 return Object.freeze({presets,ranges,defaults,uses});
});
