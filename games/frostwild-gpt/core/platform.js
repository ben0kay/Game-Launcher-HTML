'use strict';
(function(F){
function supported(nav=navigator,media=matchMedia){
 if(nav.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent||''))return false;
 return media('(any-pointer: fine)').matches&&media('(any-hover: hover)').matches;
}
F.platform={supported};
})(globalThis.Frost);
