'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {commands,mount}=require('../home/quick-commands.js');
assert.equal(new Set(commands.map(c=>c.id)).size,commands.length);
assert.equal(commands.find(c=>c.id==='windows-high-performance').command,'powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c');
assert.equal(commands.find(c=>c.id==='windows-ultimate-performance').command,'powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61');
assert.ok(commands.every(c=>c.category&&c.group&&c.name&&c.description&&c.command));
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.ok(html.includes('home/quick-commands.js')&&html.includes('id="command-list"')&&html.includes('id="command-status"'));
function node(){return {children:[],hidden:true,append(...items){this.children.push(...items)},setAttribute(){},addEventListener(_,fn){this.click=fn}}}
(async()=>{const panel=node(),list=node(),status=node(),nodes={'quick-commands':panel,'command-list':list,'command-status':status};const doc={getElementById:id=>nodes[id],createElement:node};let copied;mount(doc,{clipboard:{writeText:async value=>{copied=value}}});assert.equal(panel.hidden,false);assert.equal(list.children.length,commands.length);await list.children[0].children[0].children[1].click();assert.equal(copied,commands[0].command);assert.match(status.textContent,/copied/);await mount(doc,{});assert.equal(list.children.length,commands.length);const badPanel=node(),badList=node();nodes['quick-commands']=badPanel;nodes['command-list']=badList;mount(doc,{});await badList.children[0].children[0].children[1].click();assert.match(status.textContent,/manually/);console.log('Quick Commands catalogue, mount and clipboard checks passed.');})().catch(e=>{console.error(e);process.exitCode=1});
