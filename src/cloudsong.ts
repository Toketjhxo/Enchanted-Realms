import {companion} from './companions';
import {contact} from './atelier';
﻿import * as T from 'three';
import {rainbow} from './data';
import {node,place,orb,box,disc,beam,ring,cone,crystal,brick,batch,tau,brass,dark,type Node} from './scenery';
const {sin,cos,PI}=Math;
const ivory='#fff4e8',blue='#89bff6',silver='#d9edff',wood='#bb7653',orchid='#9865bd',glow='+#ffedb3';
const petals=['#ff98ba','#ad93f9','#81bfff','#fff6ee'];
const companions=[[-2.36,7.54],[-7.3,-1.7],[4.27,7.48]];
const trees=[[-13,4],[-7,12],[-4,-13],[3,-14],[14,1],[-13,-4],[6,13]];
export const cloudObstacles=[
 {x:0,z:-.45,r:1.9},{x:0,z:1.84,r:.51},{x:-9,z:-7,r:1.12},{x:9,z:7,r:1.1},
 {x:-11.5,z:-5,r:.9},{x:7.6,z:-7,r:.94},{x:10.45,z:-7,r:.77},
 ...[7,8,9,10,11].map(x=>({x,z:-8.8,r:.62})),
 ...trees.map(([x,z])=>({x,z,r:.72})),
 ...companions.map(([x,z])=>({x,z,r:.57})),
 ...[[-9,-7],[9,7],[0,-2.3]].flatMap(([x,z])=>[-1,1].map(k=>({x:x+k*2.35,z:z-1.15,r:.3})))
];
export function cloudFloor(x:number,z:number){
 const rise=(a:number,b:number,r:number,h:number)=>h*T.MathUtils.smoothstep(r-Math.hypot(x-a,z-b),0,.62);
 return .04+rise(0,0,4.35,.32)+rise(9,-7,3.4,.31)+rise(9,7,2.4,.17)+rise(-9,-7,2.3,.14)
}
// A split stem and a suspended diamond form the garden's flower crest.
function crest(g:Node,x:number,y:number,z:number,size:number,c=glow){
 const h=node(g,x,y,z);h.scale.setScalar(size);
 orb(h,c,-.28,-.29,0,.26,.18,.12).rotation.z=.34;
 beam(h,c,[-.08,-.28,0],[-.08,.54,0],.07);
 beam(h,c,[-.08,.54,0],[.45,.32,0],.07);
 beam(h,c,[.45,.32,0],[.21,.16,0],.055);
 crystal(h,c,.23,-.07,0,.15,.23);return h
}
function flower(g:Node,x:number,y:number,z:number,i:number,s:number){
 const h=node(g,x,y,z);h.scale.setScalar(s);h.rotation.y=sin(i*18)*.77;
 disc(h,'#43876b',0,.32,0,.038,.62);
 for(const k of [-1,1])orb(h,'#72b388',k*.19,.23,0,.14,.33,.12).rotation.z=-k*.91;
 const cup=node(h,0,.68,0);cup.rotation.x=-.57;
 for(let j=0;j<5;j++){
  const a=j*tau/5;
  orb(cup,petals[i%4],.24*sin(a),.24*cos(a),0,.18,.258,.115).rotation.z=-a
 }
 orb(cup,petals[(i+1)%3],0,0,.03,.24,.24,.135);crest(cup,0,0,.2,.39);
}
function arch(g:Node,x:number,z:number){
 const a=node(g,x,0,z-1.15);
 for(const k of [-1,1]){disc(a,wood,2.35*k,1.3,0,.14,2.6);disc(a,brass,2.35*k,.28,0,.29,.55)}
 for(let j=0;j<20;j++){
  const p=(n:number)=>[2.35*cos(n*PI/20),2.6+1.91*sin(n*PI/20),0];
  const [u,v]=p(j);beam(a,wood,p(j),p(j+1),.16);
  orb(a,'#549477',u,v,0,.38,.26,.33);
  flower(a,u,v-.34,.28,j,.62)
 }
 crest(a,0,3.84,.11,1.14);
}
function piano(g:Node){
 const p=node(g,0,.34,0);
 for(const [x,z] of [[-1.58,.65],[1.58,.65],[-.86,-1.92]]){
  disc(p,blue,x,.73,z,.118,1.42);disc(p,brass,x,.13,z,.16,.17);orb(p,dark,x,.04,z,.09)
 }
 const shape=new T.Shape();
 shape.moveTo(-1.85,-.76);shape.lineTo(1.85,-.76);shape.lineTo(1.85,-.04);
 shape.bezierCurveTo(1.85,1.41,.4,.75,.22,1.75);shape.bezierCurveTo(-.01,2.92,-1.85,2.79,-1.85,1.59);shape.closePath();
 const body=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
 const layer=(parent:Node,c:string,y:number,d:number,s=1)=>{place(parent,body,c,0,y,0,s,s,d).rotation.x=-PI/2};
 layer(p,silver,1.12,.1,1.025);layer(p,blue,1.21,.51);layer(p,silver,1.72,.05);layer(p,dark,1.77,.035,.94);
 for(let i=0;i<18;i++)beam(p,brass,[-1.59+i*.18,1.82,.52],[-1.59+i*.13,1.82,-.6-(17-i)*.063],.014);
 const lid=node(p,-1.85,1.84,0);lid.rotation.z=.36;
 const l=node(lid,1.85);layer(l,silver,0,.058,1.02);layer(l,blue,.057,.12);
 beam(p,silver,[1.46,1.74,.34],[1.4,3.08,.34],.048);
 box(p,blue,0,1.16,.97,3.79,.19,.61);box(p,dark,0,1.29,.95,3.57,.1,.61);
 for(let i=0;i<28;i++){
  const x=(i-13.5)*.124;brick(p,ivory,x,1.36,.98,.118,.083,.58);
  if(![2,6].includes(i%7))brick(p,'#292945',x+.062,1.44,.86,.072,.097,.34);
 }
 for(const k of [-1,1]){
  box(p,blue,k*1.82,1.34,.9,.16,.43,.79);
  for(const z of [1.64,2.06])disc(p,silver,k*.5,.34,z,.055,.68)
 }
 box(p,silver,0,.66,1.85,1.36,.11,.73);box(p,blue,0,.78,1.85,1.39,.22,.78);
 for(const x of [-.24,0,.24])box(p,brass,x,.18,.75,.13,.09,.38);
 crest(p,0,1.56,.79,.25);
}
function gardens(g:Node){
 const h=node(g,-9,.15,-7);
 disc(h,brass,0,.16,0,1,.29);
 beam(h,brass,[-.45,.24,0],[-1.15,3.26,0],.18);
 beam(h,'#edaa65',[-.32,.24,0],[1.14,2.97,0],.29);
 const top=(x:number)=>2.87+.34*sin(3*x);
 for(let i=0;i<18;i++){
  const x=-1.14+i*.126;
  beam(h,brass,[x,top(x),0],[x+.126,top(x+.126),0],.144);
  if(x>-.93&&x<.95)beam(h,ivory,[x,top(x),0],[x,x<-.4?(-x-.4)*4+.18:(x+.4)*1.75+.28,0],.018)
 }
 const seat=node(g,-11.5,0,-5);seat.rotation.y=.91;
 for(const x of [-.8,.8])disc(seat,wood,x,.37,0,.1,.74);
 box(seat,wood,0,.74,0,2.1,.18,.81);box(seat,wood,0,1.16,-.35,2.1,.54,.12);
 const b=node(g,9,.21,7);
 box(b,brass,0,.51,0,2.26,.91,1.62);box(b,orchid,0,.51,0,2.32,.66,1.66);box(b,brass,0,.59,.87,.41,.42,.12);
 const lid=node(b,0,.95,-.74);lid.rotation.x=-.26;
 box(lid,brass,0,.84,0,2.38,1.79,.26);box(lid,orchid,0,.84,.13,2.14,1.55,.12);
 disc(b,dark,0,.97,0,.71,.083);disc(b,brass,0,1.05,0,.44,.12);
 const stage=node(g,9,.34,-7);
 for(let j=-9;j<=9;j++)orb(stage,j%2?'#ab78de':orchid,j*.26,1.86,-1.8,.22,2.06,.23);
 beam(stage,brass,[-2.65,3.81,-1.8],[2.65,3.81,-1.8],.12);
 for(const k of [-1,1]){
  disc(stage,wood,k*2.48,1.95,-1.8,.12,3.9);
  orb(stage,'#d194e0',k*1.97,2.82,-1.51,.49,1.25,.25).rotation.z=k*.37;
  orb(stage,brass,k*2.34,1.84,-1.52,.32,.11,.32)
 }
 crest(stage,0,2.43,-1.51,1.28);
 for(const [x,y,z,r] of [[-1.42,.66,0,.59],[-.62,1.17,-.26,.37],[-2.02,1.16,-.4,.34]]){
  disc(stage,wood,x,y,z,r,.61);
  for(const k of [-1,1])disc(stage,silver,x,y+k*.31,z,r+.045,.07);
  disc(stage,dark,x,y/2,z,.05,y)
 }
 disc(stage,brass,-1.45,1.86,-.76,.55,.09);disc(stage,silver,-1.45,.95,-.76,.045,1.9);
 const bass=node(stage,1.25,0,.13);bass.rotation.z=-.16;
 orb(bass,wood,0,.69,0,.61,.68,.29);orb(bass,wood,0,1.35,0,.45,.5,.28);
 box(bass,dark,0,1.98,.2,.19,2.23,.16);orb(bass,wood,0,3.08,.2,.18,.28,.14);
 for(let i=-1;i<=1;i++)beam(bass,ivory,[i*.055,.44,.32],[i*.047,2.97,.31],.011)
}
export function cloudsong(parent:Node){
 const g=node(parent),beds=[[-9,-7,2.28],[9,7,2.4],[9,-7,3.35],[0,0,4.35]];
 const tiles=rainbow.map(()=>[] as number[]);
 let color=0;
 function path(points:number[][],loop=false,y=.019){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,y,z)),loop);
  const steps=Math.ceil(curve.getLength()/.86);
  const sides=(i:number)=>{
   const p=curve.getPointAt(i/steps),d=curve.getTangentAt(i/steps);
   const v=new T.Vector3(-d.z,0,d.x).multiplyScalar(loop?1.14:.96);
   return [p.clone().add(v),p.clone().sub(v)]
  };
  for(let i=0;i<steps;i++){
   const [a,b]=sides(i),[c,d]=sides(i+1),vertices=tiles[color++%6];
   for(const p of [a,c,b,b,c,d])vertices.push(p.x,p.y,p.z)
  }
 }
 path([[0,6.6],[-5,5.2],[-7,1],[-6,-4],[0,-6.41],[6,-4],[7,1],[5,5.2]],true);
 path([[0,16.3],[-.72,12],[0,6.6],[0,3.63]],false,.025);
 path([[-9,-7],[-6,-4],[-3,-2]],false,.026);path([[9,-7],[6,-4],[3,-2]],false,.026);
 path([[9,7],[7,6.38],[5,5.2],[2.6,2.8]],false,.026);
 tiles.forEach((vertices,i)=>{
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
  place(g,geo,rainbow[i],0,0,0,1,1,1)
 });
 for(const [x,z,r] of beds){
  const stage=x===9&&z<0,h=cloudFloor(x,z)-.04;
  for(let i=0;i<3;i++)disc(g,stage?i%2?'#a96346':'#d99a69':i%2?'#d1bfdc':'#f8eaea',x,(i+.5)*h/3,z,r-i*.234,h/3+.004);
  ring(g,stage?wood:brass,x,h+.013,z,r-.7).rotation.x=PI/2;
  if(!stage)arch(g,x,z===0?-2.3:z)
 }
 piano(g);gardens(g);
 for(const [x,z] of trees){
  disc(g,wood,x,1.48,z,.49,2.96);
  for(const k of [-1,1]){
    beam(g,wood,[x,1.56,z],[x+k*1.14,3.35,z+.2],.235);
    orb(g,wood,x+k*.39,.14,z,.54,.23,.34);
  }
  for(let n=0;n<62;n++){
   const a=n*2.4,v=(n+.5)/62,h=2.95+v*2.7,r=2.22*Math.sqrt(1-(v*1.54-.51)**2);
   const leaf=orb(g,(x===-7?['#ef97bc','#ffa6ce','#f7b2d8']:['#438c7d','#58a98d','#74b792'])[n%3],x+r*cos(a),h,z+r*sin(a),.48,.29,.62);
   leaf.rotation.order='YXZ';leaf.rotation.y=PI/2-a;leaf.rotation.x=.65-v*.3
  }
  for(let j=0;j<12;j++){
   const a=j*2.4,r=j<8?1.16:.57;
   orb(g,(x===-7?['#ec9ccc','#ffbfda']:['#418d83','#67b39a'])[j%2],x+r*cos(a),3.3+j*.109,z+r*sin(a),1.32,1.24,1.31)
  }
 }
 const clusters=[[-4,12],[3,12],[-4,9],[5,10],[-8,8],[-10,3],[10,2],[13,5],[11,10],[-10,-10],[-6,-10],[3,-9],[11,-10],[-13,-1],[12,-3],[-5,.1],[5,.1],[-2.65,4],[2.6,4],[1,-10],[-11,6]];
 clusters.forEach(([x,z],i)=>{
  orb(g,'#519672',x,.18,z,1.13,.48,.85);
  for(let j=0;j<9;j++)flower(g,x+cos(j*2.4)*1.03,.15,z+sin(j*2.4)*.79,i+j,.52+.63*(.5+.5*sin(j*87+i)));
  if(i%3===0){
   disc(g,wood,x,.93,z,.09,1.86);box(g,glow,x,2,z,.42,.55,.42);cone(g,brass,x,2.43,z,.46,.36);
   disc(g,brass,x,1.72,z,.36,.15)
  }
 });
 batch(g);
 for(const child of g.children)child.castShadow=true;
 for(const [x,z,r] of beds)contact(parent,x,0,z,r*1.32);
 for(const [x,z] of [...trees,...clusters])contact(parent,x,0,z,1.88);
 for(const {x,z,r} of cloudObstacles)if(r!==.57)contact(parent,x,cloudFloor(x,z)-.028,z,r*1.53);
 for(const [x,z] of [[-1.58,.65],[1.58,.65],[-.86,-1.92]])contact(parent,x,.34,z,.42);
 const animals=companions.map(([x,z],i)=>companion(parent,i,x,z));
 const motes=Array.from({length:6},(_,i)=>crest(parent,0,0,0,i===5?.8:.46,i===5?glow:'+'+petals[i%3]));
 return (t:number)=>{
  animals.forEach(move=>move(t));
  motes.forEach((m,i)=>{
   const a=i*1.26+t*.38;
   m.position.set(i===5?9:1.55*sin(a),(i===5?2.16:3.98)+.31*cos(2*a+t),i===5?7:.86*cos(a));
   m.rotation.y=.46*sin(a);m.rotation.z=.19*cos(a)
  })
 }
}
