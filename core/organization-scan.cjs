'use strict';
// Read-only heuristic references. Never emit source snippets, arbitrary URL strings,
// query strings, storage values or secrets. Emit tracked targets and review counts.
const {manifest}=require('./organization-map.cjs');
const posix=require('node:path').posix;
const crypto=require('node:crypto');
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const ext=/\.(?:html?|css|m?js|cjs|json|py|ya?ml|md|webmanifest|svg|txt|glsl|map|wasm|png|jpe?g|webp|gif|ico|woff2?|mp3|wav|ogg|zip|glb|gltf|obj|csv|pdf|bin)$/i;
const rules=[
 ['html-attribute','document',/\b(?:href|src|action|poster|data-src)\s*=\s*["']([^"'\r\n]+)["']/gi],
 ['css-url','stylesheet',/\burl\(\s*["']?([^"')\s]+)["']?\s*\)/gi],
 ['css-import','stylesheet',/@import\s+["']([^"'\r\n]+)["']/gi],
 ['document-call','document',/\b(?:fetch|Worker|SharedWorker|serviceWorker\.register)\s*\(\s*["']([^"'\r\n]+)["']/g],
 ['document-assignment','document',/\b(?:src|href|action)\s*=\s*["']([^"'\r\n]+)["']/g],
 ['worker-import','script',/\bimportScripts\s*\(([^)\r\n]*)\)/g],
 ['module-import','script',/\b(?:require|import)\s*\(\s*["']([^"'\r\n]+)["']/g],
 ['module-from','script',/\b(?:from|import)\s+["']([^"'\r\n]+)["']/g],
 ['markdown-link','file',/\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g],
 ['quoted-path','ambiguous',/["']([^"'\r\n]{1,240})["']/g]
];
const dynamic=[
 ['computed-path',/\b(?:fetch|Worker|SharedWorker|importScripts|require|import|new URL|register)\s*\(\s*(?!["'])[^)\s]/g],
 ['path-base',/\b(?:document\.currentScript|document\.baseURI|location\.pathname|location\.href|__dirname|__file__|import\.meta\.url|registration\.scope)\b/g],
 ['storage',/\b(?:localStorage|sessionStorage|indexedDB|IDBFactory)\b/g],
 ['offline',/\b(?:serviceWorker|webmanifest|start_url|caches\.(?:open|delete|keys))\b/g],
 ['workflow',/\b(?:working-directory|paths|branches|run|uses):/g]
];
function clean(raw){if(typeof raw!=='string'||raw.length>240||/[\u0000-\u001f\\]/.test(raw))return null;const s=raw.trim();if(!s||s.startsWith('#')||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(s))return null;let p=s.split(/[?#]/)[0];try{p=decodeURIComponent(p)}catch{return null}if(!p||!/^[\w./ @()+-]+$/.test(p)||(!ext.test(p)&&!p.startsWith('./')&&!p.startsWith('../')&&!p.endsWith('/')))return null;return p}
function resolvePath(base,p,known){const q=posix.normalize(posix.join(base,p));if(q==='..'||q.startsWith('../')||q.startsWith('/'))return [];const candidates=[q,q.replace(/\/$/,'')+'/index.html',q+'.js',q+'.cjs',q+'/index.js'];return [...new Set(candidates.filter(x=>known.has(x)))]}
function scanSources(sources,entries,legacyScan){
 const known=new Set(entries.map(e=>e.path)),contexts=new Map(),reports=[],edges=[],counts={resolved:0,unresolved:0,ambiguous:0,externalOrIgnored:0};
 function attach(script,doc){if(!contexts.has(script))contexts.set(script,new Set());contexts.get(script).add(doc)}
 for(const [file,src] of sources)if(/\.html?$/i.test(file)){for(const m of src.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)){const p=clean(m[1]);if(p&&!p.startsWith('/'))for(const x of resolvePath(posix.dirname(file),p,known))attach(x,file)}}
 for(const [file,src] of sources){
  const findings=[],review={},seen=new Set(),group=legacyScan?legacyScan(file,src).matches:{};
  const isDoc=/\.html?$/i.test(file),isCss=/\.css$/i.test(file),isScript=/\.(?:m?js|cjs)$/i.test(file),isMd=/\.md$/i.test(file);
  const lines=src.split(/\r?\n/);
  for(let i=0;i<lines.length;i++){
   const line=lines[i],n=i+1;
   for(const [name,re] of dynamic){if(name==='workflow'&&!/\.ya?ml$/i.test(file))continue;re.lastIndex=0;if(re.test(line))(review[name]||(review[name]=[])).push(n)}
   for(const [name,context,re] of rules){
    if(name==='html-attribute'&&!isDoc||context==='stylesheet'&&!isCss||name==='markdown-link'&&!isMd||['document-call','document-assignment','worker-import','module-import','module-from'].includes(name)&&!isScript&&!isDoc)continue;
    re.lastIndex=0;
    for(const match of line.matchAll(re)){
     const raws=name==='worker-import'?[...match[1].matchAll(/["']([^"']+)["']/g)].map(x=>x[1]):[match[1]];
     for(const raw of raws){const p=clean(raw);if(!p){if(/^(?:https?:|\/\/)/i.test(raw))counts.externalOrIgnored++;continue}
      // Slash-root URLs are not assumed to point to a Pages project.
      const bases=context==='document'?[...(isDoc?[file]:contexts.get(file)||[])].map(x=>posix.dirname(x)):context==='ambiguous'?[posix.dirname(file),'']:[posix.dirname(file)];
      const targets=p.startsWith('/')?[]:[...new Set(bases.flatMap(b=>resolvePath(b,p,known)))];
      const key=n+':'+p+':'+targets.join(',');if(seen.has(key))continue;seen.add(key);
      const state=targets.length===1?'resolved':targets.length>1?'ambiguous':'unresolved';counts[state]++;
      const out={line:n,kind:name,context,status:state,targets};
      if(state!=='resolved')out.candidateHash=crypto.createHash('sha256').update(p).digest('hex').slice(0,16);
      findings.push(out);for(const target of targets)edges.push({source:file,target,line:n,kind:name});
     }
    }
   }
  }
  if(findings.length||Object.keys(review).length||Object.keys(group).length)reports.push({file,findings,review,legacy:group});
 }
 return {counts,edges,reports,documentContexts:[...contexts].map(([script,docs])=>({script,documents:[...docs]}))};
}
function run(base,legacyScan){
 const git=(args)=>execFileSync('git',args,{cwd:base,maxBuffer:128*1024*1024});
 const revision=git(['rev-parse','HEAD']).toString().trim();
 const entries=git(['ls-tree','-r','-l','-z','HEAD']).toString('utf8').split('\0').filter(Boolean).map(s=>{const m=s.match(/^(\d+) (\w+) ([0-9a-f]+)\s+(\d+|-)\t([\s\S]+)$/);if(!m)throw Error('Unexpected tree entry');return {mode:m[1],type:m[2],sha:m[3],size:m[4]==='-'?null:Number(m[4]),path:m[5]}});
 const sources=new Map(),excluded=[],mismatches=[];const MAX=12*1024*1024;
 for(const e of entries){if(e.type!=='blob'||!['100644','100755'].includes(e.mode)){excluded.push({path:e.path,reason:'non-regular'});continue}if(['docs/organization-inventory.json','docs/organization-targets.json'].includes(e.path)){excluded.push({path:e.path,reason:'generated-audit-manifest'});continue}if(e.size>MAX){excluded.push({path:e.path,reason:'size-limit'});continue}
  // Read exact committed bytes, not mutable working tree or untracked files.
  let bytes;try{bytes=git(['cat-file','blob',e.sha])}catch{excluded.push({path:e.path,reason:'read-error'});continue}
  const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!==e.sha){mismatches.push(e.path);continue}
  if(bytes.includes(0)){excluded.push({path:e.path,reason:'binary'});continue}
  const text=bytes.toString('utf8');if(!Buffer.from(text,'utf8').equals(bytes)){excluded.push({path:e.path,reason:'non-UTF8'});continue}
  sources.set(e.path,text);
 }
 const mapping=manifest(entries),references=scanSources(sources,entries,legacyScan);
 return {version:1,revision,tracked:entries.length,scanned:sources.size,excluded,mismatches,mapping,references,limitations:['Heuristic scan, not a JS/HTML/Python parser; computed references, srcset, generated data, external consumers and ambiguous contexts require manual review.','External URLs and raw storage values not emitted. Candidate hashes are diagnostic only.','Proposed target paths do not authorize moves.']};
}
module.exports={clean,resolvePath,scanSources,run};
