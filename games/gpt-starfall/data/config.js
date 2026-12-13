'use strict';
// Authoritative world-generation defaults and faction metadata.
(function(root){const config={
  "version": "0.1.0",
  "defaultSeed": "424242",
  "width": 384,
  "height": 240,
  "sectorCounts": [
    60,
    100,
    160
  ],
  "factions": [
    {
      "id": "vanguard",
      "name": "Vanguard Compact",
      "color": "#3b82f6"
    },
    {
      "id": "mycel",
      "name": "Mycel Collective",
      "color": "#4caf50"
    },
    {
      "id": "meridian",
      "name": "Meridian Exchange",
      "color": "#e8e3d3"
    },
    {
      "id": "halcyon",
      "name": "Halcyon Array",
      "color": "#22d3ee"
    },
    {
      "id": "helion",
      "name": "Helion Dominion",
      "color": "#f59e0b"
    },
    {
      "id": "freeholds",
      "name": "Freeholds",
      "color": "#9ca3af"
    }
  ],
  "themes": {
    "verdant": {
      "name": "Verdant",
      "water": [
        20,
        48,
        64
      ],
      "deep": [
        7,
        22,
        37
      ],
      "low": [
        75,
        107,
        64
      ],
      "high": [
        121,
        126,
        94
      ],
      "peak": [
        200,
        207,
        207
      ]
    },
    "xenon": {
      "name": "Xenon",
      "water": [
        31,
        32,
        65
      ],
      "deep": [
        12,
        15,
        35
      ],
      "low": [
        95,
        75,
        112
      ],
      "high": [
        145,
        104,
        106
      ],
      "peak": [
        205,
        184,
        176
      ]
    }
  },
  "terrain": {
    "lowland": "Lowlands",
    "highland": "Highlands",
    "mountain": "Mountains",
    "coastal": "Coastal plains"
  }
};if(typeof module==='object'&&module.exports)module.exports=config;else root.StarfallConfig=config;})(globalThis);
