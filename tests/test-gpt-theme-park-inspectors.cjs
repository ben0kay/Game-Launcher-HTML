'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const C=require(root+'simulation/facilities/carnival.js');
const Inspector=require(root+'ui/inspectors/structure-inspector.js');

// Use the real inspector markup so visibility checks follow the production ancestry.
const html=fs.readFileSync(path.join(__dirname,root,'index.html'),'utf8');
const start=html.indexOf('<section id="structure-panel"');
const markup=html.slice(start,html.indexOf('<section id="category-panel"',start));
const ids=new Map();
const doc={activeElement:null,getElementById:id=>ids.get(id)??stack[0]?.find(id),createElement:tag=>element(tag)};
function element(tag,attrs=''){
 const node={tag,children:[],parentElement:null,hidden:/\bhidden\b/.test(attrs),value:'',style:{},dataset:{},textContent:'',events:{},
  setAttribute(key,value){this[key]=String(value);},
  get valueAsNumber(){return this.value===''?NaN:Number(this.value);},
  get lastElementChild(){return this.children.at(-1);},
  appendChild(child){this.append(child);return child;},
  append(...children){for(const child of children){child.parentElement=this;this.children.push(child);}},
  remove(){const list=this.parentElement.children;list.splice(list.indexOf(this),1);this.parentElement=null;},
  find(id){if(this.id===id)return this;for(const child of this.children){const match=child.find(id);if(match)return match;}},
  contains(other){return other===this||this.children.some(child=>child.contains(other));},
  closest(selector){
   const match=selector==='[hidden]'?this.hidden:this.className?.split(' ').includes(selector.slice(1));
   return match?this:this.parentElement?.closest(selector)??null;
  },
  querySelector(selector){return this.children.find(child=>child.tag===selector);},
  addEventListener(event,callback){assert(!this.events[event]);this.events[event]=callback;},
  focus(){doc.activeElement=this;}
 };
 const id=attrs.match(/\bid="([^"]+)"/)?.[1];
 if(id){assert(!ids.has(id),id);ids.set(id,node);}
 node.className=attrs.match(/\bclass="([^"]+)"/)?.[1];
 return node;
}
const stack=[element('root')];
for(const [,close,tag,attrs] of markup.matchAll(/<(\/?)([a-z][\w-]*)([^>]*)>/gi)){
 if(close){assert.equal(stack.pop().tag,tag);continue;}
 const node=element(tag,attrs);
 stack.at(-1).append(node);
 if(tag!=='input'&&tag!=='br'&&!attrs.trim().endsWith('/'))stack.push(node);
}
assert.equal(stack.length,1);
const $=doc.getElementById,fire=(id,event)=>$(id).events[event]();
assert.match(markup,/aria-label="Close structure inspector"/);
assert.match(markup,/aria-label="Building condition"/);
assert.match(markup,/for="shop-price"/);

const paths=[39,38,37].map(z=>({id:'plaza',x:19,z,rot:0}));
for(let x=7;x<=35;x++)if(x!==19)paths.push({id:'plaza',x,z:37,rot:0});
const make=(id,x,z)=>({id,x,z,rot:0});
const restroom=make('restroom',11,35),restaurant=make('restaurant',21,31);
const lounge=make('staff_lounge',7,34),club=make('recruitment',7,30);
const ride=make('mini_roundabout',17,34),game=make('carnival_water_blaster',31,34);
const tree=make('tree',16,31);
const state={...M.defaults(),builds:[...paths,restroom,restaurant,lounge,club,ride,game,tree]};
const visitors=V.create({random:()=>.5,cap:1});
visitors.updateNetwork(state.builds);
const worker={name:'Avery',stamina:42,mood:80};
const resting=[worker];
const crew={workers:[],loungeInfo:b=>b===lounge?{capacity:10,connected:true,occupants:resting}:null,
 eject(w){assert.equal(w,worker);resting.pop();return true;}};
let building,previews=0,clockUpdates=0,staffPaints=0,rosterBuilding,assignedCall,clearedCall;
const inspector=Inspector.create({document:doc,model:M,carnival:C,getBuilding:()=>building,
 getRuntime:()=>({state,visitors,crew}),preview:()=>previews++,constructionETA:()=> '5s',
 actions:{invalidate(){},paintClock(){clockUpdates++;},paintStaff(){staffPaints++;},
  openStaffRoster(b){rosterBuilding=b;},openRecruitment(){},beginTrack(){},assignRideFromInspector(b,id){assignedCall=[b,id]},clearRideAssignment(b){clearedCall=b}}});
function select(b){building=b;$('structure-panel').hidden=false;inspector.paint();}
function hidden(id){return !!$(id).closest('[hidden]');}
const firstShop=visitors.shops.shops.get(M.ownerKey(restroom));
select(restroom);
assert.equal($('structure-preview').parentElement.parentElement,$('structure-utilities').parentElement,'utilities share preview grid column');
assert.equal(hidden('structure-utilities'),false);
assert.equal($('structure-utility-electricity-value').textContent,'1.5 kW');
assert.equal($('structure-utility-water-value').textContent,'0 L/h');
assert.equal(hidden('structure-utility-water-baseline'),true,'details start collapsed');
fire('building-utilities-open','click');
assert.equal(hidden('structure-utility-water-baseline'),false);
assert.equal($('structure-utility-water-baseline').textContent,'6 L per service');
fire('building-utilities-close','click');
assert.equal(hidden('utility-inspector'),true);
assert.equal(hidden('structure-prestige'),true);
assert.equal($('structure-description').textContent,M.items.restroom.description);
assert.equal(hidden('structure-description'),false);
assert.equal($('shop-price-value').textContent,'Free');
assert.equal(hidden('visitCapacity'),false);
assert.equal(hidden('ride-controls'),true);
assert.equal(hidden('carnival-controls'),true);
assert.equal($('shop-price-reset').disabled,true);
$('shop-price').value='4';fire('shop-price','input');
assert.equal(M.guestPrice(restroom),4);
assert.equal($('shop-price')['aria-valuetext'],'$4.00');
fire('shop-price-reset','click');
assert.equal(M.guestPrice(restroom),0);
$('visitCapacity').focus();$('visitCapacity').value='2';fire('visitCapacity','change');
assert.equal(firstShop.build.visitCapacity,2);
$('visitCapacity').value='3';inspector.paint();
assert.equal($('visitCapacity').value,'3','live refresh preserves an uncommitted edit');
assert.equal(doc.activeElement,$('visitCapacity'));
assert.equal(previews,1);
const chip=$('structure-tags').children[0];
inspector.paint(true);
assert.equal($('structure-tags').children[0],chip,'refresh retains tag nodes');
assert.equal(previews,2);
firstShop.line.push({});
inspector.paint();
assert.match($('shop-occupancy').textContent,/1 \/ 6 waiting/);

restroom.condition=50;inspector.paint();
assert.equal($('condition-meter').style.width,'50%');
assert.equal($('condition-meter').parentElement['aria-valuenow'],'50');
const cash=state.cash;
state.cash=0;inspector.paint();
assert.equal($('building-repair').disabled,true);
fire('building-repair','click');
assert.equal(restroom.condition,50,'disabled controls cannot repair');
state.cash=cash;inspector.paint();fire('building-repair','click');
assert.equal(restroom.condition,100);
assert(state.cash<cash);assert.equal(clockUpdates,1);
fire('building-manual','click');
assert.equal($('building-state').textContent,'Closed');
assert.match($('building-down-reasons').textContent,/Manual closure/);
assert.equal($('structure-utility-electricity-value').textContent,'0 kW');
assert.equal($('structure-utility-water-value').textContent,'0 L/h');
fire('building-utilities-open','click');
assert.equal(hidden('structure-utility-water-baseline'),false);
assert.equal($('structure-utility-water-baseline').textContent,'6 L per service');

select(restaurant);
assert.equal(hidden('utility-inspector'),true,'selection closes utilities');
$('shop-price').value='15';fire('shop-price','input');
assert.equal(M.guestPrice(restaurant),13.8);
assert.equal($('shop-price-value').textContent,'$13.80');
assert.equal($('shop-price-baseline').textContent,'Default $12.00 · +15%');
fire('shop-price-reset','click');assert.equal(M.guestPrice(restaurant),12);
assert.equal($('structure-utility-electricity-value').textContent,'18 kW');
assert.equal($('structure-utility-water-value').textContent,'500 L/h');
fire('building-utilities-open','click');
assert.equal(hidden('structure-utility-water-baseline'),false);
assert.equal($('structure-utility-water-baseline').textContent,'10 L per service');
assert.equal(hidden('shop-tables'),false);
const restaurantShop=visitors.shops.shops.get(M.ownerKey(restaurant));
restaurantShop.indoorGuests.push({shopSeat:0});inspector.paint();
assert.match($('shop-tables').textContent,/Table 1 1\//);
select(ride);
assert.equal(hidden('structure-utility-water'),true);
assert.equal(hidden('structure-utility-electricity'),false);
assert.equal($('structure-utility-electricity-value').textContent,'0.6 kW');
assert.equal(hidden('utility-inspector'),true);
fire('building-utilities-open','click');
assert.equal($('structure-utility-electricity-baseline').textContent,'Idle 0.6 kW · Running 3 kW · Standby 0.15 kW');
fire('building-utilities-close','click');
assert.equal(hidden('utility-inspector'),true);
M.utilities.setActive(ride,true);inspector.paint();
assert.equal($('structure-utility-electricity-value').textContent,'3 kW');
M.utilities.setActive(ride,false);inspector.paint();
assert.equal(hidden('structure-prestige'),false);
assert.equal($('structure-prestige').textContent,'Prestige I — Basic');
assert.equal(hidden('ride-attendant-fields'),false);assert.equal(hidden('ride-automatic'),true);
assert.equal($('structure-description').textContent,M.items.mini_roundabout.description);
assert.equal(hidden('shop-price'),true);
assert.equal(doc.activeElement,$('structure-close'),'hidden control yields focus to Close');
$('shop-price').value='12';fire('shop-price','input');
assert.equal(M.guestPrice(ride),0);
assert.equal(hidden('building-settings-open'),false);
assert.equal(hidden('ride-age-max'),true,'settings start closed');
fire('building-settings-open','click');assert.equal(hidden('ride-age-max'),false);
$('ride-age-max').value='8';fire('ride-age-max','change');
assert.equal(M.rideMaxAge(ride),8);
assert($('structure-tags').children.some(tag=>tag.textContent==='Ages 4–8'));
fire('ride-open','click');
assert.equal(ride.open,false);
assert.equal($('ride-open')['aria-pressed'],'false');
select(game);
assert.equal(hidden('operating-configuration'),true,'selection closes settings drawer');
assert.equal(hidden('ride-controls'),true);
assert.equal(hidden('carnival-wait'),false);
$('carnival-wait').focus();$('carnival-wait').value='7';inspector.paint();
assert.equal($('carnival-wait').value,'7');
fire('carnival-wait','change');assert.equal(game.waitLimit,7);
fire('carnival-open','click');assert.equal(game.open,false);

select(lounge);
assert.equal(hidden('building-upgrades-open'),false,'compatible building offers upgrade shortcut');
assert.equal($('building-upgrades-open').parentElement,$('structure-utilities').parentElement,'upgrades share preview column');
assert.equal($('building-upgrades-open').parentElement.children[1],$('building-upgrades-open'),'upgrades sit directly after preview');
const upgradeCss=fs.readFileSync(path.join(__dirname,root,'ui/inspectors/upgrade-section.css'),'utf8');
assert.match(upgradeCss,/#structure-panel ~ \.building-inspector-drawer\{position:absolute/);
assert(!/\.bottom\{[^}]*grid-template-columns/.test(upgradeCss),'drawer never changes footer grid tracks');
assert.equal(hidden('upgrade-inspector'),true,'drawer starts closed');
fire('building-upgrades-open','click');
assert.equal(hidden('upgrade-inspector'),false);
assert.equal($('building-upgrades-open')['aria-expanded'],'true');
assert($('building-upgrade-list').children.some(n=>!n.hidden&&n.dataset.kind==='retrofit'));
assert($('building-upgrade-list').children.some(n=>!n.hidden&&n.dataset.kind==='addon'));
fire('building-upgrades-close','click');
assert.equal(hidden('upgrade-inspector'),true);
assert.equal(doc.activeElement,$('building-upgrades-open'));
fire('building-upgrades-open','click');
select(tree);
assert.equal(hidden('upgrade-inspector'),true,'selection change closes drawer');
assert.equal(hidden('building-upgrades-open'),true,'incompatible building hides shortcut');
select(lounge);
assert.equal(hidden('carnival-controls'),true);
assert.equal(hidden('lounge-inspector'),false);
fire('staff-building-open','click');assert.equal(rosterBuilding,lounge);
const row=$('lounge-occupants').children[0];worker.stamina=55;inspector.paint();
assert.equal($('lounge-occupants').children[0],row);
assert.match(row.children[1].textContent,/55%/);
assert.equal(row.children[2]['aria-label'],'Send Avery back to work');
row.children[2].onclick();assert.equal($('lounge-occupants').children.length,0);
assert.equal(staffPaints,1);
select(club);assert.equal(hidden('recruitment-open'),false);
select(tree);assert.equal(hidden('structure-utilities'),true);assert.equal($('structure-description').textContent,M.items.tree.description);assert.equal(hidden('structure-description'),false);assert.equal(hidden('building-maintenance'),true);assert.equal(hidden('recruitment-open'),true);
assert.match($('structure-basic').textContent,/Construction cost/);
const originalTreeDescription=M.items.tree.description;delete M.items.tree.description;
inspector.paint(true);assert.equal(hidden('structure-description'),true);assert.equal($('structure-description').textContent,'');
M.items.tree.description=originalTreeDescription;inspector.paint(true);assert.equal(hidden('structure-description'),false);
assert.throws(()=>inspector.register({id:'maintenance',matches:()=>true,paint(){}}),/duplicate/);
let extensionPaints=0,extensionExits=0;
inspector.register({id:'test-extra',matches:({i})=>i.cat==='scenery',paint(){extensionPaints++;},deactivate(){extensionExits++;}});
inspector.paint();select(restroom);inspector.paint();
assert.equal(extensionPaints,1);assert.equal(extensionExits,1);
console.log('Inspector sections: selection, focus, price/reset, service, condition, ride/carnival and staff controls passed.');

// Exercise the real ride section with a declared optional post and stable cache.
const rideRecord=visitors.rides.rides.get(M.ownerKey(ride));
const rideItem=M.items[ride.id],oldPost=rideItem.attendantPost;
try{
 rideItem.attendantPost={};const row={worker:{name:'Rose Kim'},stars:5,status:'on-post',queueToleranceMultiplier:1.2};
 rideRecord.attendantState={read:()=>row};select(ride);
 assert.equal(hidden('ride-attendant-fields'),false);assert.equal($('ride-attendant-name').textContent,'Rose Kim');assert.equal($('ride-attendant-stars').textContent,'★★★★★');assert.equal($('ride-attendant-bonus').textContent,'Queue patience +20%');
 const attendant={name:'Rose Kim',roleId:'ride_attendant',stars:5,record:{id:'attendant_rose'}};
 crew.workers.push(attendant);row.worker=null;row.status='unstaffed';inspector.paint();assert.equal($('ride-attendant-assign').disabled,false);
 $('ride-attendant-choice').value=attendant.record.id;fire('ride-attendant-assign','click');assert.deepEqual(assignedCall,[ride,attendant.record.id]);
 row.worker=null;row.assignedWorker=attendant;row.status='assigned';row.queueToleranceMultiplier=1;inspector.paint();assert.equal($('ride-attendant-name').textContent,'Rose Kim');assert.equal($('ride-attendant-status').textContent,'Assigned · awaiting post');assert.equal(hidden('ride-attendant-clear'),false);fire('ride-attendant-clear','click');assert.equal(clearedCall,ride);
 row.status='en-route';row.queueToleranceMultiplier=1;inspector.paint();assert.equal($('ride-attendant-status').textContent,'En route');assert.equal($('ride-attendant-bonus').textContent,'No active bonus');
 select(restroom);assert.equal(hidden('ride-attendant-fields'),true);
}finally{if(oldPost===undefined)delete rideItem.attendantPost;else rideItem.attendantPost=oldPost;delete rideRecord.attendantState;}

// An opted-in descriptor drives a native control without inspector-specific wiring.
{
 const {create}=require(root+'assets/configuration.js');
 const item=M.items.tree;
 const settings=create([{id:'syntheticLighting',label:'Synthetic lighting',control:'toggle',default:false,
  applies:asset=>asset.cat==='scenery'}]).resolve({...item,settings:['syntheticLighting']});
 M.items.tree={...item,settings};
 const anotherTree=make('tree',17,31);
 try{
  select(tree);
  fire('building-settings-open','click');
  assert.equal($('syntheticLighting').checked,false);
  $('syntheticLighting').checked=true;
  fire('syntheticLighting','change');
  assert.equal(tree.configuration.syntheticLighting,true);
  const original=$('syntheticLighting');
  inspector.paint();
  assert.equal($('syntheticLighting'),original);
  select(anotherTree);
  assert.equal(hidden('operating-configuration'),true);
  fire('building-settings-open','click');
  assert.equal($('syntheticLighting').checked,false);
  assert.equal(anotherTree.configuration,undefined);
  select(tree);
  fire('building-settings-open','click');
  assert.equal($('syntheticLighting').checked,true);
  $('operating-settings').children[0].children.at(-1).events.click();
  assert.equal(tree.configuration,undefined);
 }finally{M.items.tree=item;}
}
