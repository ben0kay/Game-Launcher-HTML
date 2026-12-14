'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.resolve(__dirname, '../games/gpt-theme-park');
const {build} = require(path.join(dir, 'ui/standalone-export.js'));
const base = 'https://example.test/games/gpt-theme-park/index.html';
const source = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const local = url => path.join(dir, new URL(url).pathname.split('/gpt-theme-park/')[1]);
const readText = async url => fs.readFileSync(local(url), 'utf8');
const readData = async url => 'data:image/png;base64,' + fs.readFileSync(local(url)).toString('base64');
(async () => {
  const out = await build(source, base, readText, readData);
  const scripts = [...source.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !/park-install|standalone-export/.test(s));
  let last = -1;
  for (const src of scripts) {
    const pos = out.indexOf('<!-- ' + src + ' -->');
    assert(pos > last, src);
    last = pos;
  }
  assert.equal([...out.matchAll(/<script>/g)].length, scripts.length);
  assert(!/<script\b[^>]*\bsrc=/.test(out));
  assert(!/<link\b[^>]*rel="(?:manifest|stylesheet)"/.test(out));
  assert(!out.includes('id="export-standalone"'));
  assert(!out.includes('href="../../arcade.html"'));
  assert(out.includes('data:image/png;base64,'));
  assert(out.includes('data-standalone="true"'));
  await assert.rejects(build('<script src="https://other.test/app.js"></script>', base, readText, readData), /external resource/);
  await assert.rejects(build('<script src="app.js"></script>', base, async () => {throw Error('missing');}, readData), /missing/);
  console.log('Standalone export: release order, embedding, offline controls and errors passed.');
})().catch(error => {console.error(error); process.exitCode = 1;});
