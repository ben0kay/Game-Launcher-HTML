'use strict';
const assert=require('node:assert/strict'),A=require('../games/gpt-theme-park/audio/audio.js');
const seen=new WeakMap(),rect={left:0,top:0,width:800,height:600},camera={x:0,z:0,project:()=>({x:400,y:300,span:4})};
const game={id:'a',build:{id:'carnival_water_blaster'},front:{x:2,z:2},time:1,players:[{settled:true}],sessions:1,flash:0,winner:-1};
const games=new Map([['a',game]]);
let r=A.carnivalAmbience(games,camera,rect,seen);assert.equal(r.emitters.length,1);assert.equal(r.cues.length,0);
game.sessions++;game.players=[];game.flash=1;game.winner=0;
r=A.carnivalAmbience(games,camera,rect,seen);assert.equal(r.emitters.length,0);assert.equal(r.cues.length,1);
assert.equal(A.carnivalAmbience(games,camera,rect,seen).cues.length,0);
assert.equal(A.carnivalAmbience(games,camera,rect,new WeakMap()).cues.length,0);
assert.equal(A.carnivalAmbience(games,null,rect,seen).emitters.length,0);
for(const id of ['carnival_water','carnival_win']){const data=A.synthesize(id,8000);assert.ok(data.length>0&&data.every(Number.isFinite)&&data.some(v=>v!==0));}
