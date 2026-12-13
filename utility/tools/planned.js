'use strict';
// Shared, lazy-loaded preview for tools whose engines are not implemented yet.
NexusUtilityModules.register('planned',function(container,tool){
 const ui=NexusUI;
 const panel=ui.element('div',undefined,'utility-preview');
 panel.append(ui.element('p','This tool is planned and does not perform calculations or process files yet.'));
 const link=ui.element('a','View development phase →');link.href='utility-toolbox-roadmap.html#utility-'+tool.phase;panel.append(link);container.append(panel);
});
