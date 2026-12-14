'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const Profiles=require(path.join(root,'simulation/tracks/profiles.js'));
const Construction=require(path.join(root,'simulation/tracks/coaster-construction.js'));
const Geometry=require(path.join(root,'assets/models/geometry.js'));
const Editor=new Function(read('ui/placement/coaster-editor.js')+'\nreturn ParkCoasterEditor')();
const Overlays=new Function(read('rendering/overlays.js')+'\nreturn ParkOverlays')();
const design=Profiles.stationDesign,profile=Profiles.drafts.get('custom_steel_coaster'),id=design.id;
const items={[id]:{id,name:'Steel Viper',w:design.w,h:design.h,height:design.height,coasterStation:design,coasterTrackProfile:profile}};
const api=Construction.create({items,tile:2,inside:(x,z)=>x>=0&&z>=0&&x<100&&z<100,owned:()=>true,reserved:()=>false,
 tileKey:({x,z})=>x+':'+z,legacyTracks:()=>new Set(),fixed:b=>[{minX:b.x*2,maxX:(b.x+8)*2,minZ:b.z*2,maxZ:(b.z+5)*2,minY:0,maxY:5.3}],
 footprint:(id,x,z)=>({x,z,w:8,h:5}),sceneryRandomizable:()=>false});
const build={id,x:10,z:22,rot:0,coasterRoute:api.empty},park={cash:100000,builds:[build]};
const point={id:'p1',x:49,y:1,z:47,yaw:Math.PI/2,pitch:Math.PI/3,bank:0};
const bad={version:1,closed:false,pillars:[point]};
const rejected=api.preview(park,build,bad);
assert(!rejected.ok&&/below ground/.test(rejected.reason));
assert(Math.min(...rejected.sections[0].samples.map(p=>p.y))<0);
assert(!api.edit(park,build,bad).ok);
assert.strictEqual(build.coasterRoute,api.empty);assert.equal(park.cash,100000);
const good={...bad,pillars:[{...point,y:3,pitch:0}]};
park.cash=0;
assert.equal(api.preview(park,build,good).reason,'Not enough cash');
assert(api.preview(park,build,good,undefined,{geometryOnly:true}).ok);
assert(!api.edit(park,build,good).ok);assert.equal(park.cash,0);
park.cash=100000;
// Older paid routes remain loadable and editable, without enabling operation.
build.coasterRoute=api.restore(build,bad);
assert(build.coasterRoute&&api.validate(park,build,build.coasterRoute).ok);
assert(api.edit(park,build,good).ok);assert(api.geometry(build).every(r=>r.groundClear));
assert(api.undo(park,build).ok);assert(!api.geometry(build)[0].groundClear);
assert(api.edit(park,build,api.empty).ok);
const loop={version:1,closed:false,pillars:[[45,47,90],[51,39,180],[45,31,-90],[31,31,-90],[17,31,-90],[9,37,0],[11,47,90]].map(([x,z,yaw],i)=>({id:'p'+i,x,y:1.05,z,yaw:yaw*Math.PI/180,pitch:i===0?Math.PI/3:0,bank:0}))};
build.coasterRoute=api.restore(build,loop);
assert(build.coasterRoute&&!api.geometry(build)[0].groundClear);
const close=api.preview(park,build,{...loop,closed:true});
assert(!close.ok&&/below ground/.test(close.reason));
build.coasterRoute=api.empty;park.cash=100000;
// Real geometry primitive: Y is the lower face, not the centre.
const vertices=[],calls=[],geo=Geometry.create(()=>vertices),box=geo.box;
geo.box=(...args)=>{calls.push(args);return box(...args)};
const overlays=Overlays.create(geo,{TILE:2},{});
overlays.coasterTrack([{samples:[],supports:[{minX:9,maxX:11,minZ:9,maxZ:11,minY:0,maxY:10}]}],'#888888');
const ys=vertices.filter((_,i)=>i%10===1);
assert.equal(Math.min(...ys),0);assert.equal(Math.max(...ys),10);
overlays.makeGhost({coaster:{ok:true,point:{x:10,y:10,z:10,yaw:0,pitch:0,bank:0},sections:[],tiles:[],support:profile.support}});
assert(calls.some(([x,y,z,w,h,d])=>x===10&&z===10&&y===0&&w===.22&&h===10&&d===.22));
// Minimal DOM exercises actual editor logic, not a browser layout claim.
function node(tag){return {tag,children:[],value:'',append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(){},get options(){return this.children}}}
const rootNode=node('section');rootNode.ownerDocument={createElement:node};
let previews=0,worlds=0,edits=0,lastNotice='',assembly=[];
const model={TILE:2,items,coaster:{...api,preview(...args){previews++;return api.preview(...args)},environment(...args){worlds++;return api.environment(...args)}}};
const editor=Editor.create({root:rootNode,model,getPark:()=>park,target:()=>({x:24,z:23}),changed:sections=>{edits++;assembly=sections??[]},notify:s=>{lastNotice=s},finish(){},refresh(){}});
editor.open(build);editor.move({x:24,z:23});
const green=editor.paint(1);assert(green.coaster.ok);assert.equal(previews,1);assert.equal(worlds,1);
park.cash-=5;assert.strictEqual(editor.paint(1),green);assert.equal(previews,1);
park.cash=0;const red=editor.paint(1);assert(!red.coaster.ok);assert.equal(previews,1);
assert.strictEqual(red.coaster.sections,green.coaster.sections);
editor.commit();assert.equal(edits,0);assert.equal(lastNotice,'Not enough cash');
park.cash=100000;assert(editor.paint(1).coaster.ok);assert.equal(previews,1);
editor.move({x:24,z:23});editor.paint(1);assert.equal(previews,1);
editor.paint(2);assert.equal(previews,2);assert.equal(worlds,2);
editor.commit();assert.equal(edits,1);assert.equal(build.coasterRoute.pillars.length,1);
assert.equal(assembly.length,1);assert.strictEqual(assembly[0],api.geometry(build)[0].section);
assert.equal(editor.paint(2),null,'committed ghost must not mask the drop');
editor.move({x:25,z:23});assert(editor.paint(2),'new target restores preview');
// Actual callback must deliver the committed section even if revisions already synced.
const appSource=read('app.js'),callback=appSource.match(/changed\(sections=\[\]\)\{[\s\S]*?\n  \},notify:toast/)[0].replace(/,notify:toast$/,'');
const delivered=[];let synced=0;const prefs={pathMotion:true};
const changed=new Function('settings','S','syncCoasterRevision','syncEditedCoaster','paintClock','invalidate','return ({'+callback+'}).changed')(prefs,{animateCoasterSections:sections=>delivered.push(sections)},()=>synced++,()=>{},()=>{},()=>{});
changed(assembly);assert.equal(synced,1);assert.strictEqual(delivered[0],assembly);
prefs.pathMotion=false;changed(assembly);assert.equal(delivered.length,1);
prefs.pathMotion=true;changed();assert.equal(delivered.length,1);
editor.clear();assert.equal(editor.paint(2),null);
// Actual app's route-identity invalidation helper, isolated from browser startup.
const app=read('app.js'),from=app.indexOf('let coasterDrafts=new Map();'),to=app.indexOf(' function placementEvent',from);
assert(from>=0&&to>from);
const changes={revisions:{coaster:0}},state={builds:[]};
const sync=new Function('state','placementChanges',app.slice(from,to)+'\nreturn syncCoasterRevision')(state,changes);
sync();assert.equal(changes.revisions.coaster,0);
state.builds.push({id:'tree'});sync();assert.equal(changes.revisions.coaster,0);
state.builds.push(build);sync();assert.equal(changes.revisions.coaster,1);
state.builds.push({id:'bench'});sync();assert.equal(changes.revisions.coaster,1);
build.coasterRoute={...build.coasterRoute};sync();assert.equal(changes.revisions.coaster,2);
state.builds.splice(state.builds.indexOf(build),1);sync();assert.equal(changes.revisions.coaster,3);
assert(app.includes('function editMode(){return assignmentSelection.active||coasterEditor.active'));
console.log('COASTER-02R: underground rail rejection, paid legacy repair/undo, closure guard, support mesh, affordability cache, route invalidation and editor commits passed.');
