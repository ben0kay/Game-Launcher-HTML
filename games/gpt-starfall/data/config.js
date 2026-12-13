'use strict';
// Authoritative generation and art defaults.
(function(root){const config={
  "version": "0.2.0",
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
        30,
        62,
        77
      ],
      "deep": [
        11,
        20,
        41
      ],
      "low": [
        42,
        71,
        59
      ],
      "alternate": [
        73,
        56,
        89
      ],
      "high": [
        77,
        79,
        87
      ],
      "peak": [
        202,
        222,
        232
      ],
      "shore": [
        82,
        93,
        91
      ],
      "rock": [
        71,
        66,
        84
      ]
    }
  },
  "terrain": {
    "lowland": "Lowlands",
    "highland": "Highlands",
    "mountain": "Mountains",
    "coastal": "Coastal plains"
  },
  "generationVersion": 2,
  "defaultTheme": "xenon",
  "seaLevel": 0.12,
  "snowline": 0.79,
  "relief": {
    "pitch": 42,
    "heightScale": 88,
    "rasterScale": 3,
    "maxElevation": 1.28
  }
};if(typeof module==='object'&&module.exports)module.exports=config;else root.StarfallConfig=config;})(globalThis);
