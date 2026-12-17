'use strict';
const assert=require('node:assert/strict');
const Dialogs=require('../games/gpt-theme-park/persistence/map-dialogs.js');
const nodes=new Map();
function node(){
 return {children:[],handlers:{},append(...children){this.children.push(...children)},replaceChildren(...children){this.children=children},querySelector(){return this.children.map(c=>c.children[0]).find(r=>r?.checked)},focus(){},addEventListener(k,fn){this.handlers[k]=fn},showModal(){this.open=true},close(){this.open=false;this.handlers.close?.()}};
}
const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
const park={minutes:10},menuDialog=$('menu-dialog'),loadDialog=$('load-dialog');
let pending,loaded=[];
const confirmation={open(spec){pending=spec;return true}};
const api=Dialogs.create({$,M:{savedMaps:()=>[{name:'Example',park,ratingStars:7}],clock:()=>({date:'May 1'})},store:{},document:{createElement:node},saveDialog:$('save-dialog'),loadDialog,menuDialog,confirmation,getPark:()=>park,showPark:(p,n)=>loaded.push([p,n]),showTitle(){},toast(){}});
api.bind();
const submit=()=> $('load-form').handlers.submit({preventDefault(){}});
$('continue').onclick();submit();assert.deepEqual(loaded,[[park,'Example']]);assert(!pending);
menuDialog.showModal();$('pause-load').onclick();assert(loadDialog.open&&menuDialog.open);
$('cancel-load').onclick();assert(!loadDialog.open&&menuDialog.open);assert.equal(loaded.length,1);
$('pause-load').onclick();submit();assert(loadDialog.open&&menuDialog.open);assert.equal(loaded.length,1);
assert(pending.focusDecline);pending.onClosed('decline');assert(loadDialog.open&&menuDialog.open);assert.equal(loaded.length,1);
submit();pending.onClosed('accept');assert(!loadDialog.open&&!menuDialog.open);assert.deepEqual(loaded,[[park,'Example'],[park,'Example']]);
console.log('Pause load: shared browser, cancel, confirmation and title load passed.');
