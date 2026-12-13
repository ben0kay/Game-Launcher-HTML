'use strict';
(function(R){
 R.releases=Object.freeze([
  {version:'0.4.0',date:'2026-12-13',title:'Rolling hills & organic railway alignment',notes:[
   'Broad rolling countryside with a natural valley-side profile, gentle horizontal curves and subtle rising/falling grades.',
   'Metric centreline samples, distance-based sleepers, smooth ballast and rail strips, graded shoulders and route-aware vegetation.',
   'Cab, mouse controls and camera share the route orientation; gravity contributes to acceleration and braking on grades.',
   'Existing chunk budget, LOD profiles, locomotive controls and version history retained. Browser visual and hardware validation remain separate.'
  ]},
  {version:'0.3.0',date:'2026-12-13',title:'Interactive diesel locomotive & train physics',notes:[
   'Mouse hover identifies actual 3D engine button, throttle and brake controls; left click or drag to operate, right drag to look.',
   '120 tonne diesel-electric locomotive, engine startup delay, eight throttle notches, traction and power limits, rolling/air resistance and gradual service braking.',
   'Consist-based vehicle mass and brake force, fixed-step route motion and automatic end-of-line braking protection.',
   'Working analogue speed and brake gauges, live digital speed display, animated physical levers and engine indicator.',
   'Static landscape buffers remain streamed; dynamic cockpit geometry updates only when visible readings change.'
  ]},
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
