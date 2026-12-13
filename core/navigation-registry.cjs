'use strict';
// CORE-01: authoritative portal navigation. All hrefs are relative to the site root.
// Keep the existing visual hierarchy and active-state semantics until explicitly redesigned.
const {apps,links}=require('./application-registry.cjs');
const groups={
 main:{className:'portal-nav',label:'Main navigation',links:links('main')},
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
 if(routes[file])throw Error('Duplicate route: '+file);
 routes[file]=[{group:'main',active:main,current:mainCurrent},...sections.map(([group,active,current='page'])=>({group,active,current}))];
}
for(const [file] of groups.main.links)if(!['arcade.html','news.html','recipes.html','entertainment.html','utility-toolbox.html','stock-market.html'].includes(file))add(file,file);
add('nexus-roadmap.html','index.html',[],'true');
add('dev-options.html','index.html',[],'true');
add('recipes.html','recipes.html',[['recipes','recipes.html#recipes']]);
add('arcade.html','arcade.html',[['games','arcade.html']]);
add('prompt-toolbox.html','arcade.html',[['games','prompt-toolbox.html']],'true');
for(const [file] of groups.studio.links){
 add(file,'arcade.html',[['games','creation-studio.html'],['studio',file]]);
 const roadmap=apps.find(a=>a.href===file).roadmap;
 if(roadmap)add(roadmap,'arcade.html',[['games','creation-studio.html'],['studio',file]]);
}
add('news.html','news.html',[['news','news.html']]);
add('news-local.html','news.html',[['news','news-local.html']],'true');
add('news-space.html','news.html',[['news','news-space.html'],['space','news-space.html']],'true');
add('science-lab.html','news.html',[['news','news-space.html'],['space','science-lab.html']],'true');
add('news-roadmap.html','news.html',[['news',null],['newsDevelopment','news-roadmap.html']],'true');
add('entertainment.html','entertainment.html',[['entertainment','entertainment.html']]);
add('watchlist.html','entertainment.html',[['entertainment','watchlist.html']],'true');
add('entertainment-roadmap.html','entertainment.html',[['entertainment',null],['entertainmentDevelopment','entertainment-roadmap.html']],'true');
add('utility-toolbox.html','utility-toolbox.html',[['utilities','utility-toolbox.html']]);
add('utility-toolbox-roadmap.html','utility-toolbox.html',[['utilities','utility-toolbox-roadmap.html']],'true');
add('stock-market.html','stock-market.html',[['markets','stock-market.html']]);
add('stock-market-roadmap.html','stock-market.html',[['markets','stock-market-roadmap.html']],'true');
const brand={name:"BEN'S NEXUS",home:'index.html',icon:'nexus-icon.svg',width:34,height:34};
module.exports={groups,routes,brand};
