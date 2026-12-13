'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.resolve(__dirname, '../games/gpt-theme-park');
const read = name => fs.readFileSync(path.join(dir, name), 'utf-8');
const origin = 'https://example.test';
const scope = origin + '/Game-Launcher-HTML/games/gpt-theme-park/';
const manifest = JSON.parse(read('park.webmanifest'));
const shell = new URL(manifest.start_url, scope).href;

assert.equal(manifest.display, 'standalone');
assert.equal(new URL(manifest.scope, scope).href, scope);
assert.equal(shell, scope + 'index.html');
for (const icon of manifest.icons) {
  const bytes = fs.readFileSync(path.join(dir, icon.src));
  assert.equal(icon.sizes, bytes.readUInt32BE(16) + 'x' + bytes.readUInt32BE(20));
}

const handlers = new Map();
const deleted = [];
const stored = new Set();
let claimed = false;
const cache = {
  async addAll(requests) {
    for (const {url, cache} of requests) {
      assert.equal(cache, 'reload');
      assert(url.startsWith(scope));
      assert(fs.existsSync(path.join(dir, new URL(url).pathname.slice(new URL(scope).pathname.length))), url);
      stored.add(url);
    }
  },
  async match(key) {
    return stored.has(key) ? key : undefined;
  }
};
vm.runInNewContext(read('park-sw.js'), {
  URL, Request,
  self: {
    registration: {scope},
    clients: {async claim() { claimed = true; }},
    addEventListener: (name, handler) => handlers.set(name, handler)
  },
  caches: {
    async open() { return cache; },
    async keys() { return ['gpt-theme-park-offline-old', 'ben-kitchen-old', 'nexus-pwa:theme-park:'+encodeURIComponent(scope)+':old', 'nexus-pwa:theme-park:'+encodeURIComponent(scope.replace('/Game-Launcher-HTML/','/Nexus/'))+':old']; },
    async delete(name) { deleted.push(name); }
  },
  fetch() { throw Error('Network is offline'); }
});

async function run() {
  let task;
  const lifecycle = name => {
    handlers.get(name)({waitUntil(result) { task = result; }});
    return task;
  };
  await lifecycle('install');
  for (const [, asset] of read('index.html').matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (asset.startsWith('../../')) continue;
    assert(stored.has(new URL(asset, scope).href), 'Missing offline asset ' + asset);
  }
  await lifecycle('activate');
  assert.deepEqual(deleted, ['nexus-pwa:theme-park:'+encodeURIComponent(scope)+':old']);
  assert(claimed);
  const request = (url, mode) => {
    let response;
    handlers.get('fetch')({request: {url, method: 'GET', mode}, respondWith(value) {response = value;}});
    return response;
  };
  assert.equal(await request(shell + '?launch=offline', 'navigate'), shell);
  assert.equal(await request(scope, 'navigate'), shell);
  const appUrl=scope+read('index.html').match(/src="(app\.js\?v=\d+)"/)[1];
  assert.equal(await request(appUrl, 'cors'), appUrl);
  assert.equal(request(origin + '/Game-Launcher-HTML/recipes.html', 'navigate'), undefined);
  console.log('Theme Park install manifest, icons, offline asset coverage and cache isolation passed.');
}
run().catch(error => {console.error(error); process.exitCode = 1;});
