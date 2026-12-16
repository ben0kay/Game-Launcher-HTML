'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const M=require(path.join(root,'model.js'));
const groups=M.catalogue.facilities.groups;
const byKey=Object.fromEntries(groups.map(g=>[g.key,g]));
assert.equal(new Set(groups.map(g=>g.key)).size,groups.length);
const expected=[
  {
    "key": "transport",
    "title": "Transport",
    "symbol": "facility-transport",
    "future": [
      "Monorail station",
      "Cable car station",
      "Railway station",
      "Shuttle boat terminal"
    ]
  },
  {
    "key": "logistics",
    "title": "Industrial & Logistics",
    "symbol": "facility-logistics",
    "future": [
      "Central warehouse",
      "Delivery depot",
      "Central kitchen",
      "Vehicle depot"
    ]
  },
  {
    "key": "hospitality",
    "title": "Hospitality",
    "symbol": "facility-hospitality",
    "future": [
      "Hotel",
      "Holiday cabins",
      "VIP lounge",
      "Conference centre"
    ]
  },
  {
    "key": "guest_services",
    "title": "Guest Services",
    "symbol": "facility-guest-services",
    "future": [
      "Information booth",
      "Lost property office",
      "Locker facility",
      "Family care centre",
      "Mobility hire centre"
    ]
  }
];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const g of expected){
 const actual=byKey[g.key];
 assert(actual,g.key+' group is missing');
 assert.equal(actual.title,g.title);
 assert.equal(actual.symbol,g.symbol);
 assert.deepEqual(actual.future,g.future);
 assert.deepEqual(actual.ids,[],g.key+' should not register placeable placeholders');
 assert(html.includes('id="'+g.symbol+'"'),g.key+' icon is missing');
 for(const name of g.future)assert(!Object.values(M.items).some(a=>a.name===name),name+' should remain catalogue-only');
}
assert.equal(byKey.medical.title,'Medical & Emergency');
assert(byKey.medical.ids.includes('trauma_centre'));
assert(M.items.trauma_centre.medicalFacility.capacity>0);
assert(!byKey.medical.future.includes('First aid stall'));
assert(byKey.medical.future.includes('Fire station'));
assert(!byKey.staff.future?.includes('Information booth'));
assert(byKey.staff.ids.includes('recruitment'));
assert(byKey.security.ids.includes('security_office'));
assert(byKey.hygiene.ids.includes('restroom'));
assert(byKey.waste.ids.includes('bin'));
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
assert(app.includes("function makePlaceholder(c,name){return makeItem(c,null,name,'Coming later')}"));
assert(app.includes('row.disabled=true'));
const sw=fs.readFileSync(path.join(root,'park-sw.js'),'utf8');
for(const file of ['assets/registry.js','ui/styles/navy.css']){
 const url=html.match(new RegExp(file.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];
 assert(url&&sw.includes(url),file);
}
console.log('Theme Park facility category and placeholder checks passed.');
