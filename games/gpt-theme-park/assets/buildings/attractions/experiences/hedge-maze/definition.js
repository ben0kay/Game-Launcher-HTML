'use strict';
const ParkHedgeMazeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.managedAttraction({id:'hedge_maze',name:'Hedge Maze',description:'Wander through leafy hedges, winding paths and secluded corners in this open-air garden maze.',catalogueGroup:'experiences',catalogueOrder:0,w:9,h:9,cost:2400,height:2.35,tags:['experience','family','nature'],construction:{profile:'assembly',shell:6,finish:6,lift:2.2},settings:['visitCapacity','visitSeconds'],service:{recreation:'experience',attractiveness:.72,capacity:24,maxCapacity:32,seconds:24,durationRange:[18,32],doorInset:1,price:4,moodBonus:12,visitRelief:18,walkthrough:{layout:["#########","#...#...#","#.#.#.#.#","#.#...#.#","#.###.#.#","#.....#.#","###.#.#.#","#.......#","####.####"],pace:.65}}});
})();
if(typeof module!=='undefined')module.exports=ParkHedgeMazeDefinition;
