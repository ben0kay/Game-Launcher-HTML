'use strict';
const assert=require('node:assert/strict'),{scanText,classify}=require('../core/audit-repository.cjs');
const sample=scanText('news/station.js',[
 'https://raw.githubusercontent.com/ben0kay/Game-Launcher-HTML/news-data/latest.json',
 'https://ben0kay.github.io/Game%2DLauncher%2DHTML/',
 'localStorage.getItem("stable-key"); location.pathname;',
 'href="/Game-Launcher-HTML/abc.html"',
 'https://github.com/other/project'
].join('\n'));
assert.equal(sample.matches['repository-name'].count,3);assert.deepEqual(sample.matches['repository-name'].lines,[1,2,4]);assert.equal(sample.matches['raw-github'].count,1);assert.equal(sample.matches['pages-host'].count,1);assert.equal(sample.matches.storage.count,1);assert.equal(sample.matches['root-absolute-path'].count,1);assert.equal(sample.matches['location-path'].count,1);assert(!JSON.stringify(sample).includes('stable-key'));
assert.equal(classify('games/gpt-theme-park/park-sw.js'),'offline');assert.equal(classify('tests/test-app-registry.cjs'),'test-fixture');assert.equal(classify('arcade/catalog.js'),'generated-output');
console.log('Migration inventory scanner fixture checks passed');
