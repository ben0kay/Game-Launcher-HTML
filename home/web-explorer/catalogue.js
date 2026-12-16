'use strict';
(function(root){const data=[
  {
    "id": "osiris",
    "name": "OSIRIS — Global Intelligence",
    "url": "https://osirisai.live/?layers=maritime,satellites,cctv,cctv_previews,live_news,earthquakes,global_incidents,day_night,cables,sdk_sea,sdk_air,sdk_naval,wind_controls,rain_controls",
    "source": "https://github.com/simplifaisoul/osiris",
    "category": "live-maps",
    "description": "Interactive global monitoring with maritime and satellite tracking, public cameras, news, earthquakes and weather layers.",
    "tags": [
      "Open source",
      "GitHub",
      "OSINT",
      "Live map"
    ]
  },
  {
    "id": "chronoglobe",
    "name": "ChronoGlobe",
    "url": "https://knalpas.github.io/chronoglobe/",
    "source": "https://github.com/knalpas/chronoglobe",
    "category": "science",
    "description": "Explore historical borders and events on an interactive globe from 5000 BC to the present.",
    "tags": [
      "History",
      "Timeline",
      "Globe"
    ]
  },
  {
    "id": "oldnyc",
    "name": "OldNYC",
    "url": "https://www.oldnyc.org/",
    "source": "https://github.com/danvk/oldnyc",
    "category": "websites",
    "description": "Explore historical photographs of New York City on an interactive map.",
    "tags": [
      "History",
      "Photography",
      "Map",
      "New York"
    ]
  },
  {
    "id": "city-roads",
    "name": "City Roads",
    "url": "https://anvaka.github.io/city-roads/",
    "source": "https://github.com/anvaka/city-roads",
    "category": "live-maps",
    "description": "Visualize the road network of a city using OpenStreetMap data.",
    "tags": [
      "Map",
      "Roads",
      "OpenStreetMap",
      "Visualization"
    ]
  },
  {
    "id": "little-world",
    "name": "Little World",
    "url": "https://rishabhguptajs.github.io/littleworld/",
    "source": "https://github.com/rishabhguptajs/littleworld",
    "category": "ai",
    "description": "Watch neural-network organisms evolve in a browser-based artificial-life simulation.",
    "tags": [
      "Simulation",
      "Evolution",
      "AI",
      "Emergent Behavior"
    ]
  },
  {
    "id": "global-radio",
    "name": "Global Radio",
    "url": "https://soufianeoi.github.io/global-radio/",
    "source": "https://github.com/soufianeoi/global-radio",
    "category": "websites",
    "description": "Discover and listen to internet radio stations around the world on an interactive 3D globe.",
    "tags": [
      "Music",
      "Radio",
      "3D Globe"
    ]
  },
  {
    "id": "map-of-github",
    "name": "Map of GitHub",
    "url": "https://anvaka.github.io/map-of-github/",
    "source": "https://github.com/anvaka/map-of-github",
    "category": "github",
    "description": "Discover related GitHub repositories on a vast interactive map.",
    "tags": [
      "GitHub",
      "Visualization",
      "Open Source",
      "Discovery"
    ]
  },
  {
    "id": "shadowbroker-live-map",
    "name": "ShadowBroker Live Map",
    "url": "https://shadowbroker.dev/map/",
    "source": "https://github.com/BigBodyCobain/Shadowbroker",
    "category": "live-maps",
    "description": "Read-only public global map of aircraft, ships, satellites and world events; data may be delayed.",
    "tags": [
      "OSINT",
      "Map",
      "Aircraft",
      "Ships",
      "Satellites"
    ]
  },
  {
    "id": "nasa-worldview",
    "name": "NASA Worldview",
    "url": "https://worldview.earthdata.nasa.gov/",
    "source": "https://github.com/nasa-gibs/worldview",
    "category": "science",
    "description": "Explore real satellite imagery of Earth, including weather, wildfire smoke and environmental changes over time.",
    "tags": [
      "NASA",
      "Satellite imagery",
      "Earth",
      "Open source"
    ]
  },
  {
    "id": "gridwatch-ontario",
    "name": "Gridwatch Ontario",
    "url": "https://gridwatch.ca/",
    "category": "websites",
    "description": "Monitor Ontario electricity demand, generation by fuel and power plant, and grid emissions.",
    "tags": [
      "Ontario",
      "Canada",
      "Energy",
      "Live data"
    ]
  },
  {
    "id": "amtraker",
    "name": "Amtraker",
    "url": "https://amtraker.com/",
    "category": "live-maps",
    "description": "Track actual passenger train locations and reported service progress across North America.",
    "tags": [
      "Trains",
      "Rail",
      "Transport",
      "Live map"
    ]
  },
  {
    "id": "ontario-511",
    "name": "Ontario 511",
    "url": "https://511on.ca/?SelectedLayers=Cameras",
    "category": "live-maps",
    "description": "Official Ontario highway cameras, road conditions, construction and traffic incident information.",
    "tags": [
      "Ontario",
      "Canada",
      "Public cameras",
      "Traffic"
    ]
  },
  {
    "id": "iss-live-cameras",
    "name": "ISS Live Cameras",
    "url": "https://www.nasa.gov/live/?channel=iss",
    "category": "science",
    "description": "NASA's live station views from orbit; feeds may be interrupted by communications or operations.",
    "tags": [
      "NASA",
      "Space",
      "ISS",
      "Public cameras"
    ]
  },
  {
    "id": "noaa-ocean-exploration",
    "name": "NOAA Ocean Exploration",
    "url": "https://oceanexplorer.noaa.gov/livestreams/",
    "category": "science",
    "description": "Watch deep-sea exploration and remotely operated vehicle footage during active scientific expeditions.",
    "tags": [
      "NOAA",
      "Ocean",
      "Science",
      "Live streams"
    ]
  },
  {
    "id": "explore-org",
    "name": "Explore.org",
    "url": "https://explore.org/livecams/currently-live",
    "category": "websites",
    "description": "Public live nature and wildlife webcams from around the world.",
    "tags": [
      "Wildlife",
      "Nature",
      "Public cameras",
      "Live streams"
    ]
  },
  {
    "id": "camsphere",
    "name": "CamSphere",
    "url": "https://camsphere.live/",
    "category": "live-maps",
    "description": "Browse public webcams of cities, landscapes, harbours and other locations on an interactive globe.",
    "tags": [
      "Public cameras",
      "Globe",
      "Live map"
    ]
  },
  {
    "id": "godsview-ai",
    "name": "GodsView AI",
    "url": "https://godsviewai.com/",
    "category": "live-maps",
    "description": "Explore a global map of publicly published cameras, including GTA traffic cameras, alongside aircraft, ships, satellites and weather.",
    "tags": [
      "Public cameras",
      "Live map",
      "Ontario",
      "Traffic"
    ]
  }
];
if(typeof module==='object'&&module.exports)module.exports=data;else root.WebExplorerCatalogue=data;
})(globalThis);
