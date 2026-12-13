'use strict';
(function(F){
// Stable item IDs and timed action profiles; future weapons can supply other actions.
const attacks=Object.freeze({
 slash:Object.freeze({duration:.54,poses:[[0,0,0,0,0],[.16,-.12,.08,-.38,-.78],[.23,-.62,.10,.15,1.58],[.38,-.38,-.12,.18,1.10],[.54,0,0,0,0]]}),
 overhead:Object.freeze({duration:.79,poses:[[0,0,0,0,0],[.30,-.12,.35,-1.22,.08],[.40,-.18,-.10,1.18,-.22],[.55,-.08,-.20,.65,-.12],[.79,0,0,0,0]]})
});
F.items=Object.freeze({records:Object.freeze({'iron-sword':Object.freeze({id:'iron-sword',name:'Iron sword',icon:'sword',model:'iron-sword',actions:Object.freeze({primary:'slash',secondary:'overhead'})})}),attacks,slots:8});
})(globalThis.Frost);
