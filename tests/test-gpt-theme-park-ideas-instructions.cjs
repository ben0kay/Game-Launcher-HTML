'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const games=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES');
const standard=vm.runInNewContext(read('arcade/art.js').match(/^const IDEAS_PREAMBLE = .*;$/m)[0]+'\nIDEAS_PREAMBLE');
const app=read('arcade/app.js'),helpers=app.slice(app.indexOf('function ideaPreamble('),app.indexOf('function clearIdeaCopy('));
const api=vm.runInNewContext(helpers+'\n({ideaPreamble,ideaPrompt})',{IDEAS_PREAMBLE:standard});
const park=games.find(g=>g.id==='gpt-theme-park'),prefix=park.ideasInstructionPrefix;
assert(prefix.includes('repository-root AGENTS.md')&&prefix.includes('games/gpt-theme-park/AGENTS.md'));
assert(read('games/gpt-theme-park/ROADMAP.md').includes(prefix));
let count=0;
for(const plan of park.ideas){
 const expected=prefix+'\n\n'+(plan.preamble||standard);
 assert.equal(api.ideaPreamble(plan,park),expected);
 for(const phase of plan.phases){assert.equal(api.ideaPrompt(park,phase,plan),expected+'\n\nGame: '+park.title+'\nExpansion: '+plan.title+'\n\n'+phase.title+'\n\n'+phase.items.map(item=>'- '+item).join('\n'));count++;}
}
assert.equal(api.ideaPreamble({},{}),standard);
assert.equal(api.ideaPreamble({preamble:'Custom'},{}),'Custom');
assert.equal(api.ideaPreamble({preamble:'Custom'},park),prefix+'\n\nCustom');
for(const game of games.filter(g=>g!==park)){
 const otherPrefix=game.ideasInstructionPrefix;
 if(otherPrefix){assert(otherPrefix.includes('AGENTS.md'));assert.equal(api.ideaPreamble({},game),otherPrefix.trim()+'\n\n'+standard);}
 else assert.equal(api.ideaPreamble({},game),standard);
}
assert(app.includes('$("ideas-preamble").textContent=ideaPreamble(path,g);'));
console.log('Shared Theme Park contributor instructions verified for '+park.ideas.length+' plans and '+count+' phases; other games unchanged.');
