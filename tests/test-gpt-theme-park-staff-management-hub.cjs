'use strict';
const assert=require('node:assert/strict');
const Hub=require('../games/gpt-theme-park/ui/staff/management-hub.js');
const roles={mechanic:{id:'mechanic',name:'Mechanic',recruitable:true,patrolColor:'#61a9f1'},janitor:{id:'janitor',name:'Janitor',recruitable:true,management:{panel:'cleanliness'}},security:{id:'security',name:'Security',recruitable:true,management:{panel:'security'}},medic:{id:'medic',name:'Medic'}};
const cats=Hub.categories(roles);
assert.deepEqual(cats.map(c=>c.id),['all','mechanic','janitor','security']);
assert.equal(Hub.selection(cats,'staff'),'all');assert.equal(Hub.selection(cats,'staff','Mechanic'),'mechanic');assert.equal(Hub.selection(cats,'cleanliness'),'janitor');assert.equal(Hub.selection(cats,'security'),'security');assert.equal(Hub.selection(cats,'finance'),null);
assert(Hub.matches('all',{roleId:'security'}));assert(!Hub.matches('all',{}));assert(Hub.matches('mechanic',{roleId:'mechanic'}));assert(!Hub.matches('mechanic',{roleId:'security'}));assert(!Hub.matches(null,{roleId:'mechanic'}));
console.log('STAFF-UI-01A: role registry, special-panel routing and highlight selection passed.');
