'use strict';
// Compatibility facade for the existing preset registry and tests.
const ParkMiniatureRailwayTrack=typeof ParkLittleMeadowRailwayTrack!=='undefined'?ParkLittleMeadowRailwayTrack:require('../buildings/rides/children/little-meadow-railway/track.js');
if(typeof module!=='undefined')module.exports=ParkMiniatureRailwayTrack;
