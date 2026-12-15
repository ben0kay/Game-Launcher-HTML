'use strict';

// Layout 1 predates the on-disk layout marker. Each target keeps its own
// footprint, ports, capabilities and visuals in the asset catalogue.
// The current asset ID is also the relocation replacement for every declared
// historical ID. Persistence compiles the reverse map once; loading still uses
// the original layout and never replaces a placed legacy building in situ.
const ParkAssetLayouts=Object.freeze({
 security_office:Object.freeze({current:2,legacy:Object.freeze({1:'security_office_legacy'})}),
 recruitment:Object.freeze({current:2,legacy:Object.freeze({1:'recruitment_legacy'})}),
 staff_lounge:Object.freeze({current:2,legacy:Object.freeze({1:'staff_lounge_legacy'})}),
 ferris_wheel:Object.freeze({current:2,legacy:Object.freeze({1:'ferris_wheel_legacy'})}),
 kraken:Object.freeze({current:2,legacy:Object.freeze({1:'kraken_legacy'})}),
 open_air_stage:Object.freeze({current:2,legacy:Object.freeze({1:'open_air_stage_legacy'})})
});
if(typeof module!=='undefined')module.exports=ParkAssetLayouts;
