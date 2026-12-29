import * as T from 'three';
import {islands} from './data';
import {art} from './atelier';
import {node,beam,orb,disc,box,cone,rock,crystal,ring,batch,tau,oak,dark,pearl,slate,brass,type Node} from './scenery';
const {sin,cos}=Math;
const rand=(n:number)=>.5+.5*cos(n*16.073);
const lit='+#ffb965',lava='+#ff815b';
function moon(g:Node){
 const geo=new T.SphereGeometry(37.8,168,88,0,tau,Math.PI/3,Math.PI*2/3);
 const craters=Array.from({length:43},(_,j)=>{
   const a=j*2.39996,h=.34-1.32*j/43,r=Math.sqrt(1-h*h);
   return {normal:new T.Vector3(sin(a)*r,h,cos(a)*r),width:.063+.12*cos(j*14)**2};
 });
 const p=geo.attributes.position,colors=[];
 for(let j=0;j<p.count;j++){
   const u=new T.Vector3().fromBufferAttribute(p,j).normalize();
   let d=99;
   for(const c of craters)d=Math.min(d,u.distanceTo(c.normal)/c.width);
   const v=Math.max(0,1-d*d),lip=Math.exp(-56*(d-1)**2);
   u.multiplyScalar(37.8+lip*.62-2.52*v);
   p.setXYZ(j,u.x,u.y-18.96,u.z);
   const col=new T.Color('#ffe3bf').lerp(new T.Color('#b386a7'),.67*v).multiplyScalar(1+lip*.23);
   colors.push(col.r,col.g,col.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 g.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.91})));
}
export function roots(parent:Node,i:number){
 if(i===0){moon(parent);return}
 const {radius:r,color}=islands[i],g=node(parent,0,0,0,'root.'+i);
 const ice=i===2,fire=i===7;
 const stone=ice?['#a4bdef','#7197cd','#9edff5']:fire?['#754156','#563a51','#834c55']:['#907392','#a685a3','#705f86'];
 const turf=['','#83ac79','#65c6ea','#adc776','#86b383','#ecb9d1','#f5bd88','#873e47','#705183','#82dcec','#9282d5','#b89597'][i];
 disc(g,turf,0,-.8,0,r,1.35);
 const shell=new T.CylinderGeometry(r*.995,r*.17,r*.74,30,4);
 const p=shell.attributes.position;
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j),y=p.getY(j);
   const f=1+.09*sin(x*2+z+y);
   p.setXYZ(j,x*f,y,z*f);
 }
 shell.computeVertexNormals();g.add(new T.Mesh(shell,new T.MeshStandardMaterial({color:stone[1],flatShading:true})));
 g.children.at(-1)!.position.y=-r*.37-1.19;
 for(let j=0;j<42;j++){
   const a=tau*j/42,x=sin(a),z=cos(a),v=.5+.5*cos(j*1.35);
   rock(g,stone[j%3],x*r*.899,-r*.143,z*r*.899,r*.146,r*(.105+.034*v),r*.156);
   rock(g,stone[(j+1)%3],x*r*.61,-r*.365,z*r*.61,r*.184,r*(.21+.135*v),r*.183);
   if(i===4||ice||j%7===0){
     crystal(g,i===4?(j%2?'+#bc70ff':'+#65cffb'):fire?lava:color,x*r*.85,-r*(.2+.08*v),z*r*.85,r*.064,r*(.16+.135*v)).rotation.z=x*.26;
   }
   if((i===4||i===3||i===1)&&Math.abs(a-Math.PI)>.2){
     rock(g,'#558366',x*r*.997,-.94,z*r*.997,1.65,1.14,1.73);
     for(let q=1;q<=4;q++)rock(g,q%2?'#659565':'#5f805c',x*(r+.18*q),-.85-q*.87*v,z*(r+.18*q),.79-q*.11,1.15,.85-q*.099);
   }
 }
 rock(g,stone[2],0,-r*.65,0,r*.39,r*.27,r*.39);
 if(i===2){
   for(let j=0;j<18;j++){
     const a=j*tau/18+.07;if(cos(a)>.95)continue;
     rock(g,'#e1f3ff',sin(a)*30,-.34,cos(a)*30,3.8,1.3,3.62);
     if(j%2)art(g,'FirSnow',sin(a)*30,.22,cos(a)*30,1.3);
   }
 }
 if(i>4)future(g,i,r);
 batch(g);
}
function future(g:Node,i:number,r:number){
 const group=node(g);group.rotation.y=-islands[i].yaw;
 
 for(let j=0;j<22;j++){
   const a=j*tau/22,x=sin(a)*(r-2),z=cos(a)*(r-2);
   if(i===5)orb(group,j%2?'#fff1ef':'#ffc4df',x,1,z,3.55,2+rand(j)*2,3.55);
   if(i===8&&z<6)art(group,'Fir',x,0,z,1.12+rand(j),'#ad78d4');
   if(i===10){
     crystal(group,j%3?'+#af91ff':'+#78deff',x,3,z,2.4,(3+rand(j)*8)*(z>5?.52:1));
     rock(group,slate,x,.41,z,2,1.4,2);
   }
   if(i===7){
     const peak=node(group);peak.rotation.y=a;
     rock(peak,j%3?'#793a46':dark,0,4,7,3.45,7+rand(j)*4,4).rotation.x=.46;
     if(j%4===0){
       beam(peak,lava,[0,13,4],[0,.8,13],.69);
       beam(peak,lava,[0,.8,13],[-2,-1,r],.74);
     }
   }
 }
 if(i===5){
   for(let k=0;k<5;k++){
     const m=ring(group,['#ff8b89','#ffc279','#ffe594','#9fd9cd','#ae94f1'][k],0,2,-5,13-k);
     m.geometry=new T.TorusGeometry(1,.049,8,32,Math.PI);
   }
   art(group,'House3',0,0,2,1.68);
 }else if(i===6){
   for(let k=-1;k<=1;k++){
    const p=node(group,k*6,0,-6),h=k?8:14;
    for(let n=0;n<6;n++)disc(p,['#e18a5e','#f2ac75','#bf6350'][n%3],0,h*(n+.5)/6,0,6-n*.51,h/6+.08);
   }
   for(let j=0;j<5;j++){
     const x=12*sin(j*4),z=4+cos(j*2)*6;
     box(group,'#729454',x,3,z,1.68,6.12,1.68);
     for(const k of [-1,1]){
       box(group,'#87a854',x+k*1.25,2.13,z,2.35,.96,.96);
       box(group,'#87a854',x+k*2,3.11,z,1,2.82+k,1);
     }
   }
 }else if(i===7){
   cone(group,'#813744',0,7,0,14,20);disc(group,lava,0,13,0,4.7,.98);crystal(group,lit,0,15,0,2.7,6);
 }else if(i===8){
   for(const x of [-7,0,7])art(group,'Finial',x,0,-4,x?1.95:2.86,'#ab83dd');
   art(group,'House0',0,0,3,1.27,'#b389ec');
 }else if(i===9){
   disc(group,'#ffe699',0,.02,0,r*.91,.42);
   art(group,'House1',0,.22,-3,1.93);
   for(let j=0;j<5;j++){
     const a=j*1.13+.92,p=node(group,sin(a)*12,0,cos(a)*12);
     disc(p,oak,0,4,0,.61,8);
     for(let k=0;k<7;k++){
       const q=node(p);q.rotation.y=tau*k/7;
       orb(q,k%2?'#91b44d':'#58ae71',0,8,2,1.35,.64,3.23).rotation.x=.35;
     }
   }
 }else if(i===10){
   for(let j=0;j<7;j++)crystal(group,j%2?magicViolet:'+#8adeff',sin(j)*4,6,-4+cos(j)*4,3.2,12+sin(j)*6);
 }else{
   disc(group,slate,0,3,0,8,6);
   orb(group,'#a396db',0,6,0,8,6,8);box(group,lit,0,2.8,7.8,3,5,.43);
   const p=node(group,0,12,0);p.rotation.z=1.09;
   disc(p,slate,0,3,0,1.94,15);
   for(const y of [-4,1,10.4])disc(p,brass,0,y,0,2.34,1);
   disc(p,'+#9be8ff',0,11,0,1.92,.17);
 }
}
const magicViolet='+#d68afa';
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
     crystal(g,'+#ffe997',0,2.61,13,2.35,3.55);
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
       if(i)cone(t,['#286968','#428574','#7ba778'][k],0,4+k*2,0,3.7-k*.69,6.7);
       else rock(t,['#45776b','#649577','#92ba84'][k],2*sin(k*2),3.7+k*1.24,2*cos(k*2),3.8,3.36,3.8);
     }
   }
 }
 batch(g);return g;
}
