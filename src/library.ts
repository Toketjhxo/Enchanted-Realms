import * as T from 'three';
import type {Character} from './characters';
import {art} from './atelier';
import {polar,type Save} from './data';
import {head,foot,steps,rise} from './stairs';
import {node,beam,orb,disc,box,brick,crystal,ring,batch,tau,oak,dark,pearl,slate,brass,type Node} from './scenery';
const plum='#594277',lamp='+#ffcd74',magic='+#dfa7ff';
function bay(g:Node,a:number,r:number,y=0){
 const {x,z}=polar(a,r),o=node(g,x,y,z);o.rotation.y=-a;return o;
}
function span(g:Node,a:number,b:number,r:number,y:number,h:number,c:string){
 const p=polar(a,r),q=polar(b,r);
 beam(g,c,[p.x,y,p.z],[q.x,h,q.z],.096);
}
function hoop(g:Node,y:number,r:number,c=brass){
 const o=ring(g,c,0,y,0,r);o.rotation.x=Math.PI/2;o.scale.z=.95;return o;
}
function rail(g:Node,a:number,b:number,r:number,y:number,h:number){
 for(const k of [.1,1.08])span(g,a,b,r,y+k,h+k,k>1?brass:oak);
 const p=bay(g,a,r,y);
 disc(p,dark,0,.54,0,.071,1.12);disc(p,brass,0,.57,0,.104,.18);
 orb(p,brass,0,1.1,0,.115);
}
function hall(g:Node){
 disc(g,'#ae694d',0,-.16,0,26.8,.32);
 for(let i=-9;i<=9;i++){
   const a=i*.174,p=bay(g,a,26);
   brick(p,dark,0,6,-.58,4.76,12.6,.7);
   for(const y of [0,6]){
     if((i===-6||i===6||i===0)&&y===6||i===-7&&y===0){
       art(p,'Rosette',0,y+2.86,.46);
       orb(p,'+#81bffb',0,y+2.86,.365,1.99,1.99,.078);
     }else art(p,'Stacks'+((i+9+y/6)%3),0,y,0);
     art(p,'Archivolt',0,y,.7);
     if(i%2===0)art(p,'Post',2.08,y,1,.85);
   }
   for(let j=0;j<4;j++){
     const l=a-.087+j*.0435,f=bay(g,l+.02175,22.3);
     brick(f,j%2?'#ab6042':'#b96b4e',0,5.84,0,1.2,.32,8.52);
     if(l<.435||l>.658)rail(g,l,l+.0435,18.16,6,6);
   }
   for(const y of [5.56,5.84,12.03])brick(p,y===5.84?brass:dark,0,y,7.88,3.3,.24,.31);
   // overlapping radial courses, timber ribs and copper eaves
   const roof=bay(g,a,13,16.3);roof.rotation.x=-.308;
   brick(roof,dark,0,0,0,4.85,.56,29);
   for(let j=0;j<22;j++){
     const z=-14+j*1.3;
     brick(roof,[slate,'#58477e','#7659a2'][j%3],0,.36,z,4.94,.28,1.52).rotation.x=.1;
   }
   brick(roof,oak,0,-.42,0,.3,.49,28);
   brick(roof,brass,0,-.7,0,.14,.12,28);
   if(i%4===0)art(p,'Finial',0,10.6,1.88,.89);
 }
 for(const k of [-1,1]){
   const f=node(g,k*22,0,2.38);
   for(const y of [0,6])art(f,'Archivolt',0,y,0,1.36);
   for(const y of [6.9,10.7])brick(f,dark,0,y,0,7,.35,.47);
   art(g,'Finial',k*26,0,3,1.83);
   for(let j=0;j<10;j++)rail(g,k*1.653,k*1.653,18.1+j*.74,6,6);
   for(const y of [6.14,7.08])beam(g,brass,[k*18,y,1.5],[k*26,y,2.15],.098);
 }
 art(g,'Finial',0,17.1,0,.92);
 for(let n=0;n<steps;n++){
   const a=foot+(head-foot)*n/steps,b=foot+(head-foot)*(n+1)/steps,y=rise(b);
   const p=bay(g,(a+b)/2,16,y);
   brick(p,oak,0,-.18,0,.63,.36,4.33);
   brick(p,brass,.29,-.037,0,.054,.066,4.33);
   brick(p,plum,0,.013,0,.565,.024,1.95);
   for(const r of [14,18])rail(g,a,b,r,rise(a),y);
 }
 for(let n=0;n<8;n++){
   const a=head-n*.028;
   brick(bay(g,a-.014,16.35),oak,0,5.81,0,.61,.38,4.99);
   rail(g,a,a-.028,14,6,6);
 }
 for(const y of [6.1,7.08])spanRadial(g,.436,14,18.24,y);
}
function spanRadial(g:Node,a:number,r:number,q:number,y:number){
 const p=polar(a,r),b=polar(a,q);beam(g,brass,[p.x,y,p.z],[b.x,y,b.z],.09);
}
function furnish(g:Node){
 disc(g,plum,0,.009,0,11.6,.032);
 disc(g,slate,0,.034,0,7.9,.038);
 for(const r of [2.78,4,7.6,8.1,11,11.45])hoop(g,.042,r);
 for(let i=0;i<32;i++){
   const a=tau*i/32;
   const o=bay(g,a,9.52,.05);
   const s=brick(o,i%2?brass:pearl,0,0,0,.58,.032,.58);s.rotation.y=.785;
   span(g,a,a+tau*7/32,7.7,.046,.046,'#bb8d87');
 }
 for(const [r,y,h,c] of [[2,.19,.3,dark],[1.84,.39,.17,brass],[1.56,.54,.25,oak],[1.17,.92,.72,dark],[1.57,1.28,.2,brass],[1.78,1.43,.2,oak],[1.43,1.54,.034,plum]] as const)disc(g,c,0,y,0,r,h);
 for(let i=0;i<12;i++){
   const p=bay(g,tau*i/12,1.15,.88);
   disc(p,oak,0,0,0,.147,.8);crystal(p,magic,0,0,-.12,.112,.23);
 }
 for(const y of [10.26,11.21,12.72])hoop(g,y,y===11.21?4.6:3.26);
 for(let i=0;i<12;i++){
   const p=bay(g,i*tau/12,4.6,11.21);
   beam(p,brass,[0,0,0],[0,7,4.6],.042);
   beam(p,brass,[0,0,0],[0,-1,1.35],.055);
   crystal(p,lamp,0,-.47,0,.27,.68);
 }
 const nook=bay(g,-1.12,14);
 for(const k of [-1,1])art(nook,'ReadingChair',k*2,0,0,1.05).rotation.y=-k*1.24;
 disc(nook,oak,0,.87,0,1.09,.16);disc(nook,dark,0,.42,0,.29,.88);
 art(nook,'Folio',0,1.04,0,.38);
 for(let i=-4;i<=4;i+=2){
   const o=bay(g,i*.318,24.34,6);
   brick(o,oak,0,.89,0,2.37,.17,1.1);
   for(const k of [-1,1])brick(o,dark,k,.45,0,.15,.9,.61);
   art(o,'Folio',-.41,1.05,0,.31);orb(o,lamp,.86,1.35,0,.21);
 }
}
export function library(parent:Node){
 const g=node(parent,0,0,0,'storybook');
 const spray=courtyard(parent);
 hall(g);furnish(g);batch(g);g.children.forEach(o=>o.castShadow=true);
 const tome=node(parent);art(tome,'Folio');
 const page=brick(tome,pearl,0,.01,.55,1.84,2.48,.028);page.geometry=page.geometry.clone().translate(.5,0,0);
 const flock=Array.from({length:7},(_,i)=>art(parent,'Folio',0,0,0,.29+i*.022));
 const lights=[new T.PointLight('#ffbd64',65,24),new T.PointLight('#ecabff',13,8)];
 lights[0].position.y=9;lights[1].position.y=2;parent.add(...lights);
 return (t:number,active:boolean)=>{
   spray(t);
   lights.forEach(o=>o.visible=active);
   tome.position.y=2.53+.142*Math.sin(t*1.5);tome.rotation.x=-.45;tome.rotation.y=.21*Math.sin(t*.73);
   page.rotation.y=-Math.PI*Math.min(1,t*.27%1*4);page.visible=t*.27%1<.25;
   flock.forEach((m,i)=>{
     const a=t*.16+tau*i/7,r=10+Math.sin(i*12)*2;
     m.position.set(r*Math.cos(a),7+Math.sin(2*a+i)*1.6,r*Math.sin(a)-3);m.rotation.set(.57,a,.37*Math.cos(t+i));
   });
 };
}

function courtyard(parent:Node){
 const g=node(parent,0,0,0,'court');
 disc(g,'#93b479',0,-.21,0,33,.32);
 const pool=node(g,0,0,19);
 for(const [r,y,h,c] of [[3.09,.1,.25,'#ceb4a0'],[2.76,.29,.26,slate],[2.65,.42,.055,brass],[2.55,.47,.055,'#5796cd'],[2.53,.54,.106,'~#79d7fd'],[1,.74,.5,oak],[1.22,1,.13,brass]] as const)disc(pool,c,0,y,0,r,h);
 for(let i=0;i<36;i++){
   const p=bay(pool,i*tau/36,2.77);
   box(p,'#ffdbb2',0,.53,0,.49,.37,.45);
   if(i%6===0)crystal(p,magic,0,.86,0,.19,.41);
 }
 const jets:T.Mesh[]=[];
 for(let i=0;i<8;i++){
   const p=bay(pool,i*tau/8,0);
   const curve=new T.QuadraticBezierCurve3(new T.Vector3(0,1.2,-.69),new T.Vector3(0,3,-1.85),new T.Vector3(0,.61,-2.23));
   p.add(new T.Mesh(new T.TubeGeometry(curve,22,.046,6),new T.MeshStandardMaterial({color:'#86ddff',transparent:true,opacity:.66})));
   const dot=orb(parent,'+#b6efff',0,0,0,.076);
   dot.userData.arc=curve; jets.push(dot);
 }
 const sphere=node(parent,0,2.26,19);
 for(let j=0;j<3;j++)ring(sphere,brass,0,0,0,1.18+j*.16).rotation.set(.4+j,.4*j,.3);
 crystal(sphere,magic,0,0,0,.77,1.13);
 art(g,'Archivolt',0,0,11,2);
 art(g,'Folio',0,10.48,11.44,.95);
 for(const k of [-1,1]){
   const door=node(g,k*4.44,0,11);door.rotation.y=k*1.485;
   for(let j=0;j<8;j++)box(door,j%2?oak:'#914c3f',-k*(j+.5)*.49,3.54,0,.481,7,.3);
   for(const y of [.42,3.62,6.63])box(door,brass,-k*1.96,y,0,3.97,.2,.39);
   orb(door,brass,-k*3.48,3.33,.27,.25);
   art(g,'Post',k*5.73,0,12,1.38);
   for(let j=0;j<32;j++){
     const a=j/31*Math.PI,z=28.7-j*.54,x=k*(.85+4.45*Math.sin(a));
     const p=node(g,x,.023,z);p.rotation.y=-k*Math.atan(.84*Math.cos(a));
     for(let q=-1;q<=1;q++)box(p,['#e2af9c','#efccb9','#d9ac9b'][(q+1+j)%3],q*1.02,0,0,1.03,.095,.64);
   }
   for(let j=0;j<5;j++){
     const a=.27+j*.24,p=bay(g,k*(Math.PI-a),28.4);
     art(p,'Orchard'+(j%2),0,-.19,0,1.04+j*.046);
     art(p,'Post',-2,.01,1.76,.93);
     art(p,'Bench',0,0,2.07);
   }
   for(let j=0;j<15;j++){
     const a=.19+j*.095,p=bay(g,k*(Math.PI-a),30.7);
     art(p,'Fence');
     for(let b=0;b<8;b++){
       const q=bay(g,k*(Math.PI-a+b*.015),b<4?30:20.8+1.4*Math.cos(j));
       if(Math.abs(q.position.x)<7||Math.abs(q.position.z-14)<2&&Math.abs(q.position.x)<14)continue;
       art(q,b%3?'Bells'+((b+j)%3):'Shrub'+j%3,0,.018,0,.86+.48*Math.cos(j*b)**2);
       if(b===3)crystal(q,magic,0,.94,0,.24,.64);
     }
   }
   for(let j=0;j<20;j++){
     const p=bay(g,k*(Math.PI-.3-j*.058),8.4+j*.54);
     if(Math.abs(p.position.x)>6)art(p,'Bells'+j%3,0,.04,0,1.26);
   }
 }
 batch(g);g.children.forEach(o=>o.castShadow=true);
 return (t:number)=>{
   sphere.rotation.y=t*.59;
   jets.forEach((v,i)=>{
     v.userData.arc.getPoint((t*1.09+i*.223)%1,v.position);
     v.position.applyAxisAngle(new T.Vector3(0,1,0),-i*tau/8);v.position.z+=19;
   });
 };
}
export function keeper(g:Node,actor:{x:number,z:number,y?:number},character:Character){
 const route:{x:number,z:number,y:number,rest:number}[]=[];
 const waypoint=(x:number,z:number,y=0,rest=0)=>route.push({x,z,y,rest});
 const arc=(a:number,r:number,y:number,rest=0)=>{const p=polar(a,r);waypoint(p.x,p.z,y,rest)};
 function patrol(){
   waypoint(4,4,0,4);waypoint(15.7,5);
   for(let i=0;i<=36;i++)arc(foot-i*(foot-head)/36,16,i/6);
   arc(.55,16,6);arc(.55,21,6);
   const dir=Math.random()<.5?1:-1;
   for(let k=1;k<=28;k++)arc(.55+dir*(.79-.19*dir)*Math.sin(Math.PI*k/28),21,6,k===14?7:0);
   arc(.55,16,6);
   for(let i=36;i>=0;i--)arc(foot-i*(foot-head)/36,16,i/6);
   waypoint(15.7,5);waypoint(5,5);waypoint(-7,5,0,3);
   waypoint(-9,-7-Math.random()*5,0,6);waypoint(-6,4);
 }
 let rest=0;
 return (s:Save,dt:number,mode:string)=>{
   if(!route.length)patrol();
   const q=route[0],x=q.x-actor.x,z=q.z-actor.z,d=Math.hypot(x,z);
   const nearby=Math.hypot(s.x-actor.x,s.z-actor.z,s.storyY-actor.y!)<3.36;
   const walking=!nearby&&rest<=0&&mode==='play';
   if(walking){
     const u=Math.min(1,dt*1.95/Math.max(.001,d));
     actor.x+=x*u;actor.z+=z*u;actor.y!+=(q.y-actor.y!)*u;
     g.rotation.y=Math.atan2(x,z);
     if(d<.006){rest=q.rest;route.shift()}
   }else if(nearby)g.rotation.y=Math.atan2(s.x-actor.x,s.z-actor.z);
   else rest-=dt;
   g.position.set(actor.x,actor.y!,actor.z);
   character.update(dt,s.settings.motion,walking,nearby||mode==='crew');
 };
}
