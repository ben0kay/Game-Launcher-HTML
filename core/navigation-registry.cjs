'use strict';
// CORE-01: authoritative portal navigation. All hrefs are relative to the site root.
// Keep the existing visual hierarchy and active-state semantics until explicitly redesigned.
const applications=require('./application-registry.cjs');
function createNavigation({app,links,menus}=applications){
 const groups={
  main:{className:'portal-nav',label:'Main navigation',links:links('main')},
  serviceMonitor:{className:'portal-subnav',label:'Service Monitor sections',links:links('serviceMonitor')},
  tools:{className:'portal-subnav',label:'Tools sections',links:links('tools')},
  techdesk:{className:'portal-subnav',label:'TechDesk sections',links:links('techdesk')},
  deals:{className:'portal-subnav',label:'Deals & Savings sections',links:links('deals')},
  markets:{className:'portal-subnav',label:'Stock Market sections',links:links('markets')},
  utilities:{className:'portal-subnav',label:'Utility Toolbox sections',links:links('utilities')},
  recipes:{className:'portal-subnav',label:'Recipes sections',links:links('recipes')},
  games:{className:'portal-subnav',label:'Games sections',links:links('games')},
  studio:{className:'studio-tabs',label:'Creation Studio tools',links:links('studio')},
  news:{className:'news-subnav',label:'News Station sections',links:links('news')},
  space:{className:'news-subnav space-subnav',label:'Space and Technology sections',links:links('space')},
  entertainment:{className:'portal-subnav',label:'Entertainment sections',links:links('entertainment')},
  entertainmentDevelopment:{className:'portal-subnav',label:'Entertainment development',links:links('entertainmentDevelopment')},
  newsDevelopment:{className:'portal-subnav',label:'News development',links:links('newsDevelopment')}
 };
 // Each route lists active links in display order; null means no highlighted link.
 // Preserve legacy aria-current values, including existing Studio parent highlights.
 const routes={};
 function add(file,main,sections=[],mainCurrent='page'){
  file=app(file).file;
  if(routes[file])throw Error('Duplicate route: '+file);
  routes[file]=[{group:'main',active:app(main).href,current:mainCurrent},...sections.map(([group,active,current='page'])=>({group,active:active===null?null:app(active).href,current}))];
 }
 for(const [file] of menus.main)if(!['arcade','news','recipes','entertainment','utility-toolbox','stock-market','deals','techdesk'].includes(file))add(file,file);
 add('core-roadmap','home',[],'true');
 add('dev','home',[],'true');
 add('recipes','recipes',[['recipes','recipe-catalog']]);
 add('arcade','arcade',[['games','arcade']]);
 add('toolbox','arcade',[['games','toolbox']],'true');
 for(const [file] of menus.studio){
  add(file,'arcade',[['games','terrain'],['studio',file]]);
  const roadmap=app(file).roadmapId;
  if(roadmap)add(roadmap,'arcade',[['games','terrain'],['studio',file]]);
 }
 add('news','news',[['news','news']]);
 add('local','news',[['news','local']],'true');
 add('space','news',[['news','space'],['space','space']],'true');
 add('science','news',[['news','space'],['space','science']],'true');
 add('news-roadmap','news',[['news',null],['newsDevelopment','news-roadmap']],'true');
 add('entertainment','entertainment',[['entertainment','entertainment']]);
 add('watchlist','entertainment',[['entertainment','watchlist']],'true');
 add('entertainment-roadmap','entertainment',[['entertainment',null],['entertainmentDevelopment','entertainment-roadmap']],'true');
 add('utility-toolbox','utility-toolbox',[['tools','utility-toolbox'],['utilities','utility-toolbox']]);
 add('utility-toolbox-roadmap','utility-toolbox',[['tools','utility-toolbox','true'],['utilities','utility-toolbox-roadmap']],'true');
 add('gps','utility-toolbox',[['tools','gps']],'true');
 add('stock-market','stock-market',[['markets','stock-market']]);
 add('stock-market-roadmap','stock-market',[['markets','stock-market-roadmap']],'true');
 add('deals','deals',[['deals','deals']]);
 add('deals-roadmap','deals',[['deals','deals-roadmap']],'true');
 add('techdesk','utility-toolbox',[['tools','techdesk'],['techdesk','techdesk']],'true');
 add('techdesk-roadmap','utility-toolbox',[['tools','techdesk','true'],['techdesk','techdesk-roadmap']],'true');
 add('service-monitor','home',[['serviceMonitor','service-monitor']],'true');
 add('service-monitor-roadmap','home',[['serviceMonitor','service-monitor-roadmap']],'true');
 const brand={name:"BEN'S NEXUS",home:app('home').file,icon:'nexus-icon.svg',width:34,height:34};
 return {groups,routes,brand};
}
module.exports={...createNavigation(),createNavigation};
