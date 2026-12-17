import {field} from './habitat.mjs';
// Continuous world-space variation; shared tile boundaries always agree.
// Warping is in metres, not tile-local UV coordinates.
export function meadowPattern(x,z){
 const a=field(x*.024,z*.024,131),b=field(x*.066,z*.066,713),c=field(x*.009,z*.009,317);
 const u=x+7*(field(x*.031,z*.031,417)-.5)+2*(field(x*.093,z*.093,617)-.5);
 const v=z+7*(field(x*.031,z*.031,519)-.5)+2*(field(x*.093,z*.093,719)-.5);
 const dry=Math.max(0,Math.min(1,a*.55+b*.23+c*.22));
 return {u,v,dry,shade:.78+.30*c+.13*b};
}
