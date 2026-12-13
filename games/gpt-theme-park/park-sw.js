'use strict';

const scope = self.registration.scope;
// Keep legacy and other deployment scopes outside this cleanup namespace.
const PREFIX = 'nexus-pwa:theme-park:' + encodeURIComponent(scope) + ':';
const CACHE = PREFIX + 'v0.5.230';
const shell = new URL('index.html', scope).href;
const assets = new Set([
  'index.html',
  'ui/visitors/experience-list.css?v=1',
  'ui/styles/style.css?v=26',
  'debug/visitor-lab.css?v=3',
  'ui/pov/walking-view.css?v=3',
  'ui/styles/navy.css?v=56',
  'ui/codex/codex.css?v=3',
  'ui/progression/research.css?v=7',
   'ui/inspectors/asset-hover.css?v=1',
  'ui/placement/cursor-hint.css?v=2',
  'simulation/tracks/track.js?v=14',
  'assets/definitions.js?v=20',
  'assets/models/upgrade-visuals.js?v=1',
  'assets/registry.js?v=13',
  'assets/progression/milestones.js?v=1',
  'assets/progression/research.js?v=5',
  'assets/progression/definitions.js?v=3',
  'assets/progression/upgrades.js?v=2',
  'simulation/progression/requirements.js?v=2',
  'simulation/progression/upgrade-effects.js?v=2',
  'simulation/progression/upgrade-registry.js?v=3',
  'simulation/progression/research-work.js?v=2',
  'simulation/progression/blueprint-acquisition.js?v=1',
  'simulation/progression/state.js?v=6',
  'simulation/time-climate/calendar.js?v=1',
  'simulation/time-climate/weather-types.js?v=1',
  'simulation/time-climate/climate-profiles.js?v=1',
  'simulation/time-climate/weather-system.js?v=1',
  'simulation/progression/statistics.js?v=1',
  'simulation/progression/milestones.js?v=1',
  'assets/layouts.js?v=2',
  'persistence/migrations.js?v=1',
  'persistence/map-slots.js?v=1',
  'simulation/progression/research-view.js?v=4',
  'maps/sunshine-meadows.js?v=1',
  'maps/configuration.js?v=1',
  'simulation/progression/upgrade-state.js?v=2',
  'simulation/limits.js?v=1',
  'simulation/staff/payroll.js?v=1',
  'simulation/land/ownership.js?v=1',
  'assets/staff/catalogue.js?v=1',
  'simulation/placement/footprint-validation.js?v=1',
  'simulation/construction/lifecycle.js?v=1',
  'simulation/finance/guest-pricing.js?v=1',
  'persistence/settings.js?v=1',
  'model.js?v=99',
  'simulation/placement/scenery-line.js?v=1',
  'simulation/placement/change-scope.js?v=1',
  'rendering/path-fx.js?v=12',
  'rendering/scenery-growth.js?v=5',
  'simulation/tracks/track-core.js?v=3',
  'assets/tracks/coaster.js?v=13',
  'assets/tracks/presets.js?v=1',
  'simulation/visitors/behaviour-settings.js?v=3',
  'simulation/visitors/recreation-policy.js?v=1',
  'simulation/visitors/activity-planner.js?v=2',
  'simulation/visitors/built-in-activities.js?v=9',
  'simulation/visitors/route-preview.js?v=3',
  'simulation/visitors/walking-waypoints.js?v=1',
  'simulation/visitors/scenery-influence.js?v=1',
  'simulation/visitors/memories.js?v=1',
  'simulation/visitors/needs.js?v=16',
  'simulation/movement.js?v=1',
  'simulation/visitors/route-choice.js?v=2',
  'simulation/visitors/queue-patience.js?v=4',
  'simulation/rides/motion.js?v=1',
  'simulation/rides/rides.js?v=52',
  'simulation/transport/transport.js?v=17',
  'simulation/facilities/shops.js?v=40',
  'simulation/facilities/carnival.js?v=9',
  'simulation/facilities/registry.js?v=1',
  'simulation/facilities/demand.js?v=2',
  'simulation/facilities/amenities.js?v=5',
  'simulation/facilities/facilities.js?v=7',
  'simulation/visitors/visitors.js?v=61',
  'simulation/staff/research-posts.js?v=3',
  'simulation/staff/job-registry.js?v=1',
  'simulation/staff/ride-repairs.js?v=2',
  'simulation/progression/retrofit.js?v=1',
  'simulation/staff/staff.js?v=16',
  'assets/models/model-detail.js?v=2',
  'assets/models/detail-primitives.js?v=1',
  'assets/models/geometry.js?v=4',
  'assets/models/scenery-tools.js?v=1',
  'assets/models/trees.js?v=3',
  'assets/models/flowers.js?v=2',
  'assets/models/shrubs.js?v=1',
  'assets/models/furniture.js?v=2',
  'assets/models/decor.js?v=2',
  'assets/models/shops.js?v=4',
  'assets/models/facilities.js?v=4',
  'assets/models/registry.js?v=1',
  'assets/models/rides/spinners.js?v=6',
  'assets/models/rides/ferris.js?v=3',
  'assets/models/rides/coaster.js?v=4',
  'assets/models/rides/splash.js?v=2',
  'assets/models/carnival.js?v=1',
  'assets/models/environment/entrance.js?v=2',
  'assets/models/environment/roads.js?v=2',
  'assets/models/environment/parking.js?v=2',
  'assets/models/environment/waterfront.js?v=2',
  'assets/models/environment/terrain.js?v=5',
  'assets/models/environment/paths.js?v=4',
  'assets/models/environment/vehicles.js?v=1',
  'assets/models/environment/title-diorama.js?v=4',
  'assets/models/rides/custom-track.js?v=1',
  'assets/models/characters/hair.js?v=1',
  'assets/models/characters/clothing.js?v=1',
  'assets/models/characters/equipment.js?v=2',
  'assets/models/characters/staff.js?v=1',
  'assets/models/characters/body.js?v=3',
  'assets/models/characters/templates.js?v=3',
  'rendering/camera.js?v=8',
  'rendering/pov/perspective-camera.js?v=5',
  'rendering/shaders.js?v=5',
  'rendering/lighting.js?v=2',
  'rendering/shadows.js?v=3',
  'rendering/mesh-buffers.js?v=3',
  'rendering/static-chunks.js?v=2',
  'rendering/crowd.js?v=8',
  'rendering/gpu-crowd.js?v=2',
  'rendering/upgrade-visuals.js?v=1',
  'rendering/placed-models.js?v=3',
  'rendering/overlays.js?v=3',
  'rendering/preview.js?v=2',
  'rendering/construction.js?v=4',
  'rendering/ground-lights.js?v=1',
  'rendering/scene.js?v=102',
  'audio/audio.js?v=11',
  'audio/soundtrack/config.js?v=1',
  'audio/soundtrack/registry.js?v=1',
  'audio/soundtrack/manager.js?v=1',
  'ui/soundtrack-settings.js?v=1',
  'ui/guide/park-guide.js?v=17',
  'ui/asset-thumbnails.js?v=1',
  'ui/progression/locked-cards.js?v=2',
  'ui/codex/asset-codex.js?v=5',
  'ui/inspectors/shared-sections.js?v=3',
  'ui/inspectors/service-sections.js?v=1',
  'ui/inspectors/staff-section.js?v=1',
  'ui/inspectors/attraction-sections.js?v=3',
  'ui/inspectors/research-section.js?v=1',
  'ui/inspectors/upgrade-section.js?v=3',
  'ui/inspectors/structure-inspector.js?v=6',
  'ui/progression/milestones.js?v=2',
  'ui/progression/research-panel.js?v=8',
  'ui/inspectors/asset-hover.js?v=1',
   'debug/performance.js?v=13',
   'debug/visitor-population.js?v=1',
   'debug/visitor-lab.js?v=5',
   'debug/debug.js?v=5',
   'ui/placement/cursor-hint.js?v=2',
  'ui/pov/walking-view.js?v=5',
  'ui/placement/tool-registry.js?v=1',
  'ui/visitors/thought-bubbles.js?v=1',
  'ui/visitors/experience-list.js?v=1',
  'app.js?v=143',
  'park-install.js?v=1',
  'park.webmanifest',
  'icon-192.png',
  'icon-512.png'
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  // A release activates only after its complete shell is available.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, {cache: 'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const page = request.mode === 'navigate' && (url.origin + url.pathname === shell ||
    url.origin + url.pathname === scope);
  if (!page && !assets.has(url.href)) return;
  const key = page ? shell : url.href;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ));
});
