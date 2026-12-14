'use strict';
(function(B){
// All handling values belong to the weapon, not the actor. Pitch kick is in radians.
const types=Object.freeze({
 pistol:Object.freeze({id:'pistol',sound:'pistol',magazineSize:12,spareMagazines:4,damage:34,shotInterval:.2,reloadTime:.85,flashTime:.055,recoilPitch:.35*Math.PI/180,visualKick:.095,recoilDecay:7,reloadDrop:.19}),
 'guard-rifle':Object.freeze({id:'guard-rifle',sound:'rifle',magazineSize:6,spareMagazines:3,damage:8,shotInterval:1.15,reloadTime:2.1,flashTime:.075,recoilPitch:.55*Math.PI/180,visualKick:.045,recoilDecay:8,reloadDrop:.65})
});
B.weaponContent={types,playerWeapon:'pistol'};
})(Blacksite);
