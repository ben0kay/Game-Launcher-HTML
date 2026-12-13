'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {records,createRegistry}=require('../../core/application-registry.cjs');
const {createRenderer}=require('../../core/navigation-renderer.cjs');
const {syncNavigation}=require('../../core/sync-navigation.cjs');
const root=path.resolve(__dirname,'../..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const nested={
 arcade:{canonical:'games/arcade/index.html'},
 terrain:{canonical:'games/creation-studio/index.html'},
 dungeon:{canonical:'games/creation-studio/dungeon/index.html',aliases:['creation-dungeon.html']},
 'dungeon-roadmap':{canonical:'games/creation-studio/dungeon/roadmap/index.html'},
 planner:{canonical:'life-planner/index.html'},
 'core-roadmap':{canonical:'home/roadmap/index.html'}
};
const assets=['nexus-icon.svg','portal-header.css','core/settings.js','core/appearance.js','core/performance.js',
 'core/design-tokens.css','core/themes.css','core/navigation-path.css','core/navigation-path.js','nexus-dashboard.js','nexus-history.js'];

function createFixture(){
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'nexus-org03-'));
 const write=(file,html)=>{
  const target=path.join(directory,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,html);
 };
 try{
  const registry=createRegistry(records.map(record=>({...record,...nested[record.id]})));
  const {renderPage}=createRenderer(registry);
  for(const file of assets)write(file,read(file));
  for(const entry of registry.apps.filter(entry=>entry.href===entry.file)){
   const source=records.find(record=>record.id===entry.id).href;
   const original=read(source);
   const nav=original.match(/<header class="portal-header"[\s\S]*?<\/header>|<nav class="(?:portal-subnav|studio-tabs|news-subnav(?: space-subnav)?)"[^>]*>[\s\S]*?<\/nav>/g).join('');
   const tags=original.match(/<script src="(?:core\/(?:settings|appearance|performance)\.js|nexus-dashboard\.js)[^"]+"[^>]*><\/script>|<link rel="stylesheet" href="core\/(?:design-tokens|themes)\.css[^"]+">/g).join('');
   const slot=entry.id==='home'?'<div class="launch"></div>':entry.id==='core-roadmap'?'<div class="road-directory"></div>':'';
   const headerCss=path.posix.relative(path.posix.dirname(entry.file),'portal-header.css');
   const shell='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'+tags+
    '<link rel="stylesheet" href="'+headerCss+'"></head><body>'+nav+slot+'<main id="details">Fixture</main></body></html>';
   write(entry.file,renderPage(entry.file,shell,source));
  }
  // A served alias tests identity only. ORG-04 owns redirect generation.
  write('creation-dungeon.html','<!doctype html><title>Legacy fixture</title><script defer src="core/applications.js"></script><script defer src="nexus-history.js"></script>');
  const result=syncNavigation(directory,{registry});
  return {directory,registry,write,result,close:()=>fs.rmSync(directory,{recursive:true,force:true})};
 }catch(error){fs.rmSync(directory,{recursive:true,force:true});throw error}
}
module.exports={createFixture,root,read};
