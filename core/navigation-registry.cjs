'use strict';
// CORE-01: authoritative portal navigation. All hrefs are relative to the site root.
// Keep the existing visual hierarchy and active-state semantics until explicitly redesigned.
const groups={
 main:{className:'portal-nav',label:'Main navigation',links:[['index.html','Home'],['arcade.html','Games'],['recipes.html','Recipes'],['news.html','News'],['watchlist.html','Watchlist'],['planner.html','Life Planner'],['gps.html','GPS']]},
 recipes:{className:'portal-subnav',label:'Recipes sections',links:[['recipes.html#recipes','Recipe catalog',{id:'recipeTab',controls:'recipeView'}],['recipes.html#groceries','Grocery list',{id:'groceryTab',controls:'groceryView',badge:'groceryBadge'}]]},
 games:{className:'portal-subnav',label:'Games sections',links:[['arcade.html','Game library'],['prompt-toolbox.html','Prompt Toolbox'],['creation-studio.html','Creation Studio']]},
 studio:{className:'studio-tabs',label:'Creation Studio tools',links:[['creation-studio.html','◈ Terrain Generator'],['creation-dungeon.html','▦ Dungeon Generator'],['creation-texture.html','▧ Texture Maker'],['creation-planet.html','◉ Planet Generator'],['creation-assets.html','◇ Asset Tools']]},
 news:{className:'news-subnav',label:'News Station sections',links:[['news.html','◉ World News'],['news-local.html','⌖ Local GTA'],['news-space.html','Space & Technology']]},
 space:{className:'news-subnav space-subnav',label:'Space and Technology sections',links:[['news-space.html','Space Monitor'],['science-lab.html','⚛ Science Lab']]},
 newsDevelopment:{className:'portal-subnav',label:'News development',links:[['news-roadmap.html','Development roadmap']]}
};
// Each route lists active links in display order; null means no highlighted link.
// Preserve legacy aria-current values, including existing Studio parent highlights.
const routes={};
function add(file,main,sections=[],mainCurrent='page'){
 if(routes[file])throw Error('Duplicate route: '+file);
 routes[file]=[{group:'main',active:main,current:mainCurrent},...sections.map(([group,active,current='page'])=>({group,active,current}))];
}
for(const [file] of groups.main.links)if(!['arcade.html','news.html','recipes.html'].includes(file))add(file,file);
add('nexus-roadmap.html','index.html',[],'true');
add('dev-options.html','index.html',[],'true');
add('recipes.html','recipes.html',[['recipes','recipes.html#recipes']]);
add('arcade.html','arcade.html',[['games','arcade.html']]);
add('prompt-toolbox.html','arcade.html',[['games','prompt-toolbox.html']],'true');
for(const [file] of groups.studio.links){
 add(file,'arcade.html',[['games','creation-studio.html'],['studio',file]]);
 const roadmap=file==='creation-studio.html'?'creation-terrain-roadmap.html':file.replace('.html','-roadmap.html');
 add(roadmap,'arcade.html',[['games','creation-studio.html'],['studio',file]]);
}
add('news.html','news.html',[['news','news.html']]);
add('news-local.html','news.html',[['news','news-local.html']],'true');
add('news-space.html','news.html',[['news','news-space.html'],['space','news-space.html']],'true');
add('science-lab.html','news.html',[['news','news-space.html'],['space','science-lab.html']],'true');
add('news-roadmap.html','news.html',[['news',null],['newsDevelopment','news-roadmap.html']],'true');
const brand={name:"BEN'S NEXUS",home:'index.html',icon:'nexus-icon.svg',width:34,height:34};
module.exports={groups,routes,brand};
