'use strict';
// CORE-09: authoritative public application metadata; no user data.
const {filePath}=require('./portal-paths.cjs');
const records=[
  {
    "id": "home",
    "href": "index.html",
    "name": "Home",
    "icon": "⌂",
    "category": "Nexus",
    "description": "Personal dashboard and quick access.",
    "parent": null,
    "roadmap": null,
    "recent": false
  },
  {
    "id": "arcade",
    "href": "arcade.html",
    "name": "Game library",
    "icon": "◈",
    "category": "Games",
    "description": "Browse and launch standalone games.",
    "parent": "home",
    "roadmap": null,
    "recent": true,
    "quickOrder": 0,
    "quickLabel": "Game library",
    "recentLabel": "Games"
  },
  {
    "id": "toolbox",
    "href": "prompt-toolbox.html",
    "name": "Prompt Toolbox",
    "icon": "⌘",
    "category": "Games",
    "description": "Reusable development prompts.",
    "parent": "arcade",
    "roadmap": null,
    "recent": true,
    "quickOrder": 1,
    "quickLabel": "Prompt Toolbox"
  },
  {
    "id": "terrain",
    "href": "creation-studio.html",
    "name": "Terrain Generator",
    "icon": "◈",
    "category": "Creation Studio",
    "description": "Generate and export 3D landscapes.",
    "parent": "arcade",
    "roadmap": "creation-terrain-roadmap.html",
    "recent": true,
    "roadmapOrder": 1
  },
  {
    "id": "dungeon",
    "href": "creation-dungeon.html",
    "name": "Dungeon Generator",
    "icon": "▦",
    "category": "Creation Studio",
    "description": "Generate and refine interior layouts.",
    "parent": "terrain",
    "roadmap": "creation-dungeon-roadmap.html",
    "recent": true,
    "roadmapOrder": 3
  },
  {
    "id": "texture",
    "href": "creation-texture.html",
    "name": "Texture Maker",
    "icon": "▧",
    "category": "Creation Studio",
    "description": "Generate seamless materials and maps.",
    "parent": "terrain",
    "roadmap": "creation-texture-roadmap.html",
    "recent": true,
    "roadmapOrder": 2
  },
  {
    "id": "planet",
    "href": "creation-planet.html",
    "name": "Planet Generator",
    "icon": "◉",
    "category": "Creation Studio",
    "description": "Create procedural planetary worlds.",
    "parent": "terrain",
    "roadmap": "creation-planet-roadmap.html",
    "recent": true,
    "roadmapOrder": 4
  },
  {
    "id": "assets",
    "href": "creation-assets.html",
    "name": "Asset Tools",
    "icon": "◇",
    "category": "Creation Studio",
    "description": "Create and export reusable game geometry.",
    "parent": "terrain",
    "roadmap": "creation-assets-roadmap.html",
    "recent": true,
    "roadmapOrder": 5
  },
  {
    "id": "units",
    "href": "creation-units.html",
    "name": "Unit Simulation Studio",
    "icon": "⚔",
    "category": "Creation Studio",
    "description": "Experiment with seeded army movement, targeting and separation.",
    "parent": "terrain",
    "roadmap": "creation-units-roadmap.html",
    "recent": true,
    "roadmapOrder": 6
  },
  {
    "id": "recipes",
    "href": "recipes.html",
    "name": "Recipes",
    "icon": "♨",
    "category": "Kitchen",
    "description": "Browse recipes and use cooking tools.",
    "parent": "home",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "recipe-catalog",
    "href": "recipes.html#recipes",
    "name": "Recipe catalog",
    "icon": "♨",
    "category": "Kitchen",
    "description": "Recipe catalogue view.",
    "parent": "recipes",
    "roadmap": null,
    "recent": false
  },
  {
    "id": "groceries",
    "href": "recipes.html#groceries",
    "name": "Grocery list",
    "icon": "☷",
    "category": "Kitchen",
    "description": "Manage the local shopping list.",
    "parent": "recipes",
    "roadmap": null,
    "recent": false,
    "quickOrder": 3,
    "quickLabel": "Grocery list"
  },
  {
    "id": "news",
    "href": "news.html",
    "name": "World News",
    "icon": "◉",
    "category": "News",
    "description": "Collected world news headlines and map.",
    "parent": "home",
    "roadmap": "news-roadmap.html",
    "recent": true,
    "roadmapOrder": 0,
    "roadmapLabel": "News Station"
  },
  {
    "id": "local",
    "href": "news-local.html",
    "name": "Local GTA",
    "icon": "⌖",
    "category": "News",
    "description": "Local news, weather and alerts.",
    "parent": "news",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "space",
    "href": "news-space.html",
    "name": "Space Monitor",
    "icon": "◎",
    "category": "Space & Technology",
    "description": "Space weather, launches and technology.",
    "parent": "news",
    "roadmap": null,
    "recent": true,
    "quickOrder": 5,
    "quickLabel": "Space Monitor"
  },
  {
    "id": "science",
    "href": "science-lab.html",
    "name": "Science Lab",
    "icon": "⚛",
    "category": "Space & Technology",
    "description": "Interactive science simulations.",
    "parent": "space",
    "roadmap": null,
    "recent": true,
    "quickOrder": 2,
    "quickLabel": "Science Lab"
  },
  {
    "id": "entertainment",
    "href": "entertainment.html",
    "name": "Entertainment",
    "icon": "▣",
    "category": "Entertainment",
    "description": "Movie and TV discovery, charts, releases and personal watchlist.",
    "parent": "home",
    "roadmap": "entertainment-roadmap.html",
    "recent": true,
    "roadmapOrder": 8
  },
  {
    "id": "watchlist",
    "href": "watchlist.html",
    "name": "Watchlist",
    "icon": "▣",
    "category": "Entertainment",
    "description": "Track films and series.",
    "parent": "entertainment",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "planner",
    "href": "planner.html",
    "name": "Life Planner",
    "icon": "▦",
    "category": "Personal",
    "description": "Calendar and upcoming events.",
    "parent": "home",
    "roadmap": null,
    "recent": true,
    "quickOrder": 4,
    "quickLabel": "Calendar"
  },
  {
    "id": "gps",
    "href": "gps.html",
    "name": "GPS Navigator",
    "icon": "➤",
    "category": "Navigation",
    "description": "Map, directions and trip tracking.",
    "parent": "home",
    "roadmap": null,
    "recent": true,
    "quickOrder": 6,
    "quickLabel": "GPS Navigator"
  },
  {
    "id": "dev",
    "href": "dev-options.html",
    "name": "Dev Options",
    "icon": "⚙",
    "category": "Nexus",
    "description": "Browser-local preferences and diagnostics.",
    "parent": "home",
    "roadmap": null,
    "recent": false
  },
  {
    "id": "core-roadmap",
    "href": "nexus-roadmap.html",
    "name": "Nexus Core roadmap",
    "icon": "⌘",
    "category": "Nexus",
    "description": "Shared framework development phases.",
    "parent": "home",
    "roadmap": null,
    "recent": false
  },
  {
    "id": "news-roadmap",
    "href": "news-roadmap.html",
    "name": "News Roadmap",
    "icon": "◉",
    "category": "News",
    "description": "News Station development phases.",
    "parent": "news",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "terrain-roadmap",
    "href": "creation-terrain-roadmap.html",
    "name": "Terrain Generator Roadmap",
    "icon": "◈",
    "category": "Creation Studio",
    "description": "Terrain Generator development phases.",
    "parent": "terrain",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "dungeon-roadmap",
    "href": "creation-dungeon-roadmap.html",
    "name": "Dungeon Generator Roadmap",
    "icon": "▦",
    "category": "Creation Studio",
    "description": "Dungeon Generator development phases.",
    "parent": "dungeon",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "texture-roadmap",
    "href": "creation-texture-roadmap.html",
    "name": "Texture Maker Roadmap",
    "icon": "▧",
    "category": "Creation Studio",
    "description": "Texture Maker development phases.",
    "parent": "texture",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "planet-roadmap",
    "href": "creation-planet-roadmap.html",
    "name": "Planet Generator Roadmap",
    "icon": "◉",
    "category": "Creation Studio",
    "description": "Planet Generator development phases.",
    "parent": "planet",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "assets-roadmap",
    "href": "creation-assets-roadmap.html",
    "name": "Asset Tools Roadmap",
    "icon": "◇",
    "category": "Creation Studio",
    "description": "Asset Tools development phases.",
    "parent": "assets",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "units-roadmap",
    "href": "creation-units-roadmap.html",
    "name": "Unit Simulation Studio Roadmap",
    "icon": "⚔",
    "category": "Creation Studio",
    "description": "Unit simulation research phases.",
    "parent": "units",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "fantasy-map",
    "href": "creation-fantasy.html",
    "name": "Fantasy Map Studio",
    "icon": "✧",
    "category": "Creation Studio",
    "description": "Design seeded continents, islands and fantasy campaign worlds.",
    "parent": "terrain",
    "roadmap": "creation-fantasy-roadmap.html",
    "recent": true,
    "roadmapOrder": 7
  },
  {
    "id": "fantasy-map-roadmap",
    "href": "creation-fantasy-roadmap.html",
    "name": "Fantasy Map Studio Roadmap",
    "icon": "✧",
    "category": "Creation Studio",
    "description": "Fantasy world design development phases.",
    "parent": "fantasy-map",
    "roadmap": null,
    "recent": true
  },
  {
    "id": "entertainment-roadmap",
    "href": "entertainment-roadmap.html",
    "name": "Entertainment Roadmap",
    "icon": "▣",
    "category": "Entertainment",
    "description": "Entertainment Hub development phases.",
    "parent": "entertainment",
    "roadmap": null,
    "recent": true
  },
{
  "id": "city",
  "href": "creation-city.html",
  "name": "City Generator",
  "icon": "▥",
  "category": "Creation Studio",
  "description": "Plan and generate seeded game-ready urban environments.",
  "parent": "terrain",
  "roadmap": "creation-city-roadmap.html",
  "recent": true,
  "roadmapOrder": 9
},
{
  "id": "city-roadmap",
  "href": "creation-city-roadmap.html",
  "name": "City Generator Roadmap",
  "icon": "▥",
  "category": "Creation Studio",
  "description": "City Generator development phases.",
  "parent": "city",
  "roadmap": null,
  "recent": true
},
{
  "id": "utility-toolbox",
  "href": "utility-toolbox.html",
  "name": "Utility Toolbox",
  "icon": "⚙",
  "category": "Utilities",
  "description": "Everyday calculators, converters, timers and practical browser tools.",
  "parent": "home",
  "roadmap": "utility-toolbox-roadmap.html",
  "recent": true,
  "roadmapOrder": 10
},
{
  "id": "utility-toolbox-roadmap",
  "href": "utility-toolbox-roadmap.html",
  "name": "Utility Toolbox Roadmap",
  "icon": "⚙",
  "category": "Utilities",
  "description": "Utility Toolbox development phases.",
  "parent": "utility-toolbox",
  "roadmap": null,
  "recent": true
},
{
  "id": "stock-market",
  "href": "stock-market.html",
  "name": "Stock Market",
  "icon": "↗",
  "category": "Finance",
  "description": "Visual market research, charts and beginner investing education.",
  "parent": "home",
  "roadmap": "stock-market-roadmap.html",
  "recent": true,
  "roadmapOrder": 11
},
{
  "id": "stock-market-roadmap",
  "href": "stock-market-roadmap.html",
  "name": "Stock Market Roadmap",
  "icon": "↗",
  "category": "Finance",
  "description": "Stock Market development phases.",
  "parent": "stock-market",
  "roadmap": null,
  "recent": true
},
{
  "id": "deals",
  "href": "deals/index.html",
  "name": "Deals & Savings",
  "icon": "◇",
  "category": "Shopping",
  "description": "Canadian savings sources, coupon notebook and live game deals.",
  "parent": "home",
  "roadmap": "deals/roadmap.html",
  "recent": true,
  "roadmapOrder": 12
},
{
  "id": "deals-roadmap",
  "href": "deals/roadmap.html",
  "name": "Deals & Savings Roadmap",
  "icon": "◇",
  "category": "Shopping",
  "description": "Deals and savings development phases.",
  "parent": "deals",
  "roadmap": null,
  "recent": true
},
{
  "id": "service-monitor",
  "href": "service-monitor/index.html",
  "name": "Global Service Monitor",
  "icon": "◎",
  "category": "Nexus",
  "description": "Official service-status directory and internet infrastructure monitor.",
  "parent": "home",
  "roadmap": "service-monitor/roadmap.html",
  "recent": true,
  "quickOrder": 7,
  "quickLabel": "Service Monitor",
  "roadmapOrder": 13
},
{
  "id": "service-monitor-roadmap",
  "href": "service-monitor/roadmap.html",
  "name": "Service Monitor Roadmap",
  "icon": "◎",
  "category": "Nexus",
  "description": "Service status monitoring development phases.",
  "parent": "service-monitor",
  "roadmap": null,
  "recent": true
},
{
  "id": "web-explorer",
  "href": "home/web-explorer/index.html",
  "name": "Web Explorer",
  "icon": "◎",
  "category": "Nexus",
  "description": "Curated websites, live maps and useful open-source projects.",
  "parent": "home",
  "roadmap": null,
  "recent": true,
  "quickOrder": 8,
  "quickLabel": "Web Explorer"
},
{
  "id": "techdesk",
  "href": "techdesk/index.html",
  "name": "TechDesk",
  "icon": "⌘",
  "category": "IT Support",
  "description": "Personal technical knowledge, driver references and troubleshooting tools.",
  "parent": "home",
  "roadmap": "techdesk/roadmap.html",
  "recent": true,
  "roadmapOrder": 14
},
{
  "id": "techdesk-roadmap",
  "href": "techdesk/roadmap.html",
  "name": "TechDesk Roadmap",
  "icon": "⌘",
  "category": "IT Support",
  "description": "Technical support workstation development phases.",
  "parent": "techdesk",
  "roadmap": null,
  "recent": true
}
];
// Group membership and intentional context-specific display labels.
const menus={
  "main": [
    [
      "home"
    ],
    [
      "arcade",
      "Games"
    ],
    [
      "recipes"
    ],
    [
      "news",
      "News"
    ],
    [
      "entertainment"
    ],
    [
      "planner"
    ],
    ["utility-toolbox","Tools"],
    ["stock-market"],
    ["deals","Deals"],
    ["web-explorer"]
  ],
  "tools": [["utility-toolbox","Utility Toolbox"],["techdesk","TechDesk"],["gps","GPS"]],
  "techdesk": [["techdesk","Overview"],["techdesk-roadmap","Development roadmap"]],
  "serviceMonitor": [["service-monitor","Overview"],["service-monitor-roadmap","Development roadmap"]],
  "deals": [["deals","Overview"],["deals-roadmap","Development roadmap"]],
  "markets": [
    ["stock-market","Overview"],
    ["stock-market-roadmap","Development roadmap"]
  ],
  "utilities": [
    ["utility-toolbox","Overview"],
    ["utility-toolbox-roadmap","Development roadmap"]
  ],
  "entertainment": [
    ["entertainment","Overview"],
    ["watchlist","My Watchlist"]
  ],
  "entertainmentDevelopment": [
    ["entertainment-roadmap","Development roadmap"]
  ],
  "recipes": [
    [
      "recipe-catalog",
      null,
      {
        "id": "recipeTab",
        "controls": "recipeView"
      }
    ],
    [
      "groceries",
      null,
      {
        "id": "groceryTab",
        "controls": "groceryView",
        "badge": "groceryBadge"
      }
    ]
  ],
  "games": [
    [
      "arcade"
    ],
    [
      "toolbox"
    ],
    [
      "terrain",
      "Creation Studio"
    ]
  ],
  "studio": [
    [
      "terrain",
      null,
      null,
      true
    ],
    [
      "dungeon",
      null,
      null,
      true
    ],
    [
      "texture",
      null,
      null,
      true
    ],
    [
      "planet",
      null,
      null,
      true
    ],
    [
      "assets",
      null,
      null,
      true
    ],
    [
      "units",
      null,
      null,
      true
    ],
    ["fantasy-map",null,null,true],
    ["city",null,null,true]
  ],
  "news": [
    [
      "news",
      null,
      null,
      true
    ],
    [
      "local",
      null,
      null,
      true
    ],
    [
      "space",
      "Space & Technology"
    ]
  ],
  "space": [
    [
      "space"
    ],
    [
      "science",
      null,
      null,
      true
    ]
  ],
  "newsDevelopment": [
    [
      "news-roadmap",
      "Development roadmap"
    ]
  ]
};
function createRegistry(input=records){
 const oldPaths=new Map(input.map(a=>[a.href,a.id]));
 if(oldPaths.size!==input.length)throw Error('Duplicate application href');
 const byId=new Map(),paths=new Map(),historyPaths=new Set();
 const apps=input.map(record=>{
  const {id,href,canonical,aliases,historyPath}=record;
  const [legacyFile,fragment,extra]=href.split('#');
  filePath(legacyFile);
  if(extra!==undefined||(fragment!==undefined&&!/^[a-z][a-z0-9-]*$/.test(fragment)))throw Error('Invalid fragment: '+id);
  const fragmentPage=fragment&&input.find(a=>a.id===record.parent);
  if(fragment&&(legacyFile!==fragmentPage?.href||canonical||aliases||historyPath||record.recent))throw Error('Invalid fragment: '+id);
  const file=filePath(fragmentPage?.canonical||canonical||legacyFile);
  if(!file.endsWith('.html')||!/^[a-z][a-z0-9-]*$/.test(id)||byId.has(id))throw Error('Invalid application: '+id);
  const entry={...record,href:file+(fragment?'#'+fragment:''),file};
  if(!fragment){
   entry.historyPath=filePath(historyPath||legacyFile);
   if(!/^(?:[a-z][a-z0-9-]*\/)*[a-z][a-z0-9-]*\.html$/.test(entry.historyPath)||historyPaths.has(entry.historyPath.toLowerCase()))throw Error('Invalid history path: '+id);
   historyPaths.add(entry.historyPath.toLowerCase());
   if(aliases!==undefined&&!Array.isArray(aliases))throw Error('Invalid aliases: '+id);
   for(const route of [file,...(aliases||[])]){
    if(!filePath(route).endsWith('.html')||paths.has(route.toLowerCase()))throw Error('Invalid or conflicting portal route: '+route);
    paths.set(route.toLowerCase(),id);
   }
  }
  byId.set(id,entry);
  return entry;
 });
 function app(id){const entry=byId.get(id);if(!entry)throw Error('Unknown application '+id);return entry}
 for(const entry of apps){
  const ancestors=new Set([entry.id]);
  for(let parent=entry.parent;parent;parent=app(parent).parent){
   if(ancestors.has(parent))throw Error('Application parent cycle: '+entry.id);
   ancestors.add(parent);
  }
  if(entry.roadmap){
   const roadmap=app(oldPaths.get(entry.roadmap));
   if(roadmap.parent!==entry.id||roadmap.file!==roadmap.href)throw Error('Invalid roadmap: '+entry.id);
   entry.roadmapId=roadmap.id;
   entry.roadmap=roadmap.file;
  }
  if(entry.historyPath&&paths.has(entry.historyPath.toLowerCase())&&paths.get(entry.historyPath.toLowerCase())!==entry.id)throw Error('Conflicting history path: '+entry.id);
 }
 function links(group){return menus[group].map(([id,label,meta,icon])=>{const a=app(id);const entry=[a.href,label||((icon?a.icon+' ':'')+a.name)];if(meta)entry.push(meta);return entry})}
 const quick=()=>apps.filter(a=>Number.isInteger(a.quickOrder)).sort((a,b)=>a.quickOrder-b.quickOrder);
 const directory=()=>apps.filter(a=>a.roadmap&&Number.isInteger(a.roadmapOrder)).sort((a,b)=>a.roadmapOrder-b.roadmapOrder);
 return {apps,app,links,quick,directory,menus};
}
module.exports={...createRegistry(),createRegistry,records};
