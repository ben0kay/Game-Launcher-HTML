'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const game=path.join(__dirname,'../games/gpt-theme-park');
const Inspector=require(path.join(game,'ui/inspectors/person/inspector.js'));
const html=fs.readFileSync(path.join(game,'index.html'),'utf8');
// Both person cards must feature the same primary meter before the compact rows.
for(const prefix of ['staff-','']){
 const primary='<label class="visitor-need visitor-need-primary"><span>Happiness</span><meter id="'+prefix+'need-mood"';
 const secondary='<label class="visitor-need"><span>Satiety</span><meter id="'+prefix+'need-hunger"';
 assert(html.includes(primary));assert(html.includes(secondary));assert(html.indexOf(primary)<html.indexOf(secondary));
 assert.equal(html.split('id="'+prefix+'need-mood"').length,2);
}
const styles=fs.readFileSync(path.join(game,'ui/styles/navy.css'),'utf8');
assert(styles.includes('.visitor-need.visitor-need-primary>meter{grid-column:1/-1;grid-row:2;height:16px}'));
assert(styles.includes('.visitor-need.visitor-need-primary>meter{height:14px}'));


const nodes=new Map();
const doc={activeElement:null,querySelector:selector=>({
 getBoundingClientRect:()=>selector==='.bottom'?{top:600}:{bottom:77}
}),getElementById:id=>nodes.get(id)};
function node(id,parent){
 assert(html.includes('id="'+id+'"'),id+' must exist in the game');
 const events=new Map(),classes=new Set(),attributes=new Set();
 const element={parent,hidden:false,value:0,textContent:'',style:{},attributes,dataset:{},title:'',
  getAttribute(name){return this[name]??null},setAttribute(name,value){this[name]=String(value)},
  classList:{add:name=>classes.add(name)},
  addEventListener:(event,handler)=>events.set(event,handler),
  dispatch:event=>events.get(event)?.({type:event}),
  toggleAttribute:(name,enable)=>enable?attributes.add(name):attributes.delete(name),
  contains(child){return child===this||!!child.parent&&this.contains(child.parent)},
  closest(selector){assert.equal(selector,'[hidden]');return this.hidden?this:this.parent?.closest(selector)},
  focus(){doc.activeElement=this}
 };
 nodes.set(id,element);
 return element;
}
const guest={id:1,name:'Guest',mood:82,hunger:0,thirst:0,toilet:0,stamina:90,boredom:4};
const staff={...guest,id:2,roleId:'entertainer',name:'Employee'};
const people=new Map([[guest.id,guest],[staff.id,staff]]);
const cards={};
for(const [kind,prefix,needsPrefix] of [['guest','visitor',''],['staff','staff','staff-']]){
 const root=node(prefix+'-inspector');
 root.hidden=true;
 for(const field of ['close','name','profile'])node(prefix+'-'+field,root);
 for(const need of ['hunger','thirst','toilet','stamina','mood','boredom']){
  node(needsPrefix+'need-'+need,root);
  node(needsPrefix+'value-'+need,root);
 }
 cards[kind]={kind,prefix,needsPrefix,resolve:key=>people.get(key),
  identity:person=>({name:person.name,profile:person.roleId??'Visitor'})};
}
const visitor=node('visitor-status',nodes.get('visitor-inspector'));
const welfare=node('staff-welfare',nodes.get('staff-inspector'));
const entertainer=node('staff-entertainment',nodes.get('staff-inspector'));
const control=node('staff-entertainment-plan',entertainer);

const lifecycle=[],pov=[],closed=[];
const inspector=Inspector.create({document:doc,viewport:{innerHeight:700},cards,isInPark:()=>true,
 paintPOV:(kind,person)=>pov.push([kind,person.id]),onClose:kind=>closed.push(kind),invalidate(){}});
inspector.register({id:'visitor-status',kind:'guest',root:'visitor-status',matches:()=>true,
 paint:()=>lifecycle.push('guest paint')});
inspector.register({id:'staff-welfare',kind:'staff',root:'staff-welfare',matches:()=>true,
 paint:()=>lifecycle.push('staff paint'),refresh:()=>lifecycle.push('staff refresh')});
const specialist={
 id:'staff-entertainment',kind:'staff',root:'staff-entertainment',matches:({person})=>person.roleId==='entertainer',
 activate:()=>lifecycle.push('activate'),paint:()=>lifecycle.push('paint'),
 deactivate:()=>lifecycle.push('deactivate'),bind:on=>on('staff-entertainment-plan','change',()=>lifecycle.push('change'))
};
inspector.register(specialist);
assert.throws(()=>inspector.register(specialist),/duplicate/);

inspector.open('guest',guest.id);
assert.equal(nodes.get('value-mood').textContent,'82%');
assert.equal(nodes.get('need-hunger').value,100);
assert.equal(nodes.get('value-hunger').textContent,'100%');
assert.equal(nodes.get('need-boredom').value,96);
assert.equal(nodes.get('need-hunger').dataset.wellbeing,'good');
assert.equal(nodes.get('need-hunger').title,'Satiety: 100% (Hunger: 0%)');
assert.equal(nodes.get('need-hunger').getAttribute('aria-valuetext'),nodes.get('need-hunger').title);
assert.equal(guest.hunger,0);assert.equal(guest.boredom,4);
assert.equal(nodes.get('visitor-inspector').style.maxHeight,'509px');
assert(!visitor.hidden&&welfare.hidden&&entertainer.hidden);
assert.deepEqual(pov.at(-1),['guest',guest.id]);
assert.deepEqual(lifecycle.splice(0),['guest paint']);

inspector.open('staff',staff.id);
assert(visitor.hidden&&!welfare.hidden&&!entertainer.hidden);
assert.equal(nodes.get('staff-need-hunger').value,100);
assert.equal(nodes.get('staff-value-boredom').textContent,'96%');
assert.deepEqual(closed,['guest']);
assert.deepEqual(lifecycle.splice(0),['staff paint','activate','paint']);
staff.hunger=100;staff.thirst=65;staff.toilet=95;staff.stamina=20;staff.mood=70;staff.boredom=30;
inspector.paint();
assert.deepEqual(['hunger','thirst','toilet','stamina','mood','boredom'].map(id=>nodes.get('staff-need-'+id).value),[0,35,5,20,70,70]);
assert.deepEqual(['hunger','thirst','toilet','stamina','mood','boredom'].map(id=>nodes.get('staff-need-'+id).dataset.wellbeing),['critical','warning','critical','critical','good','good']);
assert.equal(nodes.get('staff-value-toilet').textContent,'5%');
assert.equal(staff.toilet,95);
assert.deepEqual(lifecycle.splice(0),['staff refresh','paint']);
control.disabled=true;
control.dispatch('change');
control.disabled=false;
control.dispatch('change');
inspector.paint();
assert.deepEqual(lifecycle.splice(0),['change','staff refresh','paint']);

control.focus();
staff.roleId='medic';
inspector.paint();
control.dispatch('change');
assert(entertainer.hidden);
assert.equal(doc.activeElement,nodes.get('staff-close'));
assert.deepEqual(lifecycle.splice(0),['staff refresh','deactivate']);

inspector.presentation(false,false);
inspector.paint();
assert(welfare.hidden);
assert.deepEqual(lifecycle.splice(0),[]);
inspector.presentation(true,true);
assert(!welfare.hidden);
assert(nodes.get('staff-inspector').attributes.has('data-person-motion'));
people.delete(staff.id);
inspector.paint();
assert(nodes.get('staff-inspector').hidden);
assert.equal(inspector.selected('staff'),null);
assert.deepEqual(closed,['guest','staff']);
const lookup=id=>Inspector.needs.find(n=>n.id===id);
for(const id of ['hunger','thirst','toilet','boredom']){
 const need=lookup(id);
 assert.equal(Inspector.wellbeing(need,0).value,100);
 assert.equal(Inspector.wellbeing(need,100).value,0);
 assert.equal(Inspector.wellbeing(need,31).tone,'warning');
 assert.equal(Inspector.wellbeing(need,66).tone,'critical');
}
assert.equal(Inspector.wellbeing(lookup('stamina'),NaN).label,'—');
assert.equal(Inspector.wellbeing(lookup('mood'),Infinity).tone,'unknown');
assert.equal(Inspector.wellbeing(lookup('mood'),120).value,100);
console.log('Person inspector selection, simultaneous sections, focus, hidden inputs, needs, POV and lifecycle passed.');
