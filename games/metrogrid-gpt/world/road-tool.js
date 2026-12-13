'use strict';
const MetroRoadTool=(function toolFactory(){
 class RoadTool{
  constructor(network){this.network=network;this.typeId=null;this.anchor=null;this.hover=null;this.preview=null;this.previewRevision=-1;}
  select(id){this.typeId=id;this.anchor=null;this.hover=null;this.preview=null;this.previewRevision=-1;}
  setHover(p){
   if(!this.typeId)return false;
   if(p?.x===this.hover?.x&&p?.z===this.hover?.z&&this.previewRevision===this.network.revision)return false;
   this.hover=p;this.refresh();return true;
  }
  refresh(){this.preview=this.typeId&&this.anchor&&this.hover?this.network.preview(this.anchor,this.hover,this.typeId):null;this.previewRevision=this.network.revision;}
  cancelAnchor(){if(!this.anchor)return false;this.anchor=null;this.refresh();return true;}
  place(p){
   if(!p||!this.typeId)return null;
   if(!this.anchor){this.anchor=p;this.hover=p;this.refresh();return {started:true};}
   const result=this.network.build(this.anchor,p,this.typeId);
   if(result.ok){this.anchor=result.end;this.hover=result.end;}
   this.refresh();return result;
  }
 }
 return {RoadTool};
})();
