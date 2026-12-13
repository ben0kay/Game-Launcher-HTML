'use strict';
const MetroCamera=(function cameraFactory(config){
 const k=Math.SQRT1_2, tilt=.58, max=config.map.cells*config.map.cellMetres;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 class Camera{
  constructor(){this.x=max/2;this.z=max/2;this.zoom=.85;this.width=1;this.height=1;}
  project(x,z){return {x:this.width/2+(x-this.x-z+this.z)*k*this.zoom,y:this.height/2+(x-this.x+z-this.z)*k*tilt*this.zoom};}
  unproject(x,y){const u=(x-this.width/2)/(k*this.zoom),v=(y-this.height/2)/(k*tilt*this.zoom);return {x:this.x+(u+v)/2,z:this.z+(v-u)/2};}
  pan(dx,dy){const p=this.unproject(this.width/2+dx,this.height/2+dy);const x=clamp(p.x,0,max),z=clamp(p.z,0,max),changed=x!==this.x||z!==this.z;this.x=x;this.z=z;return changed;}
  zoomAt(f,x,y){const before=this.unproject(x,y),old=this.zoom;this.zoom=clamp(this.zoom*f,.22,6);if(this.zoom===old)return false;const after=this.unproject(x,y);this.x=clamp(this.x+before.x-after.x,0,max);this.z=clamp(this.z+before.z-after.z,0,max);return true;}
  bounds(){const p=[this.unproject(0,0),this.unproject(this.width,0),this.unproject(0,this.height),this.unproject(this.width,this.height)],s=config.map.cellMetres;return {minX:Math.max(0,Math.floor(Math.min(...p.map(a=>a.x))/s)-2),maxX:Math.min(config.map.cells,Math.ceil(Math.max(...p.map(a=>a.x))/s)+2),minZ:Math.max(0,Math.floor(Math.min(...p.map(a=>a.z))/s)-2),maxZ:Math.min(config.map.cells,Math.ceil(Math.max(...p.map(a=>a.z))/s)+2)};}
  transform(ctx,dpr){const a=k*this.zoom,b=a*tilt;ctx.setTransform(a*dpr,b*dpr,-a*dpr,b*dpr,(this.width/2-a*(this.x-this.z))*dpr,(this.height/2-b*(this.x+this.z))*dpr);}
 }
 return {Camera};
})(MetroConfig);
