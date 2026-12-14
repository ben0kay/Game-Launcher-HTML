'use strict';
// Authoritative generation and art defaults.
(function(root){const config={
  "version": "0.2.3",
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
      ],
      "alternate": [
        102,
        112,
        70
      ],
      "shore": [
        114,
        111,
        84
      ],
      "rock": [
        102,
        101,
        100
      ]
    },
    "xenon": {
      "name": "Xenon",
      "water": [
        55,
        145,
        156
      ],
      "deep": [
        12,
        32,
        53
      ],
      "low": [
        49,
        121,
        100
      ],
      "alternate": [
        111,
        89,
        139
      ],
      "high": [
        112,
        101,
        128
      ],
      "peak": [
        216,
        236,
        250
      ],
      "shore": [
        176,
        175,
        190
      ],
      "rock": [
        90,
        104,
        134
      ]
    }
  },
  "vegetation": {
    "spacing": 1.9,
    "maxTrees": 6000,
    "minElevation": 0.145,
    "maxElevation": 0.72,
    "maxSlope": 0.48,
    "heightMin": 0.55,
    "heightMax": 1.05,
    "palettes": {"verdant": [42, 83, 47], "xenon": [26, 79, 69]}
  },
  "terrain": {
    "lowland": "Lowlands",
    "highland": "Highlands",
    "mountain": "Mountains",
    "coastal": "Coastal plains"
  },
  "generationVersion": 4,
  "defaultTheme": "xenon",
  "seaLevel": 0.12,
  "snowline": 0.82,
  "continent": {"rangeCount": 28, "rangeMinSpacing": 19, "lakeCount": 8, "lakeMinSpacing": 23},
  "relief": {
    "pitch": 34.4,
    "heightScale": 18,
    "rasterScale": 6,
    "desktopRasterScale": 8,
    "maxElevation": 1.02
  }
};if(typeof module==='object'&&module.exports)module.exports=config;else root.StarfallConfig=config;})(globalThis);
