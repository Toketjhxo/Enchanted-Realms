import * as T from 'three';
import {islands} from './data';
import {lunarShell} from './terrain';
import {art} from './atelier';
import {node,beam,orb,disc,box,cone,rock,place,ring,batch,tau,oak,dark,pearl,slate,brass,type Node} from './scenery';
const {sin,cos}=Math;
const rand=(n:number)=>.5+.5*cos(n*16.073);
const lit='+#ffb965';
// The continuous cliff runs from the turf down to a rounded keel. Its
// variation is angular and shared by adjacent rings, never per triangle.
function cliffs(g:Node,r:number,stone:string[]){
 const profile=[[.01,.986],[.093,.995],[.15,.975],[.22,.92],[.29,.89],[.34,.83],
   [.46,.77],[.50,.72],[.58,.65],[.63,.55],[.71,.41],[.76,.29],[.785,.16]];
 const segments=72,points:number[]=[],colors:number[]=[],indices:number[]=[];
 const c=new T.Color(),light=new T.Color(stone[0]),darkStone=new T.Color(stone[2]);
 for(const [k,[depth,width]] of profile.entries()){
   for(let j=0;j<segments;j++){
     const a=tau*j/segments;
     const swell=.035*sin(a*5)+.043*sin(3*a+.86)+.023*sin(9*a-.3)+.014*cos(17*a);
     const d=r*width*(1+swell*Math.min(1,depth*3.1));
     const y=-.54-r*depth*(1+.045*cos(6*a)+.038*sin(3*a));
     points.push(d*sin(a),y,d*cos(a));
     c.set(stone[1]).lerp(light,.41+.34*cos(3*a)+.17*sin(a*12))
       .lerp(darkStone,.13+.12*sin(7*a+k)).multiplyScalar((1-.36*depth)*(k%3===0?.85:1));
     colors.push(c.r,c.g,c.b);
     const i=k*segments+j,next=k*segments+(j+1)%segments;
     if(k)indices.push(i,next,i-segments,next,next-segments,i-segments);
   }
 }
 const bottom=points.length/3;
 points.push(0,-.8*r-.54,0);colors.push(c.r,c.g,c.b);
 for(let j=0;j<segments;j++)indices.push(bottom,bottom-segments+(j+1)%segments,bottom-segments+j);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 g.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96})));
}

const boulder=new T.IcosahedronGeometry(1,1);
const coarseGem=new T.LatheGeometry([[0,0],[.73,0],[1,.19],[.94,.76],[.7,.94],[.43,1],[0,1]].map(([r,y])=>new T.Vector2(r,y)),8).toNonIndexed();
coarseGem.computeVertexNormals();
function geode(g:Node,color:string,x:number,z:number,r:number,h:number){
 place(g,boulder,slate,x,.22,z,r*1.21,.69,r*1.21);
 place(g,coarseGem,color,x,.38,z,r,h,r).rotation.y=x;
}

export function roots(parent:Node,i:number){
 const {radius:r}=islands[i];
 if(i===7)return;
 if(i===0){parent.add(lunarShell(r));return}
 const g=node(parent,0,0,0,'root.'+i);
 const ice=i===2;
 const stone=i===6?['#c46846','#df8550','#ec9e56']:ice?['#a4bdef','#7197cd','#9edff5']:['#907392','#a685a3','#705f86'];
 const turf=['','#83ac79','#65c6ea','#adc776','#86b383','#93c786','#f4bb66','#873e47','#705183','#82dcec','#9282d5','#b89597'][i];
 // A continuous vertical rim seals the top without covering the stream beds.
 const meadow=i===1||i===3;
 const top=i===4?-.12:0;
 const depth=1.48;
 place(g,new T.CylinderGeometry(r,r,depth,meadow?576:ice?256:128,1,meadow||ice),turf,0,top-depth/2,0,1,1,1);
 if(meadow||ice)place(g,new T.CircleGeometry(r,128).rotateX(-Math.PI/2),turf,0,-.48,0,1,1,1);
 cliffs(g,r,stone);
 for(let j=0;j<38;j++){
   const a=tau*j/38,x=sin(a),z=cos(a),v=rand(j+13);
   const size=r*(.074+.059*v);
   place(g,boulder,stone[j%3],x*r*.934,-r*.146,z*r*.934,size,size*.89,size);
   if(j%3!==1){
     const d=r*(.62+.115*v);
     place(g,boulder,stone[(j+1)%3],x*d,-r*(.46-.092*v),z*d,r*.143,r*.174,r*.135);
   }
   if((i===4||meadow)&&!(z>0&&Math.abs(x*r)<4)){
     orb(g,'#558366',x*r*.991,-.73,z*r*.991,1.56,.84,1.53);
     for(let q=1;q<=4;q++)orb(g,q%2?'#659565':'#5f805c',x*(r+.18*q),-.85-q*.87*v,z*(r+.18*q),.79-q*.11,.86,.85-q*.099);
   }
 }
 if(ice){
   for(let j=0;j<18;j++){
     const a=j*tau/18+.07;if(cos(a)>.95)continue;
     orb(g,'#e1f3ff',sin(a)*30,-.34,cos(a)*30,3.8,1.3,3.62);
     if(j%2)art(g,'FirSnow',sin(a)*30,.22,cos(a)*30,1.3);
   }
 }
 if(i>6)future(g,i);
 batch(g);
}
// Keep prop collisions and their visible models at exactly the same coordinates.
export function outerProps(i:number){
 const result:{x:number,z:number,r:number}[]=[];
 if(i===9)for(let j=0;j<5;j++){
   const a=j*1.13+.92;
   result.push({x:sin(a)*12,z:cos(a)*12,r:.61});
 }
 if(i===8||i===10)for(let j=0;j<22;j++){
   // Leave the entire collision circle inside the walking boundary.
   const a=j*tau/22,d=islands[i].radius-(i===10?2.7:2.1),x=sin(a)*d,z=cos(a)*d;
   if(z>0&&Math.abs(x)<6||i===8&&z>=6)continue;
   result.push({x,z,r:i===8?.77:1.31});
 }
 return result;
}
function future(g:Node,i:number){
 const group=node(g),r=islands[i].radius;
 outerProps(i).forEach(({x,z,r},j)=>{
   if(i===8)art(group,'Fir',x,0,z,1.12+rand(j),'#ad78d4');
   if(i===10)geode(group,j%3?'#ac8ff0':'#70d4ec',x,z,r,1.22+2.18*rand(j));
   if(i===9){
     const p=node(group,x,0,z);
     disc(p,oak,0,4,0,r,8);
     for(let k=0;k<7;k++){
       const q=node(p);q.rotation.y=tau*k/7;
       orb(q,k%2?'#91b44d':'#58ae71',0,8,2,1.35,.64,3.23).rotation.x=.35;
     }
   }
 });
 if(i===8){
   for(const x of [-7,0,7])art(group,'Finial',x,0,-4,x?1.95:2.86,'#ab83dd');
   art(group,'House0',0,0,3,1.27,'#b389ec');
 }else if(i===9){
   place(group,new T.CylinderGeometry(r*.89,r*.92,.42,96),'#ffe699',0,.02,0,1,1,1);
   art(group,'House1',0,.22,-3,1.93);
 }else if(i===10){
   geode(group,'#a385ef',0,-4,2.89,10);
   for(let j=0;j<6;j++){
     const a=j*tau/6;
     geode(group,j%2?'#d68afa':'#8adeff',sin(a)*3.94,-4+cos(a)*3.94,1.96,3.54+2.72*(1-cos(a)));
   }
 }else{
   place(group,new T.CylinderGeometry(8,8,6,64),slate,0,3,0,1,1,1);
   place(group,new T.SphereGeometry(8,64,24,0,tau,0,Math.PI/2),'#a396db',0,6,0,1,.75,1);
   disc(group,brass,0,6,0,8.22,.39);box(group,lit,0,2.8,8,3,5,.43);
   const p=node(group,0,12,0);p.rotation.z=1.09;
   disc(p,slate,0,3,0,1.94,15);
   for(const y of [-4,1,10.4])disc(p,brass,0,y,0,2.34,1);
   disc(p,'+#9be8ff',0,11,0,1.92,.17);
 }
}
export function extras(parent:Node){
 const g=node(parent);
 for(let j=0;j<270;j++){
   const a=j*2.39996,r=145+cos(j*47)*66,x=r*sin(a),z=r*cos(a),y=-76+sin(j*3.48)*39;
   const q=node(g,x,y,z);
   if(j%43===0){
     orb(q,j%3?'#af80c8':'#798ae0',0,0,0,6);
     for(let k=0;k<4;k++)ring(q,brass,0,0,0,9+.45*k).rotation.x=1.27;
   }else if(j%3===0){
     q.rotation.x=-.8;
     for(let k=0;k<5;k++){const p=node(q);p.rotation.z=k*tau/5;rock(p,'+#ffdf82',0,1,0,1,2,.75)}
   }else rock(q,j%2?'#a882bd':'#6d6aa9',0,0,0,2+sin(j),2,1.85);
 }
 batch(g);
}

// Distance models use the same local centres and silhouettes as the full islands.
export function distant(land:Node,i:number,home:{x:number,z:number}){
 const g=node(land,0,0,0,'horizon');
 const h=node(g,home.x,0,home.z);h.scale.setScalar([1.98,1.56,2.1,1.36][i]);
 if(i===0)h.position.set(-2,0,-2);
 if(i===2){
   orb(h,'#e7f6ff',0,0,0,5.1,4.87,5.1);
   for(let j=0;j<5;j++){
     const y=.5+j*.87,r=5.13*Math.sqrt(1-(y/5.15)**2);
     for(let k=0;k<14;k++){
       const a=(k+.5*(j%2))*tau/14,o=node(h,r*sin(a),y,r*cos(a));o.rotation.y=a;
       box(o,'#bed2ff',0,0,0,r*.44,.82,.39);
     }
   }
   box(h,'#9cc8ff',0,1.36,5,3.8,3.8,3);
   orb(h,lit,0,.26,6.51,1.35,2.52,.25);
 }else if(i===3){
   disc(h,pearl,0,2.7,0,3.86,5.4);orb(h,'#e3618d',0,5,0,5.45,3.62,5.45);
   for(let j=0;j<12;j++)orb(h,'#ffecbb',4.38*sin(j*tau/12),7,4.38*cos(j*tau/12),.51,.35,.51);
   box(h,lit,0,1.53,3.89,1.8,3.42,.51);
 }else{
   const roof=i?'#b04732':'#615197';
   for(const k of [-1,0,1]){
     const p=node(h,k*3.67,0,k?0:1.44),height=k?4:6;
     box(p,i?oak:pearl,0,height*.5,0,4.55,height,5.25);
     for(const m of [-1,1]){
       box(p,roof,m*1.52,height+.73,0,4.29,.49,6.31).rotation.z=-m*.74;
       box(p,lit,m*1.13,2.4,2.65,.96,2.02,.16);
     }
     box(p,lit,0,height+.51,2.6,1.52,1.56,.18);
     for(const m of [-1,1]){
       beam(p,brass,[0,height+2.18,3.14],[m*2.99,height-.64,3.14],.13);
       box(p,oak,m*1.98,height*.5,2.56,.21,height,.22);
     }
     if(!k){
       box(p,dark,0,1.33,2.69,1.66,2.69,.2);
       box(p,lit,0,1.28,2.83,1.37,2.56,.26);
       box(p,oak,0,1.29,3,.097,2.58,.22);
       for(let j=0;j<3;j++)box(p,'#e5af7e',0,.58-j*.2,3.54+j*.48,2.9+j*.46,.31,1.12);
     }
   }
   disc(h,pearl,3,5.3,-1,1.48,10.6);cone(h,roof,3,12,-1,1.97,4);
   for(let j=0;j<6;j++){
     const p=node(h,3,9,-1);p.rotation.y=tau*j/6;
     box(p,lit,0,0,1.43,.79,1.42,.19);
   }
   orb(h,brass,3,14,-1,.49);
   if(!i){
     for(let j=-10;j<=10;j++){
       if(Math.abs(j)<2)continue;
       const p=node(g,0,0,-2);p.rotation.y=j*.146;
       disc(p,oak,0,1.65,19,.49,3.33);
       orb(p,brass,0,3.36,19,.64);
       box(p,pearl,Math.sign(j)*1.44,2,19,2.97,.47,.45);
     }
     disc(g,slate,0,.24,13,4.84,.49);
     disc(g,'+#ec94eb',0,.53,13,3.97,.22);
     orb(g,'+#ffe997',0,2.62,13,2.1);
   }
 }
 if(i!==2)for(let j=0;j<46;j++){
   const a=j*2.39996,r=18+11*cos(j)**2,x=sin(a)*r,z=cos(a)*r;
   if(i===3){
     for(let q=0;q<7;q++){
       const p=node(g,x+cos(q*4)*2,0,z+sin(q*4)*2);
       rock(p,'#61966c',0,.52,0,1.76,1.27,1.76);
       orb(p,['#e785c2','#f8b8cb','#fcdb94','#ffe8d9'][j%4],0,1.47,0,1.38,1.03,1.22);
     }
   }else if(i===1||j<14){
     if(i&&Math.hypot(x-home.x,z-home.z)<10)continue;
     const t=node(g,i?x:x*.82,0,i?z:-12-Math.abs(z)*.4);
     disc(t,oak,0,2,0,.58,4);
     for(let k=0;k<3;k++){
       if(i)orb(t,['#286968','#428574','#7ba778'][k],0,4+k*2,0,3.7-k*.69,2.77,3.7-k*.69);
       else rock(t,['#45776b','#649577','#92ba84'][k],2*sin(k*2),3.7+k*1.24,2*cos(k*2),3.8,3.36,3.8);
     }
   }
 }
 batch(g);return g;
}
