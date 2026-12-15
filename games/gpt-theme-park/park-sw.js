'use strict';

const scope = self.registration.scope;
// Keep legacy and other deployment scopes outside this cleanup namespace.
const PREFIX = 'nexus-pwa:theme-park:' + encodeURIComponent(scope) + ':';
const CACHE = PREFIX + 'v0.5.421';
const shell = new URL('index.html', scope).href;
const assets = new Set([
  'index.html',
  'ui/visitors/visitor-icons.css?v=1',
  'ui/visitors/experience-list.css?v=1',
  'ui/styles/style.css?v=27',
  'debug/visitor-lab.css?v=4',
  'ui/pov/walking-view.css?v=6',
  'ui/styles/navy.css?v=72',
  'ui/hud/insight-maximize.css?v=1',
  'ui/placement/build-shortcuts.css?v=1',
  'ui/hud/guest-insights.css?v=1',
  'ui/hud/weather.css?v=2',
  'ui/staff/operations.css?v=1',
  'ui/finance/finance.css?v=3',
  'ui/guide/guide.css?v=3',
  'ui/codex/codex.css?v=6',
  'ui/progression/research.css?v=7',
   'ui/inspectors/asset-hover.css?v=1',
  'ui/placement/cursor-hint.css?v=2',
  'simulation/finance/ledger.js?v=3',
  'simulation/tracks/track-core.js?v=11',
  'simulation/tracks/profiles.js?v=14',
  'simulation/tracks/clearance.js?v=4',
  'simulation/tracks/track.js?v=15',
  'assets/visitor-items.js?v=3',
  'assets/definitions.js?v=66',
  'assets/models/upgrade-visuals.js?v=3',
  'simulation/maintenance/condition.js?v=5',
  'assets/configuration.js?v=4',
  'simulation/waste/bins.js?v=4',
  'simulation/waste/ground-mess.js?v=5',
  'simulation/waste/facility-state.js?v=1',
  'simulation/utilities/manager.js?v=2',
  'assets/registry.js?v=37',
  'assets/progression/milestones.js?v=1',
  'assets/progression/research.js?v=5',
  'assets/progression/definitions.js?v=3',
  'assets/progression/upgrades.js?v=2',
  'simulation/progression/requirements.js?v=2',
  'simulation/progression/upgrade-effects.js?v=3',
  'simulation/progression/upgrade-registry.js?v=3',
  'simulation/progression/research-work.js?v=3',
  'simulation/progression/blueprint-acquisition.js?v=2',
  'simulation/progression/state.js?v=6',
  'simulation/time-climate/calendar.js?v=2',
  'simulation/time-climate/weather-types.js?v=2',
  'simulation/time-climate/climate-profiles.js?v=2',
  'simulation/time-climate/weather-system.js?v=2',
  'simulation/progression/statistics.js?v=2',
  'simulation/progression/park-rating.js?v=2',
  'simulation/maintenance/cleanliness.js?v=4',
  'simulation/progression/milestones.js?v=2',
  'assets/layouts.js?v=4',
  'persistence/migrations.js?v=2',
  'persistence/map-slots.js?v=1',
  'simulation/progression/research-view.js?v=4',
  'maps/sunshine-meadows.js?v=10',
  'assets/models/environment/transport/parking/definition.js?v=1',
  'assets/models/environment/transport/coach/definition.js?v=1',
  'assets/models/environment/transport/port/definition.js?v=1',
  'assets/models/environment/transport/bridge/definition.js?v=1',
  'assets/models/environment/transport/roads/definition.js?v=1',
  'assets/models/environment/transport/security/definition.js?v=3',
  'assets/models/environment/transport/definitions.js?v=2',
  'maps/configuration.js?v=8',
  'simulation/progression/upgrade-state.js?v=2',
  'simulation/limits.js?v=1',
  'simulation/staff/patrol.js?v=3',
  'simulation/staff/life.js?v=5',
  'simulation/staff/payroll.js?v=2',
  'simulation/land/ownership.js?v=3',
  'assets/staff/catalogue.js?v=4',
  'simulation/placement/footprint-validation.js?v=3',
  'simulation/construction/lifecycle.js?v=1',
  'simulation/finance/guest-pricing.js?v=1',
  'persistence/settings.js?v=4',
  'simulation/facilities/operational-state.js?v=5',
  'simulation/staff/assignments.js?v=1',
  'simulation/staff/dispatch-choice.js?v=2',
  'simulation/visitors/virtual-waiting-zone.js?v=1',
  'simulation/transport/security-admission.js?v=5',
  'simulation/transport/gate.js?v=3',
  'simulation/configuration/settings.js?v=2',
  'simulation/tracks/coaster-construction.js?v=8',
  'simulation/placement/linked-buildings.js?v=1',
  'model.js?v=127',
  'simulation/placement/scenery-line.js?v=2',
  'simulation/placement/change-scope.js?v=3',
  'rendering/path-fx.js?v=12',
  'rendering/scenery-growth.js?v=6',
  'simulation/tracks/coaster-circuit.js?v=8',
  'assets/tracks/coaster.js?v=15',
  'assets/tracks/presets.js?v=2',
  'simulation/visitors/behaviour-settings.js?v=19',
  'simulation/visitors/urgency.js?v=4',
  'simulation/visitors/recreation-policy.js?v=5',
  'simulation/visitors/activity-planner.js?v=3',
  'simulation/visitors/recreation-channels.js?v=3',
  'simulation/visitors/built-in-activities.js?v=19',
  'simulation/visitors/route-preview.js?v=6',
  'simulation/visitors/walking-waypoints.js?v=1',
  'simulation/visitors/scenery-influence.js?v=1',
  'simulation/visitors/memories.js?v=3',
  'simulation/visitors/needs.js?v=25',
  'simulation/movement.js?v=2',
  'simulation/visitors/route-choice.js?v=5',
  'simulation/visitors/queue-patience.js?v=6',
  'simulation/rides/motion.js?v=11',
  'simulation/rides/fleet.js?v=2',
  'simulation/rides/rides.js?v=64',
  'simulation/transport/arrival-demand.js?v=3',
  'simulation/transport/transport.js?v=22',
  'simulation/facilities/paired-activity.js?v=1',
  'simulation/facilities/shops.js?v=58',
  'simulation/facilities/carnival.js?v=13',
  'simulation/facilities/registry.js?v=5',
  'simulation/facilities/demand.js?v=2',
  'simulation/facilities/amenities.js?v=10',
  'simulation/facilities/audience.js?v=1',
  'simulation/facilities/facilities.js?v=13',
  'simulation/visitors/thought-definitions.js?v=3',
  'simulation/visitors/guest-insights.js?v=3',
  'simulation/waste/disposal.js?v=4',
  'simulation/visitors/walking-frequency.js?v=1',
  'simulation/visitors/visitors.js?v=100',
  'simulation/staff/research-posts.js?v=4',
  'simulation/staff/ride-attendant-posts.js?v=5',
  'simulation/staff/job-registry.js?v=2',
  'simulation/staff/ride-repairs.js?v=6',
  'simulation/progression/retrofit.js?v=4',
  'simulation/staff/welfare.js?v=6',
  'simulation/staff/local-jobs.js?v=3',
  'simulation/staff/ground-cleaning.js?v=2',
  'simulation/staff/waste-service.js?v=3',
  'simulation/staff/staff.js?v=36',
  'assets/models/model-detail.js?v=2',
  'assets/models/detail-primitives.js?v=1',
  'assets/models/geometry.js?v=5',
  'assets/models/scenery-tools.js?v=1',
  'assets/models/trees.js?v=3',
  'assets/models/flowers.js?v=2',
  'assets/models/shrubs.js?v=1',
  'assets/models/furniture.js?v=2',
  'assets/models/decor.js?v=3',
  'assets/models/ground-mess.js?v=2',
  'assets/models/shops.js?v=11',
  'assets/models/facilities.js?v=10',
  'assets/models/registry.js?v=3',
  'assets/models/rides/spinners.js?v=10',
  'assets/models/rides/carousel.js?v=1',
  'assets/models/rides/roundabout.js?v=1',
  'assets/models/rides/kraken.js?v=1',
  'assets/models/rides/cyclone.js?v=1',
  'assets/models/rides/drop-tower.js?v=1',
  'assets/models/rides/ferris.js?v=3',
  'assets/models/rides/coaster.js?v=7',
  'assets/models/rides/splash.js?v=3',
  'assets/models/carnival.js?v=1',
  'assets/models/environment/entrance.js?v=3',
  'assets/models/environment/roads.js?v=6',
  'assets/models/environment/parking.js?v=3',
  'assets/models/environment/transport/coach/mesh.js?v=1',
  'assets/models/environment/transport/port/mesh.js?v=1',
  'assets/models/environment/transport/bridge/mesh.js?v=1',
  'assets/models/environment/transport/security/mesh.js?v=5',
  'assets/models/environment/transport-sites.js?v=5',
  'assets/models/environment/waterfront.js?v=2',
  'assets/models/environment/terrain.js?v=5',
  'assets/models/environment/paths.js?v=5',
  'assets/models/environment/vehicles.js?v=1',
  'assets/models/environment/title-diorama.js?v=5',
  'assets/models/rides/custom-track.js?v=4',
  'assets/models/characters/hair.js?v=1',
  'assets/models/characters/clothing.js?v=1',
  'assets/models/rides/stage.js?v=5',
  'assets/models/characters/equipment.js?v=4',
  'assets/models/characters/staff.js?v=1',
  'assets/models/characters/body.js?v=4',
  'assets/models/characters/templates.js?v=8',
  'rendering/camera.js?v=12',
  'rendering/pov/perspective-camera.js?v=7',
  'rendering/shaders.js?v=6',
  'rendering/lighting.js?v=3',
  'rendering/shadows.js?v=4',
  'rendering/mesh-buffers.js?v=3',
  'rendering/static-chunks.js?v=4',
  'rendering/ground-mess.js?v=1',
  'rendering/crowd.js?v=13',
  'rendering/gpu-crowd.js?v=9',
  'rendering/upgrade-visuals.js?v=2',
  'rendering/placed-models.js?v=4',
  'rendering/overlays.js?v=9',
  'rendering/preview.js?v=5',
  'rendering/construction.js?v=6',
  'rendering/ground-lights.js?v=1',
  'assets/models/rides/custom-coaster-train.js?v=1',
  'assets/models/rides/custom-coaster-station.js?v=5',
  'rendering/vehicle-batches.js?v=1',
  'rendering/scene.js?v=134',
  'audio/audio.js?v=11',
  'audio/soundtrack/config.js?v=1',
  'audio/soundtrack/registry.js?v=1',
  'audio/soundtrack/manager.js?v=1',
  'ui/soundtrack-settings.js?v=1',
  'ui/guide/guide-charts.js?v=2',
  'ui/guide/visitor-guide.js?v=10',
  'ui/visitors/visitor-icons.js?v=1',
  'ui/guide/park-guide.js?v=42',
  'ui/asset-thumbnails.js?v=3',
  'ui/progression/locked-cards.js?v=2',
  'ui/codex/asset-codex.js?v=10',
  'rendering/asset-orbit-renderer.js?v=1',
  'ui/codex/asset-viewer.js?v=1',
  'ui/inspectors/shared-sections.js?v=7',
  'ui/inspectors/service-sections.js?v=7',
  'ui/inspectors/staff-section.js?v=6',
  'ui/inspectors/attraction-sections.js?v=12',
  'ui/inspectors/research-section.js?v=2',
  'ui/inspectors/upgrade-section.js?v=5',
  'ui/inspectors/configuration-section.js?v=2',
  'ui/inspectors/structure-inspector.js?v=16',
  'ui/progression/milestones.js?v=2',
  'ui/progression/research-panel.js?v=8',
  'ui/inspectors/asset-hover.js?v=3',
   'debug/performance.js?v=23',
   'debug/visitor-population.js?v=4',
   'debug/visitor-lab.js?v=8',
   'debug/debug.js?v=7',
   'ui/placement/cursor-hint.js?v=3',
  'ui/pov/free-walk.js?v=1',
  'ui/pov/walking-view.js?v=7',
  'ui/placement/tool-registry.js?v=2',
  'ui/placement/build-shortcuts.js?v=1',
  'ui/placement/coaster-editor.js?v=7',
  'ui/visitors/thought-bubbles.js?v=3',
  'ui/visitors/experience-list.js?v=2',
  'ui/input/gestures.js?v=5',
  'ui/settings/dialog.js?v=4',
  'ui/hud/insight-maximize.js?v=1',
  'ui/hud/guest-insights-panel.js?v=2',
  'ui/hud/cleanliness-panel.js?v=3',
  'ui/hud/display.js?v=7',
  'persistence/map-dialogs.js?v=1',
  'ui/placement/demolition.js?v=2',
  'ui/menu/cinematic.js?v=2',
  'ui/menu/title-animations.js?v=3',
  'ui/menu/title-animations.css?v=3',
  'runtime/frame-loop.js?v=2',
  'ui/staff/assignment-selection.js?v=2',
  'ui/staff/patrol-overlay.js?v=2',
  'simulation/staff/operations.js?v=1',
  'ui/staff/operations-panel.js?v=1',
  'ui/finance/finance-view.js?v=3',
  'ui/finance/finance-panel.js?v=3',
  'ui/inspectors/gate-inspector.js?v=3',
  'app.js?v=207',
  'park-install.js?v=2',
  'ui/standalone-export.js?v=1',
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

// A waiting release may activate early only on an explicit menu request.
// Other park windows (including standalone installed windows) must close first.
self.addEventListener('message', event => {
  const port = event.ports?.[0];
  if (event.data?.type !== 'park-activate-update' || !port || !event.source?.id) return;
  event.waitUntil((async () => {
    try {
      const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
      const parkWindows = windows.filter(client => client.url.startsWith(scope));
      if (!parkWindows.some(client => client.id === event.source.id)) {
        port.postMessage({ok: false, reason: 'invalid-client'});
        return;
      }
      if (parkWindows.some(client => client.id !== event.source.id)) {
        port.postMessage({ok: false, reason: 'other-windows'});
        return;
      }
      port.postMessage({ok: true});
      await self.skipWaiting();
    } catch {
      port.postMessage({ok: false, reason: 'activation-failed'});
    }
  })());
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
