'use strict';
const ParkTennisCourtModel=(()=>{
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('../../../../models/library/railings.js');
 function create(geo){
  const {palette,tri,quad,box,cylinder,sphere,rod,surface}=geo;
 // Static fenced court; the single rally ball is a reusable motion mesh.
 function tennisCourt(x,z){
  const green=surface(palette.grass,'meadow'),blue=surface('#598ca3','concrete');
  const line='#e9eee3',metal=surface('#6e8790','paintedMetal'),wire='#9baeb2';
  box(x,.015,z,14,.055,22,green);box(x,.071,z,9.6,.025,17.4,blue);
  const stripe=(X,Z,W,D)=>box(x+X,.097,z+Z,W,.012,D,line);
  for(const X of [-4.25,4.25])stripe(X,0,.065,16);
  for(const Z of [-8,8,-4,4])stripe(0,Z,8.56,.065);
  stripe(0,0,.065,8);stripe(0,0,8.56,.065);
  for(const X of [-4.8,4.8])box(x+X,.07,z,.13,1.14,.13,metal);
  box(x,.96,z,9.6,.07,.075,line);
  for(let i=0;i<=24;i++)box(x-4.8+i*.4,.23,z,.022,.74,.025,'#435b63');
  for(let i=0;i<4;i++)box(x,.26+i*.19,z,9.6,.022,.025,'#435b63');
  const fence=(ax,az,bx,bz)=>railings.crossBracedFence(geo,x,z,ax,az,bx,bz,{metal,wire});
  fence(-6.86,-10.86,6.86,-10.86);fence(-6.86,-10.86,-6.86,10.86);
  fence(6.86,-10.86,6.86,10.86);fence(-6.86,10.86,-1.12,10.86);fence(1.12,10.86,6.86,10.86);
  box(x,.071,z+10.35,2.15,.026,1.25,surface('#bfc5b6','concrete'));
 }
 let rallyBall,ballUpload;
 const tennisMotion={source:'service',cosmetic:true,prepare:make=>{ballUpload=make;},
  draw(mesh,_b,record,tint,_instance,animate=true,visible){
   const pair=record?.pair;if(pair?.phase!=='playing'||!ballUpload)return;
   const {x,y,z}=pair.ball;if(visible&&!visible(x,y,z,.5))return;
   rallyBall??=ballUpload(()=>sphere(0,0,0,.13,.13,.13,'#d5ed65',8,4));
   mesh(rallyBall,0,-1,0,undefined,tint,{x,y,z,side:[1,0,0],up:[0,1,0],forward:[0,0,1]});
  }};
  return {ground:'authored',build:({x,z})=>tennisCourt(x,z),motion:tennisMotion};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTennisCourtModel;
