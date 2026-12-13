'use strict';
(function(F){
// Authoritative authored world records, independent of render residency.
const records=Object.freeze([]);
function inChunk(cx,cz){const s=F.config.chunk;return records.filter(r=>r.x>=cx*s&&r.x<(cx+1)*s&&r.z>=cz*s&&r.z<(cz+1)*s);}
function excludes(x,z){return records.some(r=>(x-r.x)**2+(z-r.z)**2<(r.clearRadius||0)**2);}
F.locations={records,inChunk,excludes};
})(globalThis.Frost);
