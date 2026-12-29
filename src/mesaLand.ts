import * as T from 'three';
import {roundGround} from './terrain';
import {node,beam,orb,box,disc,cone,place,ring,batch,tau,brass,type Node} from './scenery';
import {star,lantern,oak,dark,teal,cream,red,barn,interior} from './barn';
import {contact} from './atelier';
import {packets,ready} from './ranch';
import type {Save} from './data';
const {sin,cos,hypot}=Math;
const smooth=T.MathUtils.smoothstep;
export function sand(x:number,z:number){
 return .016+smooth(Math.abs(x),5.65,10.6)*smooth(17.37-hypot(x,z),0,3)*(.224+.129*sin(.64*x+z*.51)+.086*cos(z*1.12))
}
export function ranchFloor(x:number,z:number){
 return sand(x,z)+(Math.abs(x)<5.95&&z<4.21&&z>1.49?.15:0)
}
const buttes=[[-14,-6.9],[-15,-4.5],[14,-7.3],[15,-4.63],[-10.4,-10.31],[9.6,-11.65]];
const groves=[[-5,12.76],[-8.37,10.08],[6.78,12.48],[10.61,8.52],[-9.64,5.55],[8.65,3.54],[-14.43,1.48],[-8.76,-1.94],[14.78,-3.62],[-13.55,-6.5],[7.74,-8.92],[-6.72,-10.65],[1,-10.2],[11.3,-9.6],[-3,14.61],[3.52,14.45]];
export const desertBlocks=[...groves.map(([x,z])=>({x,z,r:.555})),
 ...buttes.map(([x,z])=>({x,z,r:1.55})),
 ...Array.from({length:13},(_,j)=>({x:15.48*sin((j-6)*.131),z:-15.48*cos((j-6)*.131),r:1.84})),
 ...[[-6.73,.781],[-7.43,1.49],[6.44,2.2],[10.32,-5.58],[-2.25,10.06],[2.25,10.06]].map(([x,z])=>({x,z,r:.44}))];
function blossom(g:Node,x:number,y:number,z:number,j:number,r:number){
 const color=['#ff6287','#fff6cf','#ffc033','#ff8854'][j%4];
 for(let n=0;n<6;n++){
  const h=node(g,x,y,z);h.rotation.y=tau*n/6;
  orb(h,color,0,r*.17,r*.57,r*.372,r*.324,r*.63).rotation.x=-.44
 }
 orb(g,'#ffe05c',x,y+r*.36,z,r*.406)
}
function cactus(parent:Node,x:number,z:number,i:number,size:number){
 const g=node(parent,x,sand(x,z),z);g.scale.setScalar(size);
 const green=['#81ac49','#52995a','#99b64b','#60a66a'][i%4];
 function pad(u:number,y:number,r:number,h:number,angle=0){
  const n=node(g,u,y);n.rotation.z=angle;orb(n,green,0,0,0,r,h,r*.567);
  for(let k=0;k<8;k++){
   const a=k*2.39,b=.71*Math.sqrt(k/8);
   for(const s of [-1,1])orb(n,cream,sin(a)*b*r,b*h*cos(a),s*r*.566*Math.sqrt(1-b*b),.026)
  }
 }
 if(i%4===1){
  pad(0,.582,.514,.73);pad(.46,1.34,.344,.586,-.44);pad(-.465,1.145,.331,.535,.566);pad(.816,1.946,.259,.435,-.506);
  blossom(g,.997,2.369,0,0,.225);blossom(g,-.689,1.625,0,2,.19)
 }else if(i%4===2){
  for(let n=0;n<10;n++)orb(g,green,.39*sin(n*tau/10),.557,.39*cos(n*tau/10),.222,.634,.222);
  blossom(g,0,1.165,0,i,.35)
 }else{
  const h=2.49+.58*cos(i*8);
  const stem=(u:number,a:number,b:number,r:number)=>{
   disc(g,green,u,(a+b)*.5,0,r,b-a);orb(g,green,u,b,0,r);
   for(let n=0;n<8;n++)disc(g,green,u+r*.91*sin(n*tau/8),(a+b)*.5,r*.91*cos(n*tau/8),r*.138,b-a)
  };
  stem(0,0,h,.336);
  for(const s of [-1,1]){
    const y=h*(.37+.101*s),u=s*(.748+.053*s),top=y+.63+.23*s;
    beam(g,green,[0,y,0],[u,y+.139,0],.208);orb(g,green,u,y+.139,0,.211);
    stem(u,y+.142,top,.212);
    if(s>0||i%4===3)blossom(g,u,top+.176,0,i+2,.232)
  }
  blossom(g,0,h+.297,0,i,.288)
 }
}
function barrel(parent:Node,x:number,z:number){
 const g=node(parent,x,sand(x,z),z);
 disc(g,oak,0,.624,0,.489,1.248);
 for(let j=0;j<12;j++){
  const a=j*tau/12;
  box(g,j%2?'#b87243':'#c77d45',.45*sin(a),.624,.45*cos(a),.245,1.223,.116).rotation.y=a
 }
 for(const y of [.178,.953,1.222])disc(g,dark,0,y,0,.539,.091)
}
function fence(g:Node,x:number,z:number,a:number){
 const h=node(g,x,sand(x,z),z);h.rotation.y=a;
 for(const u of [-2,0,2]){
  box(h,oak,u,.637,0,.199,1.624,.213);
  box(h,cream,u,1.442,0,.225,.124,.234)
 }
 for(const y of [.44,1.021])box(h,'#be7941',0,y,0,4.114,.219,.12)
}
function props(g:Node){
 for(const [x,z,a] of [[-12.56,4.54,1.57],[7.95,9.5,-.285],[-8,10.89,.59],[10.64,-3.53,1.42]])fence(g,x,z,a);
 const wheel=node(g,8.211,sand(8,10)+.91,10.023);wheel.rotation.y=-.19;wheel.rotation.x=-.124;
 for(const r of [.913,.843,.154])ring(wheel,dark,0,0,0,r);
 for(let i=0;i<10;i++)beam(wheel,oak,[0,0,0],[.88*sin(i*tau/10),.88*cos(i*tau/10),0],.049);
 orb(wheel,brass,0,0,0,.168);
 for(const [x,z] of [[10,-6.7],[10.32,-5.58],[-6.73,.781],[-7.43,1.49],[6.44,2.2]])barrel(g,x,z);
 for(const [x,y,z] of [[-10,.5,-4.58],[-9.9,.5,-5.65],[-9.91,1.42,-5.03]]){
  const h=node(g,x,y+sand(x,z),z);
  box(h,'#e6a530',0,0,0,1.76,.953,1.022);
  for(const k of [-1,1])box(h,oak,k*.442,0,0,.053,.967,1.036)
 }
 const t=node(g,12.57,.14,1.3);
 for(const k of [-1,1])for(const s of [-1,1]){
  beam(t,oak,[k,0,s],[k*.784,3.92,s*.784],.116);
  beam(t,dark,[k,.56,s],[-k*.81,3.43,s*.81],.064)
 }
 disc(t,dark,0,3.84,0,1.682,.193);disc(t,'#bd6743',0,4.91,0,1.396,2.01);
 for(const y of [4.08,4.988,5.771])disc(t,teal,0,y,0,1.433,.118);
 cone(t,'#773d2d',0,6.263,0,1.656,.797)
}
function terrain(g:Node){

 const ground=roundGround(17.521,100);
 const p=ground.attributes.position;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),z=p.getZ(j);p.setY(j,sand(x,z))
 }
 ground.computeVertexNormals();place(g,ground,'#f8c46b',0,0,0,1,1,1);
 for(let j=0;j<13;j++){
  const a=(j-6)*.131,r=15.48,x=sin(a)*r,z=-cos(a)*r,h=2.1+3.28*(.5+.5*cos(j*2.48));
  for(let k=0;k<3;k++){
   const h1=h*(.39+k*.281);
   const v=box(g,['#dd8450','#d96e45','#ee9758'][k],x,h1*.5,z,3.76-k*.72,h1,3.483-k*.704);
   v.rotation.y=-a+.31*k
  }
 }
 buttes.forEach(([x,z],i)=>{
  const h=4.5+cos(i*13.9)*1.21;
  for(let n=0;n<3;n++){
   const k=[1,.872,.654][n],v=[.349,.712,1][n]*h;
   const stone=box(g,['#cb6740','#db7c48','#e5925a'][n],x,v/2,z,k*3.86,v,k*3.48);
   stone.rotation.y=i*.55;stone.rotation.z=.064*sin(i)
  }
 });
 for(const s of [-1,1]){
  const u=2.25*s,z=10.06;
  box(g,oak,u,.77,z,.166,1.583,.166);
  for(const y of [.302,1.398])box(g,teal,u,y,z,.218,.153,.218);
  lantern(g,u,1.8,z)
 }
 for(const points of [[[0,17.18],[.46,12],[0,7],[0,3]],[[-13,0],[-8,3],[-5,4.57],[0,4.21],[6,4.79],[11,4],[14,2]]]){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
  const vertices:T.Vector3[]=[],index:number[]=[];
  for(let j=0;j<=68;j++){
   const v=curve.getPointAt(j/68),d=curve.getTangentAt(j/68);
   for(let q=-4;q<=4;q++){
    const r=(1.16+.065*sin(j*.69)+.019*cos(j*3.8))*q/4;
    const x=v.x+r*d.z,z=v.z-r*d.x;
    vertices.push(new T.Vector3(x,sand(x,z)+(points.length===4?.011:.022),z));
    const a=vertices.length-1;
    if(j&&q> -4)index.push(a-10,a,a-9,a-10,a-1,a)
   }
  }
  const route=new T.BufferGeometry().setFromPoints(vertices);route.setIndex(index);route.computeVertexNormals();
  place(g,route,'#e6a552',0,0,0,1,1,1)
  
 }
}
export function amberMesa(parent:Node){
 const land=node(parent),room=node(parent),g=node(land),sprigs=node(land);
 terrain(g);props(g);barn(land);
 const fire=interior(room);
 groves.forEach(([x,z],i)=>{
  cactus(g,x,z,i,i>13?.71:1.04+.164*sin(i*7.7));contact(land,x,sand(x,z),z,1.423);
  for(let j=0;j<8;j++){
    const u=x+sin(j*2.4)*1.227,v=z+cos(j*2.4)*.947,y=sand(u,v);
    if(j%3===0)orb(g,j%2?'#cb7246':'#e89754',u,y+.13,v,.44,.28+.117*cos(i*j),.34);
    else if(j%3===1){
      for(let k=-2;k<=2;k++)orb(g,j===1?'#6e995c':'#db9638',u+k*.087,y+.183,v,.062,.293,.074).rotation.z=-k*.357
    }else{
      beam(sprigs,'#74974c',[u,y,v],[u,y+.321,v],.035);
      blossom(sprigs,u,y+.321,v,i+j,.162)
    }
  }
 });
 for(let n=0;n<133;n++){
  const a=n*2.4,r=7.04+9.87*Math.abs(sin(n*1.881)),x=sin(a)*r,z=cos(a)*r;
  if(Math.abs(x)<2.57||Math.abs(x)<6&&z<0)continue;
  orb(g,n%2?'#dfa150':'#ffd78a',x,sand(x,z)+.006,z,.034+.061*cos(a)**2,.043,.076)
 }
 batch(g);batch(sprigs);g.children.forEach(o=>o.castShadow=true);
 const packs=packets.map(([x,z])=>{
  const h=node(land,x,0,z);
  box(h,cream,0,0,0,.61,.812,.142);box(h,red,0,0,.072,.571,.772,.023);
  for(const k of [-1,1]){
    box(h,teal,0,0,k*.093,.384,.384,.019).rotation.z=.785;
    star(h,0,0,k*.126,.167,'+#ffcb46')
  }
  ring(h,'+#ffcf43',0,0,0,.623);batch(h);return h
 });
 return (s:Save,t:number,vista:boolean)=>{
  const inside=s.inBarn&&!vista;
  room.visible=inside;land.visible=!inside;
  if(inside)fire(t,ready(s));
  sprigs.position.x=.046*sin(t*1.84)+.018*sin(t*3.1);
  packs.forEach((g,i)=>{
    g.visible=s.metCody&&!s.packets.includes(i);
    if(g.visible){
     g.position.y=ranchFloor(g.position.x,g.position.z)+.908+.12*sin(2*t+i);
     g.rotation.y=Math.atan2(s.x-g.position.x,s.z-g.position.z);
     g.rotation.z=.139*cos(t*1.7+i)
    }
  })
 }
}
