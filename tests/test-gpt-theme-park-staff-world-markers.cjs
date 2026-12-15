'use strict';
const assert=require('node:assert/strict');
const Markers=require('../games/gpt-theme-park/ui/staff/world-markers.js');
const Crowd=require('../games/gpt-theme-park/rendering/crowd.js');
function node(){return {attrs:{},style:{},children:[],setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},hasAttribute(k){return k in this.attrs},append(...children){this.children.push(...children)}}}
const svg=node();svg.setAttribute('hidden','');
const roles={mechanic:{id:'mechanic',patrolColor:'#61a9f1'},security:{id:'security',patrolColor:'#a59af0'}};
const overlay=Markers.create({doc:{createElementNS:node},svg,scene:{available:true,projector:()=> (x,y,z)=>({x:x*10,y:z*10-y})},canvas:{getBoundingClientRect:()=>({left:0,top:0,width:200,height:200})},roles,visible:Crowd.visibleGuest});
const a={roleId:'mechanic',x:5,z:6,scale:1},b={roleId:'security',x:10,z:10,scale:1};
const workers=[a,b,{...a,hidden:true},{...b,x:100},{...a,staffInterior:true}];
assert.equal(overlay.paint(workers,'all'),2);assert(overlay.visible);
assert.equal(svg.children.length,2);assert(svg.children.every(p=>p.attrs.d));
const old=svg.children[0].attrs.d;a.x=6;assert.equal(overlay.paint(workers,'mechanic'),1);assert.notEqual(svg.children[0].attrs.d,old);assert.equal(svg.children[1].attrs.d,'');
assert.equal(overlay.paint(workers,null),0);assert(!overlay.visible);
assert.equal(overlay.paint(workers,'security'),1);assert(overlay.visible);overlay.hide();assert(!overlay.visible);
console.log('STAFF-UI-01B: role selection, tracking, culling, hidden staff and batched paths passed.');
