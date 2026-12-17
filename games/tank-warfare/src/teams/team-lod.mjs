// Pure visual policy; hysteresis avoids alternating templates at the boundary.
export const TEAM_LOD=Object.freeze({enter:95,exit:120,shadowRadius:70,boundsRadius:6});
export function selectTeamLOD(distance,previous='far'){return distance<=(previous==='near'?TEAM_LOD.exit:TEAM_LOD.enter)?'near':'far';}
