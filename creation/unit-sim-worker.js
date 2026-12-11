'use strict';
importScripts('unit-sim-core.js?v=7','unit-sim-benchmark.js?v=7');
self.onmessage=e=>{try{const report=UnitSimBenchmark.run(e.data.config,e.data.options,()=>performance.now(),p=>self.postMessage({type:'progress',...p}));self.postMessage({type:'done',report})}catch(error){self.postMessage({type:'error',message:String(error.message||error)})}};
