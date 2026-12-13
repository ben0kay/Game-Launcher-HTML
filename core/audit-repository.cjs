'use strict';
// MIG-01: read-only inventory of tracked files. No browser records, secret values,
// or source snippets are emitted. Paths, line numbers, categories and counts only.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const rules=Object.freeze([
 ['repository-name',/game(?:-|%2d|%252d|\\u002d|\\x2d|&#45;|&#x2d;)launcher(?:-|%2d|%252d|\\u002d|\\x2d|&#45;|&#x2d;)html/gi],
 ['pages-host',/ben0kay(?:\.|%2e|\\u002e)github(?:\.|%2e|\\u002e)io/gi],
 ['raw-github',/raw\.githubusercontent\.com|raw%2egithubusercontent%2ecom/gi],
 ['github-repository',/github\.com(?:\/|%2f|\\\/)+ben0kay|api\.github\.com/gi],
 ['location-path',/\b(?:location\s*\.\s*(?:pathname|href|origin)|document\s*\.\s*(?:URL|baseURI)|registration\s*\.\s*scope)\b/g],
 ['root-absolute-path',/(?:href|src|action|start_url|scope)\s*[:=]\s*["']\/(?!\/)|(?:fetch|importScripts|register)\s*\(\s*["']\/(?!\/)/g],
 ['storage',/\b(?:localStorage|sessionStorage|indexedDB|IDBFactory)\b/g],
 ['offline',/\b(?:serviceWorker|caches\.(?:open|keys|delete)|start_url|webmanifest)\b/g],
 ['workflow-context',/github\.repository|GITHUB_REPOSITORY|refs\/heads\/(?:news-data|entertainment-data)|TMDB_READ_TOKEN/g]
]);
function classify(file){
 if(file.startsWith('tests/'))return 'test-fixture';
 if(file.startsWith('.github/'))return 'automation';
 if(/\.md$/i.test(file))return 'documentation';
 if(/(?:\.webmanifest|(?:^|\/)[^/]*-sw\.js)$/i.test(file))return 'offline';
 if(file.startsWith('games/'))return 'game-review';
 if(/^arcade\/catalog\.js$|^core\/applications\.js$/.test(file))return 'generated-output';
 return 'application-review';
}
function scanText(file,source){
 const result={path:file,group:classify(file),matches:{}};
 // Normalize escaped slashes, common encoded hyphens, and percent-encoded ASCII
 // for a second pass over the same line; do not decode or print actual contents.
 const lines=source.split(/\r?\n/);
 for(let i=0;i<lines.length;i++){
  const raw=lines[i],line=raw.replace(/\\\//g,'/').replace(/%([0-9a-f]{2})/gi,(m,h)=>{const c=String.fromCharCode(parseInt(h,16));return /[A-Za-z0-9_.\/-]/.test(c)?c:m});
  for(const [name,re] of rules){re.lastIndex=0;const count=[...line.matchAll(re)].length;if(count){const hit=result.matches[name]||(result.matches[name]={count:0,lines:[]});hit.count+=count;hit.lines.push(i+1)}}
 }
 return result;
}
function inventory(base=root){
 const paths=execFileSync('git',['ls-files','-z'],{cwd:base,maxBuffer:64*1024*1024}).toString('utf8').split('\0').filter(Boolean);
 const report={revision:execFileSync('git',['rev-parse','HEAD'],{cwd:base}).toString().trim(),tracked:paths.length,scanned:0,binary:[],skipped:[],files:[]};
 for(const file of paths){const full=path.join(base,file);try{if(!fs.lstatSync(full).isFile()){report.skipped.push({path:file,reason:'not-regular-file'});continue}
 const b=fs.readFileSync(full);if(b.includes(0)){report.binary.push(file);continue}
 const str=b.toString('utf8');if(str.includes('\uFFFD')){report.skipped.push({path:file,reason:'non-UTF8'});continue}
 report.scanned++;const entry=scanText(file,str);if(Object.keys(entry.matches).length)report.files.push(entry);
 }catch(e){report.skipped.push({path:file,reason:e.code||'read-error'})}}
 return report;
}
if(require.main===module){if(process.argv.includes('--organization')){const report=require('./organization-scan.cjs').run(root,scanText);process.stdout.write(JSON.stringify(report,null,2)+'\n');if(report.mismatches.length||report.excluded.some(e=>e.reason==='read-error'))process.exitCode=1}else{const report=inventory();process.stdout.write(JSON.stringify(report,null,2)+'\n');if(report.skipped.length)process.exitCode=1}}
module.exports={scanText,classify,inventory};
