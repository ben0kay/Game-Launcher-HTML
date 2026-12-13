'use strict';
(function(root){const D=typeof module==='object'&&module.exports?require('./discovery-model.js'):root.EntertainmentDiscovery;const api=D.create('movie',D.movieCategories);if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentMovies=api})(typeof globalThis==='undefined'?this:globalThis);
