'use strict';
const MetroRoadTool=(function toolFactory(shape){
 class RoadTool{
  constructor(network){this.network=network;this.typeId=null;this.mode="straight";this.anchor=null;this.control=null;this.hover=null;this.target=null;this.selected=null;this.preview=null;this.previewRevision=-1;}
  get active(){return !!this.typeId||["demolish","split","edit","inspect","junction"].includes(this.mode);}
  select(id){this.typeId=id;this.mode="straight";this.reset();}
  setMode(mode){if(!["straight","bend","curve","demolish","split","edit","inspect","junction"].includes(mode))return;this.mode=mode;this.reset();}
  reset(){this.anchor=null;this.control=null;this.hover=null;this.target=null;this.selected=null;this.preview=null;this.previewRevision=-1;}
  setHover(p){
   if(!this.active)return false;
   if((shape.equal(p,this.hover)||!p&&!this.hover)&&this.previewRevision===this.network.revision)return false;
   this.hover=p;this.refresh();return true;
  }
  parts(p){
   if(!this.anchor||!p)return [];
   if(!this.control)return [{a:this.anchor,b:p}];
   return this.mode==="bend"?[{a:this.anchor,b:this.control},{a:this.control,b:p}]:[{a:this.anchor,control:this.control,b:p}];
  }
  refresh(){
   this.preview=null;this.target=null;
   if(this.hover&&this.active){
    if(this.mode==="junction")this.target=this.network.junctions.get(this.selected)||this.network.nearestJunction(this.hover);
    else if(this.mode==="inspect"&&this.selected)this.target=this.network.edges.get(this.selected)||null;
    else if(this.mode==="edit"&&this.selected){const e=this.network.edges.get(this.selected);if(e){this.preview=this.network.planShapes([{a:e.a,b:e.b,control:this.hover}],e.typeId,new Set([e.id]));}}
    else if(["demolish","split","edit","inspect","junction"].includes(this.mode))this.target=this.network.nearest(this.hover);
    else if(this.anchor){
     if(this.mode==="straight")this.preview=this.network.preview(this.anchor,this.hover,this.typeId);
     else if(this.control)this.preview=this.network.planShapes(this.parts(this.hover),this.typeId);
     else this.preview={ok:!shape.equal(this.anchor,this.hover),parts:this.parts(this.hover),end:this.hover};
    }
   }
   this.previewRevision=this.network.revision;
  }
  cancelAnchor(){
   if(this.control){this.control=null;this.refresh();return true;}
   if(this.anchor||this.selected){this.anchor=null;this.selected=null;this.refresh();return true;}
   return false;
  }
  place(p){
   if(!p||!this.active)return null;this.hover=p;
   let result;
   if(this.mode==="junction"){const j=this.network.nearestJunction(p);this.selected=j?.id??null;result=j?{started:true}:{ok:false,reason:"Select an intersection"};}
   else if(this.mode==="inspect"){const edge=this.network.nearest(p);this.selected=edge?.id??null;result=edge?{started:true}:{ok:false,reason:"Select a road"};}
   else if(this.mode==="demolish"||this.mode==="split"){const edge=this.network.nearest(p);result=edge?this.network[this.mode](edge.id):{ok:false,reason:"Select a road"};}
   else if(this.mode==="edit"){
    if(this.selected){result=this.network.moveControl(this.selected,p);if(result.ok)this.selected=null;}
    else {const edge=this.network.nearest(p);if(!edge?.control||edge.protectedRoad)result={ok:false,reason:"Select a curved road"};else {this.selected=edge.id;result={started:true};}}
   }else if(!this.anchor){this.anchor=p;result={started:true};}
   else if(this.mode!=="straight"&&!this.control){if(shape.equal(this.anchor,p))return {ok:false,reason:"Choose another control point"};this.control=p;result={started:true};}
   else {
    result=this.mode==="straight"?this.network.build(this.anchor,p,this.typeId):this.network.buildShapes(this.parts(p),this.typeId);
    if(result.ok){this.anchor=result.end;this.hover=result.end;this.control=null;}
   }
   this.refresh();return result;
  }
 }
 return {RoadTool};
})(MetroRoadShape);
