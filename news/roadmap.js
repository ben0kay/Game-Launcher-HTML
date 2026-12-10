'use strict';
// Open a phase when following its permalink, including direct visits.
function openPhase(){const id=location.hash.slice(1);if(!/^phase-\d+$/.test(id))return;const phase=document.getElementById(id);if(phase instanceof HTMLDetailsElement){phase.open=true;phase.scrollIntoView({block:'start'})}}
window.addEventListener('hashchange',openPhase);openPhase();
