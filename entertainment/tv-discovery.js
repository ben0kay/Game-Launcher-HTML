'use strict';
(function(root){const D=typeof module==='object'&&module.exports?require('./discovery-model.js'):root.EntertainmentDiscovery;
 const categories=Object.freeze([{id:'all',label:'All series'},{id:'tv-trending',label:'Trending'},{id:'tv-popular',label:'Popular'},{id:'tv-top-rated',label:'Top rated'},{id:'tv-new',label:'New series'},{id:'tv-returning',label:'Returning'},{id:'tv-on-air',label:'On the air'},{id:'tv-schedule',label:'Episodes · CA'}].map(Object.freeze));
 const api=D.create('tv',categories);if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentTV=api})(typeof globalThis==='undefined'?this:globalThis);
