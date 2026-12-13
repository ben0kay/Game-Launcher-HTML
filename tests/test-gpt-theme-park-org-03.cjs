'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.resolve(__dirname, '../games/gpt-theme-park');
const read = name => fs.readFileSync(path.join(dir, name), 'utf8');
const M = require(path.join(dir, 'model.js'));

function fixture(model, mapDefinition) {
  const park = model.defaults();
  const point = (x, z) => ({x, z});
  const snapshots = {};
  const copy = value => JSON.parse(JSON.stringify(value));
  const plot = model.availableLand(park)[0];
  const boundary = model.boundary(park);
  const deniedLand = model.buyLand({...park, cash: 0}, plot);
  snapshots.land = [boundary, plot, deniedLand, model.buyLand(park, plot),
    model.owned(park, plot.x, plot.z), model.boundary(park), model.availableLand(park)];

  const pathResult = model.placePaths(park, 'plaza', point(6, 8), point(9, 8));
  const placement = model.place(park, 'carousel', 12, 14);
  assert(pathResult.ok && placement.ok);
  const building = placement.build;
  const end = building.completesAt;
  snapshots.construction = copy([placement, model.constructionStatus(building, park.minutes),
    model.constructionStatus(building, end - 1), model.constructionStatus(building, end),
    model.finishConstruction(park.builds, end - 1)]);
  snapshots.saveDuringWork = model.normalize(copy(park));
  assert(snapshots.saveDuringWork);
  snapshots.completed = [model.finishConstruction(park.builds, end), model.constructing(building)];

  const tree = model.place(park, 'tree', 4, 4).build;
  assert(tree);
  model.setSceneryVariation(tree, model.sceneryVariation('tree', 42, 4, 4));
  const move = model.structureMovePlan(park, tree, point(5, 5), 1);
  assert(move.ok);
  snapshots.movement = [model.structureMovePlan(park, tree, point(-100, -100)), move];
  const demolition = model.demolitionPlan({...park, builds: move.builds}, [move.build]);
  assert(demolition.ok);
  snapshots.demolition = demolition;
  snapshots.money = [pathResult.cost, park.cash, model.defaultGuestPrice(building),
    model.setGuestPrice(building, 140), model.guestPrice(building),
    model.resetGuestPrice(building), model.guestPrice(building)];
  snapshots.staff = [model.staffRoles, model.staffCandidates, model.staffRoleFor('maya'),
    model.staffApplicants('scientist'), model.staffDailyWage('maya'), model.staffDailyWage('maya', 5)];

  const storage = new Map();
  const store = {getItem: key => storage.get(key), setItem: (key, data) => storage.set(key, data)};
  assert(model.saveMap(store, 'Before move', park).ok);
  const movedPark = {...park, builds: move.builds};
  assert(model.saveMap(store, 'After move', movedPark).ok);
  snapshots.savedMaps = [model.savedMaps(store), [...storage]];
  snapshots.restore = [model.normalize(copy(movedPark)),
    model.normalize({...park, version: 1}), model.normalize({...park, mapId: 'unknown'})];
  snapshots.settings = [model.prefs(), model.prefs({}, true),
    model.prefs({graphicsVersion: 1, sunIntensity: 4, ambientFill: 0, thoughtDisplay: 'hidden'}),
    model.prefs({graphicsVersion: 9, quality: .75, motion: true}, true),
    model.graphicsPreset('classic', true), model.graphicsPreset('enhanced')];

  const other = model.createForMap({...mapDefinition, id: 'org-03-fixture'});
  const otherPark = other.defaults();
  snapshots.customMap = [otherPark, other.normalize(copy(otherPark)), model.normalize(otherPark),
    other.landPlan(otherPark, plot), other.tileKey(point(19, 39))];
  return JSON.stringify(snapshots);
}

const common = fixture(M, require(path.join(dir, 'maps/sunshine-meadows.js')));
// Fingerprint captured from the unmodified ParkModel on fb1db54.
const expected = 'd05b7d5397a375dfc050358419cb000de793f498c033fd89de256d13c99e3888';
assert.equal(createHash('sha256').update(common).digest('hex'), expected,
  'exact JSON parity with the model before ORG-03');
const context = vm.createContext({});
for (const [, script] of read('index.html').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)) {
  vm.runInContext(read(script), context, {filename: script});
  if (script === 'model.js') break;
}
const classic = vm.runInContext('({model:ParkModel, map:ParkSunshineMeadows})', context);
assert.equal(fixture(classic.model, classic.map), common, 'classic scripts and CommonJS must match');
console.log('ORG-03 model behavior matches the pre-extraction fixture in CommonJS and classic scripts.');
