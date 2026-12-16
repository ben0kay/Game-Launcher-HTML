'use strict';
// Compatibility facade for the existing preset registry and tests.
const ParkCoaster=typeof ParkSkyloopTrack!=='undefined'?ParkSkyloopTrack:require('../buildings/rides/thrill/skyloop/track.js');
if(typeof module!=='undefined')module.exports=ParkCoaster;
