'use strict';
// One versioned feature-owned key; invalid data is never overwritten.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./codex-model.js'):root.TechDeskCodex);if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskStorage=api})(globalThis,function(M){
 const KEY='nexus-techdesk-v1';
 function open(storage){let raw=storage.getItem(KEY),state=raw===null?M.initial():M.validate(JSON.parse(raw));return Object.freeze({get state(){return M.validate(state)},save(next){const valid=M.validate(next);if(storage.getItem(KEY)!==raw)throw Error('Library changed in another tab. Reload before saving.');const encoded=JSON.stringify(valid);storage.setItem(KEY,encoded);raw=encoded;state=valid;return M.validate(state)},export(){return JSON.stringify(M.validate(state),null,2)}})}
 return Object.freeze({KEY,open});
});
