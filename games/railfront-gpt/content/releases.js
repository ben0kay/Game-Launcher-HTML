'use strict';
(function(R){
 R.releases=Object.freeze([
  {version:'0.2.0',date:'2026-12-13',title:'Natural countryside & locomotive graphics',notes:[
   'Smoothed terrain geometry and lighting, layered natural grass coloration and mipmapped grass and gravel textures.',
   'Mixed broadleaf and conifer trees with irregular crowns, tapered trunks, distance detail and near-track grass tufts.',
   'Rounded locomotive cabin panels, angled dashboard, circular instruments, needles, digital readout, control levers and windshield wipers.',
   'New material-specific lighting, atmospheric sky and clouds; no external assets or runtime dependencies.',
   'Visual quality and hardware FPS still require in-browser review.'
  ]},
  {version:'0.1.1',date:'2026-12-13',title:'Main menu & rendering review',notes:[
   'Start Game, loading progress, return to menu and version history.',
   'Graphics and terrain initialize only after Start Game. No redundant animation frames while awaiting worker results.',
   'LOD hysteresis, improved railway depth precision, track shoulder clearance and tree-ground contact.',
   'Cab-first rendering and fewer temporary allocations. Hardware FPS verification remains pending.'
  ]},
  {version:'0.1.0',date:'2026-12-13',title:'First railway prototype',notes:[
   'Stationary 3D locomotive cab and controls, 16.384 km square green countryside, raised railway and sparse trees.',
   'Chunked WebGL rendering, three scenery LODs, inverted mouse look and resolution settings.'
  ]}
 ]);
})(globalThis.Rail);
