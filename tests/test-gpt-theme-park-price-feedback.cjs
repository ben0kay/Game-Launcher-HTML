'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),Mem=require(root+'simulation/visitors/memories.js'),Thoughts=require(root+'simulation/visitors/thought-definitions.js'),Icons=require(root+'ui/visitors/visitor-icons.js');
const g={visitTime:20,stage:'wandering',mood:55,money:20,hunger:40,thirst:40,toilet:20,stamina:80},b={id:'lemonade',price:4.2};
assert(Mem.priceFeedback(g,'tooExpensive',M,b,4.2));assert.equal(g.thought,'tooExpensive');
assert.equal(g.experiences[0].kind,'tooExpensive');assert.match(g.experiences[0].detail,/\$4\.20 \(\+40% vs \$3\.00 default\)/);
assert.equal(g.experiences[0].delta,null);assert.equal(g.mood,55);assert.equal(g.money,20);
assert(!Mem.priceFeedback(g,'tooExpensive',M,b,4.2));assert.equal(g.experiences.length,1);
assert.equal(Mem.priceThought(g),'tooExpensive');g.stage='queue';assert.equal(Mem.priceThought(g),null);
g.stage='wandering';g.toilet=90;assert.equal(Mem.priceThought(g),null);g.toilet=20;g.visitTime+=5;assert.equal(Mem.priceThought(g),null);
assert(!Mem.priceFeedback(g,'goodValue',M,b,3));assert(!Mem.priceFeedback(g,'goodValue',M,b,2.75));
assert(Mem.priceFeedback(g,'goodValue',M,b,2.7));assert.equal(g.thought,'goodValue');assert.match(g.experiences[0].detail,/\$2\.70 \(-10% vs \$3\.00 default\)/);
assert(!Mem.priceFeedback(g,'goodValue',M,b,2));assert(!Mem.priceFeedback(g,'goodValue',M,{id:'restroom'},0));
assert(!Mem.priceFeedback(g,'goodValue',M,b,undefined));g.visitTime+=31;
assert(Mem.priceFeedback(g,'tooExpensive',M,b,4.2));assert.equal(g.experiences.length,3);
for(const id of ['tooExpensive','goodValue']){assert(Thoughts.thoughts[id].overhead);assert(Icons.art[Thoughts.thoughts[id].art]);assert.equal(Icons.experienceInfo({kind:id}),Thoughts.thoughts[id]);}
console.log('SPEND-01C: exact prices, quoted discount threshold, cooldown, expiry, priority, no mood/cash effects and shared icon metadata passed.');
