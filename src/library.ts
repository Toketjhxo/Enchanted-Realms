import * as T from 'three';
import type {Character} from './characters';
import {art,contact} from './atelier';
import {polar,type Save} from './data';
import {entranceBook,head,foot,steps,rise} from './stairs';
import {cone,rock,node,beam,orb,disc,box,brick,crystal,place,ring,batch,tau,oak,dark,pearl,slate,brass,type Node} from './scenery';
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
 for(let i=-9;i<=9;i++){
   const a=i*.174,p=bay(g,a,26);
   brick(p,dark,0,6,-.58,4.76,12.6,.7);
   for(const y of [0,6]){
     if((i===-6||i===6||i===0)&&y===6){
       art(p,'Rosette',0,y+2.86,.46);
       orb(p,'+#81bffb',0,y+2.86,.365,1.99,1.99,.078);
     }else{
       const stacks=art(p,'Stacks'+((i+9+y/6)%3),0,y,0,1,'#e1c4b8');
       const geo=stacks.geometry;
       if(!geo.userData.aged){
         const aged=geo.clone(),colors=aged.attributes.color;
         for(let j=0;j<colors.count;j++){
           const l=colors.getX(j)*.3+colors.getY(j)*.57+colors.getZ(j)*.13;
           colors.setXYZ(j,.52*colors.getX(j)+.48*l,.52*colors.getY(j)+.48*l,.52*colors.getZ(j)+.48*l);
         }
         geo.userData.aged=aged;
       }
       stacks.geometry=geo.userData.aged;
     }
     art(p,'Archivolt',0,y,.7);
     if(i%2===0)art(p,'Post',2.08,y,1,.85);
   }
   for(let j=0;j<4;j++){
     const l=a-.087+j*.0435,f=bay(g,l+.02175,22.3);
     brick(f,j%2?'#ab6042':'#b96b4e',0,5.84,0,1.2,.32,8.52);
     if(l<.435||l>.658)rail(g,l,l+.0435,18.16,6,6);
   }
   for(const y of [5.56,5.84])brick(p,y===5.84?brass:dark,0,y,7.88,3.3,.24,.31);
 }
 roofline(g);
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

// The open side faces the bridge, along positive Z.
const ink='#47314a',trim='#bc8053',gilt='+#ffac42',stone='#bd9288',cap='#ebc6a4';
const {sin,cos,PI}=Math;
const random=(i:number)=>.5+.5*sin(i*735.783+3.1);
function lantern(g:Node,x:number,y:number,z:number,s=1){
 const p=node(g,x,y,z);p.scale.setScalar(s);
 disc(p,ink,0,.13,0,.31,.25);
 disc(p,lamp,0,.63,0,.253,.76);
 for(const a of [0,1.57,3.14,4.71])disc(p,oak,.26*sin(a),.64,.26*cos(a),.034,.8);
 cone(p,trim,0,1.16,0,.44,.38);orb(p,brass,0,1.39,0,.078);
}
function lancet(g:Node,x:number,y:number,z:number,w:number,h:number,c=lamp){
 const p=node(g,x,y,z);
 disc(p,ink,0,h*.36,0,w*.59,.42).rotation.x=PI/2;
 for(const k of [-1,1]){
   brick(p,ink,k*w*.55,h*.29,0,w*.12,h*.61,.41);
   for(let j=0;j<9;j++){
     const a=j*PI/18,b=a+PI/18;
     beam(p,trim,[k*w*.54*cos(a),h*(.58+.42*sin(a)),.26],[k*w*.54*cos(b),h*(.58+.42*sin(b)),.26],w*.058);
   }
 }
 brick(p,c,0,h*.29,.16,w,h*.58,.15);
 orb(p,c,0,h*.58,.15,w*.5,h*.397,.1);
 for(const k of [-1,0,1])brick(p,dark,k*w*.245,h*.46,.31,.09,h*(k?.84:.99),.12);
 brick(p,dark,0,h*.49,.32,w,.1,.13);
 brick(p,trim,0,0,.13,1.28*w,.21,.6);
}
function ivy(g:Node,x:number,y:number,z:number,n:number){
 for(let j=0;j<n;j++){
   const t=j*.36;
   const ox=x+.47*sin(t*2)+.55*cos(j*2.7),oy=y-t;
   rock(g,['#255555','#39745a','#588053'][j%3],ox,oy,z+sin(j)*.34,.66,.49,.59);
   if(j%4===0)orb(g,'#d7a1cc',ox,oy,z+.57,.16);
 }
}
function roofline(g:Node){
 const height=(x:number)=>19.4-7.3*Math.pow(Math.abs(x)/29,1.46);
 for(let i=-25;i<25;i++){
   const x=(i+.5)*1.16,h=height(x),depth=Math.sqrt(900-x*x)+3;
   const o=node(g,x,h,3.5);
   o.rotation.z=Math.atan2(height(x+.58)-height(x-.58),1.16);
   brick(o,ink,0,-.38,-depth/2,1.36,.77,depth);
   for(let j=0;j<depth/1.12;j++){
     const tile=brick(o,['#414273','#554c87','#46467d','#5f508f'][(i+28+j*3)%4],0,.09,-.46-j*1.12,1.33,.25,1.29);
     tile.rotation.x=.095;
   }
   for(const y of [-.7,-.14])brick(o,y<-.5?dark:trim,0,y,.07,1.37,.19,.28);
   if(i%4===0)brick(o,dark,0,-.83,-depth/2,.27,.39,depth);
   if(Math.abs(x)>19&&i%3===0)ivy(g,x,h+.5,3.93,6+i*i%9);
   // Close the rear wall above the shelves.
   if(Math.abs(x)<26)brick(g,dark,x,(h+11.7)/2,-Math.sqrt(729-x*x),1.34,h-11.2,3.5);
 }
 for(const x of [-25,-14,-3,14,25]){
   const h=height(x),w=x===-3?5:3;
   const p=node(g,x,h-1.6,3.92);
   brick(p,ink,0,1.13,-1,w*1.27,2.4,3);
   orb(p,ink,0,2.06,-1,w*.636,w*.63,1.55);
   lancet(p,0,.02,.57,w,w*.86);
   if(x===-3)art(p,'Folio',0,1.5,1.2,.69);
   crystal(p,brass,0,2.15+w*.65,0,.16,.47);
 }
 for(const x of [-23,-12,0,12,23]){
   const p=node(g,x,height(x),-8);
   disc(p,stone,0,1,0,1.05,3.1);
   lancet(p,0,.48,1,.95,1.8);
   disc(p,trim,0,2.6,0,1.27,.28);
   cone(p,slate,0,3.96,0,1.26,2.57);orb(p,brass,0,5.31,0,.23);
 }
 for(const k of [-1,1]){
   for(let j=0;j<9;j++){
     const x=k*(16+j*1.41);
     ivy(g,x,height(x)+.65,3.94,3+Math.floor(random(j+k)*8));
   }
   for(let j=1;j<=4;j++){
     const x=k*j*5.2,h=height(x);
     const z=-Math.sqrt(650-x*x)+1.4;
     beam(g,dark,[x,11.65,z],[x,h-.28,z],.23);
     beam(g,trim,[x,11.9,z],[x-k*2.7,h+.13,z],.18);
   }
   const p=node(g,k*26,0,3);
   brick(p,stone,0,5.8,0,3.7,11.6,3.2);
   for(const y of [.42,10.96,11.52])brick(p,ink,0,y,0,4,.48,3.65);
   lancet(p,0,1.48,1.68,1.8,6.65);
   const flag=node(p,-k*1.82,8.35,2.15);
   brick(flag,brass,0,0,0,1.56,5.36,.1);brick(flag,plum,0,.03,.08,1.45,5.19,.1);
   art(flag,'Folio',0,-.43,.2,.26);
   ivy(p,k*1.4,12.12,1.8,14);
 }
 const rose=node(g,-20.52,5.6,3.54);rose.rotation.y=.15;
 for(const [r,c,z] of [[5.3,ink,0],[4.92,trim,.2],[4.62,'+#5074db',.35]] as const)disc(rose,c,0,0,z,r,.21).rotation.x=PI/2;
 for(const r of [1.1,2.55,4.6])ring(rose,brass,0,0,.52,r);
 for(let i=0;i<16;i++){
   const a=tau*i/16;
   beam(rose,i%2?trim:ink,[cos(a)*1.1,sin(a)*1.1,.55],[cos(a)*4.6,sin(a)*4.6,.55],.075);
   crystal(rose,'+#a2e3ff',cos(a)*3.49,sin(a)*3.49,.62,.27,.56).rotation.z=a-PI/2;
 }
 crystal(rose,lamp,0,0,.76,.78,1.2);
 const door=node(g,22,0,3.25);
 lancet(door,0,.05,0,3.15,5.16,'+#9225fa');
 for(const r of [1,1.31])ring(door,magic,0,2.1,.48,r);
 crystal(door,magic,0,2.1,.54,.42,.8);
}

function desk(g:Node,x:number,z:number,a:number){
 const p=node(g,x,0,z);p.rotation.y=a;
 for(const [r,c] of [[4.7,plum],[4.5,trim],[4.42,'#754264']] as const)
   disc(p,c,0,.056+(4.7-r)*.065,0,r,.028).scale.z*=.68;
 brick(p,oak,0,1.14,0,5.25,.25,2.29);
 for(const k of [-1,1]){
   for(const l of [-1,1]){
     disc(p,dark,k*2.19,.61,l*.82,.13,1.2);
     const chair=node(p,k*1.32,0,l*1.8);
     chair.rotation.y=l<0?PI:0;
     box(chair,plum,0,.67,0,1.17,.23,1.11);
     box(chair,plum,0,1.18,.5,1.17,1.32,.22);
     for(const m of [-1,1])brick(chair,oak,m*.44,.33,0,.15,.66,.85);
   }
   art(p,'Folio',k*1.36,1.48,.24,.31).rotation.x=-1.24;
   lantern(p,k*2.23,1.27,-.63,.67);
 }
 for(let j=0;j<4;j++)brick(p,[plum,trim,ink,'#527682'][j],0,1.33+j*.14,0,1,.14,.77).rotation.y=j*.27;
}
function terrace(g:Node){
 const mat=new T.MeshStandardMaterial({roughness:.83,vertexColors:true});
 const positions:number[]=[],colors:number[]=[];
 // Individually shaded, staggered paving with pools of lamplight.
 for(let j=0;j<23;j++){
   const r=j*1.43,n=Math.max(8,Math.round((r+.7)*2.9));
   for(let i=0;i<n;i++){
     const a=tau*(i+j*.5)/n,b=a+tau/n-.007/(r+1);
     const color=new T.Color(['#c28f79','#be8975','#ba8273','#ce9b87','#af7d70'][(i*13+j*3)%5]);
     for(const [angle,d] of [[a,r],[b,r],[a,r+1.414],[b,r],[b,r+1.414],[a,r+1.414]]){
       const {x,z}=polar(angle,d);
       positions.push(x,0,z);
       const f=.64+.45*random(i*97+j)+.48*Math.exp(-((z-25)**2)/16);
       colors.push(color.r*f,color.g*f,color.b*f);
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 g.add(new T.Mesh(geo,mat));place(g,new T.CylinderGeometry(33,32.7,.21,144),ink,0,-.12,0,1,1,1);
 desk(g,10.6,10.2,-.33);desk(g,9,-11,.21);desk(g,-11.6,10.7,-.14);
 const sofa=node(g,-17,0,6.1);sofa.rotation.y=.29;
 box(sofa,dark,0,.52,0,5.32,.81,1.67);
 box(sofa,plum,0,1.55,-.65,5.3,1.83,.68);
 for(let j=-1;j<2;j++)box(sofa,'#966095',1.45*j,1,0,1.42,.37,1.41);
 for(const k of [-1,1]){
   box(sofa,plum,k*2.45,1.1,0,.56,1.18,1.88);
   box(sofa,'#df9f94',k*1.56,1.61,-.14,.91,.91,.37).rotation.z=k*.42;
 }
 for(const k of [-1,1]){
   const shelf=node(g,k*16,0,14.2);
   shelf.rotation.y=-k*.6;
   brick(shelf,dark,0,1.03,-.39,5.35,2.1,.19);
   for(const y of [.13,1.08,2.04])box(shelf,oak,0,y,0,5.6,.18,1.14);
   for(const x of [-2.57,0,2.57])brick(shelf,dark,x,1.1,0,.15,2,.93);
   for(let j=0;j<20;j++){
     const x=(j%10-4.5)*.49+(j%10<5?-.05:.05),h=.44+.34*random(j);
     const y=.22+Math.floor(j/10)*.95;
     brick(shelf,[plum,'#325972','#904652','#506858',trim][j%5],x,y+h/2,.12,.43,h,.7);
     brick(shelf,brass,x,y+.18,.48,.41,.035,.02);
   }
   lantern(shelf,-1.98,2.12,0,.83);
   art(shelf,'Folio',.94,2.42,0,.39).rotation.x=-1.05;
   contact(shelf,0,0,0,3.54);
 }
 const globe=node(g,-22,0,8);
 disc(globe,oak,0,.52,0,1.55,1);disc(globe,brass,0,1.04,0,1.59,.12);
 orb(globe,'#5680ad',0,2.75,0,1.45);
 for(let j=0;j<3;j++)ring(globe,brass,0,2.75,0,1.55).rotation.set(j*.76,j*.42,0);
 const plinth=node(g,entranceBook.x,0,entranceBook.z);
 for(const [r,y,c] of [[4.2,.06,'#52746a'],[3.51,.12,trim],[3.32,.19,slate],[2.28,.25,'+#5b73e4'],[1.46,.38,ink],[1.38,.54,brass]] as const)disc(plinth,c,0,y,0,r,.14);
 hoop(plinth,.29,2.63,'+#92ecff');
 for(let i=0;i<16;i++)crystal(bay(plinth,i*tau/16,2.94),magic,0,.24,0,.091,.13);
 for(let i=0;i<3;i++)brick(g,cap,0,.065+i*.075,26-i*.65,8.35,.13+i*.074,.69);
 for(const k of [-1,1]){
   for(const z of [13,24,27,31]){
     const x=k*(z===13?5.3:3.96);
     box(g,stone,x,.54,z,1.12,1.18,1.12);brick(g,cap,x,1.19,z,1.28,.2,1.28);
     lantern(g,x,1.31,z,.97);
   }
   for(let j=0;j<32;j++){
     const a=PI-k*(.114+j*.048);
     const p=bay(g,a,31.62);
     for(const y of [.23,.7,1.17])brick(p,stone,0,y,0,1.49,.445,.83);
     brick(p,cap,0,1.48,0,1.54,.18,1);
     if(j%5===0){brick(p,stone,0,.92,0,1.04,1.84,1.09);lantern(p,0,1.85,0,.79)}
     if(j%4===0){
       disc(p,oak,0,.78,1.65,.24,1.55);
       for(let n=0;n<3;n++)cone(p,['#214940','#2c604b','#487454'][n],0,1.69+n*.77,1.65,1.16-n*.19,2.89);
     }
     if(j%3===0)ivy(p,0,1.54,-1,8+j%9);
     if(j%4!==0){
       for(let n=0;n<6;n++){
         const x=sin(n*4+j)*.78,y=1.42+.86*random(n+j),z=.53+cos(n*3+j)*.82;
         rock(p,'#31644d',x,y-.53,z,.9,.88,.84);
         for(let m=0;m<7;m++)orb(p,['#9163d0','#aa83e0','#6089de','#dc93dc'][(j+n)%4],x+.27*cos(m*3),y+random(m+n)*.4,z+.29*sin(m*3),.36,.34,.36);
       }
     }
   }
 }
}
function falls(parent:Node){
 const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{t:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float t;void main(){
 float u=q.x+.009*sin(q.y*13.+t),v=q.y*33.+t*3.;
 float f=.5+.24*sin(u*69.+sin(v))+.26*sin(u*109.+v*.43);
 vec3 c=mix(vec3(.09,.24,.92),vec3(.59,.91,1.),f*f+.53*smoothstep(.94,1.,q.y));
 gl_FragColor=vec4(c,smoothstep(.02,.62,q.y)*.87);
 #include <colorspace_fragment>
 }`});
 for(const k of [-1,1]){
   const p=bay(parent,PI-k*.776,32.2);
   const geo=new T.PlaneGeometry(3.12,26,16,30),v=geo.attributes.position;
   for(let i=0;i<v.count;i++){
     const d=13-v.getY(i);
     v.setXYZ(i,v.getX(i)*(1+d*.009),1.53-d,-.34-1.42*Math.sqrt(d)-.13*cos(v.getX(i)*8));
   }
   p.add(new T.Mesh(geo,material));
 }
 return (t:number)=>material.uniforms.t.value=t;
}

export function library(parent:Node){
 const g=node(parent,0,0,0,'storybook');
 terrace(g);hall(g);furnish(g);
 for(const [x,z,r] of [[0,0,4],[-22,8,2.7],[-17,6,3.6],[10.6,10.2,4.7],[9,-11,4.7],[-11.6,10.7,4.7]])contact(g,x,.06,z,r);
 for(const k of [-1,1]){
   for(const z of [13,24,27,31])contact(g,k*(z===13?5.3:3.96),.01,z,1.8);
   for(let i=0;i<18;i++){
     const p=bay(g,PI-k*(.184+i*.075),29.44);
     contact(p,0,.01,0,2.26);
     if(i%3===0)art(p,'Shrub1',0,0,0,1.47);
   }
 }
 const crown=node(g,0,13,0);
 for(const r of [2.26,2.77,3.04])hoop(crown,(r-2.6)*2,r,gilt);
 for(let i=0;i<10;i++){
   const p=bay(crown,i*tau/10,3);
   beam(p,brass,[0,.78,0],[0,2.65,3],.057);
   crystal(p,lamp,0,.25,0,.145,.49);
 }
 disc(crown,brass,0,4,0,.067,4);
 for(let i=0;i<24;i++){
   const a=tau*i/24;
   if(i%6===0||i%6===5)continue;
   rail(g,a,a+tau/24,5.51,.1,.1);
   if(i%6===4){
     const post=bay(g,a+tau/24,5.51);
     disc(post,dark,0,.72,0,.13,1.42);lantern(post,0,1.43,0,.56);
   }
 }
 for(let j=0;j<20;j++){
   const a=-1.57+j*.165,p=bay(g,a,19.5,6);
   if(a<.4||a>.75)lantern(p,0,.04,0,.65);
 }
 batch(g);g.children.forEach(o=>o.castShadow=true);
 const globe=node(parent,0,4.35,0);
 for(let j=0;j<4;j++){
   const m=ring(globe,gilt,0,0,0,2.49+j*.18);
   m.rotation.set([1.13,1.96,.28,.66][j],[.34,-.16,1.37,.37][j],j*.22);
 }
 const jewel=crystal(globe,'+#a16afe',0,0,0,1.24,1.65);
 const cage=new T.Mesh(new T.IcosahedronGeometry(1.34),new T.MeshBasicMaterial({color:'#f9ceff',wireframe:true}));
 globe.add(cage);
 const tome=node(parent,entranceBook.x,1.39,entranceBook.z);art(tome,'Folio',0,0,0,.83);
 const flock=Array.from({length:7},(_,i)=>art(parent,'Folio',0,0,0,.39+i*.021));
 const swirl=node(parent,0,0,-6);
 const points=new T.BufferGeometry(),dots=[];
 for(let j=0;j<440;j++){
   const a=tau*j/440,r=9.8+.55*sin(j*77);
   dots.push(r*cos(a),8.5+sin(2*a)*1.62+.54*cos(j*57),5.4*sin(a));
 }
 points.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 swirl.add(new T.Points(points,new T.PointsMaterial({color:'#bea4ff',size:.098,transparent:true,blending:T.AdditiveBlending})));
 const plume=new T.Group();parent.add(plume);
 const arc=Array.from({length:64},(_,i)=>{
   const a=i/63*PI*1.52;
   return new T.Vector3(5+3.99*cos(a),6.8+i*.068,-4+3*sin(a));
 });
 const spline=new T.CatmullRomCurve3(arc);
 for(const r of [.045,.16,.34]){
   const ribbon=new T.Mesh(new T.TubeGeometry(spline,64,r,6,false),new T.MeshBasicMaterial({
     color:r<.1?'#91baff':'#653aff',transparent:true,opacity:r<.1?.81:r<.2?.3:.12,depthWrite:false,blending:T.AdditiveBlending}));
   plume.add(ribbon);
 }
 const flow=falls(parent);
 const lights=[new T.PointLight('#ffbb66',122,29),new T.PointLight('#d791ff',31,11),new T.PointLight('#ffad57',80,22),new T.PointLight('#ffb764',80,22)];
 lights[0].position.y=11;lights[1].position.y=3;lights[2].position.set(-14,7,-10);lights[3].position.set(14,7,-10);
 parent.add(...lights);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d')!,grad=ctx.createRadialGradient(48,48,0,48,48,48);
 for(const [d,a] of [[0,1],[.12,.66],[.37,.23],[1,0]])grad.addColorStop(d,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 const map=new T.CanvasTexture(canvas);
 function glow(p:Node,x:number,y:number,z:number,r:number,color:string){
   const sprite=new T.Sprite(new T.SpriteMaterial({map,color,blending:T.AdditiveBlending,depthWrite:false,opacity:.68}));
   sprite.position.set(x,y,z);sprite.scale.setScalar(r);p.add(sprite);
 }
 glow(parent,0,4.4,1.5,6,'#ad72ff');glow(tome,0,.3,0,4.6,'#72bfff');glow(parent,22,2.24,4,6,'#b644ff');
 for(let i=-8;i<=8;i+=2){
   const p=polar(i*.174,22.9);
   for(const y of [2.8,8.35])glow(parent,p.x,y,p.z,6.6,'#ff912a');
 }
 for(const k of [-1,1]){
   for(const j of [0,5,10,15,20,25,30]){
     const p=polar(PI-k*(.114+j*.048),31.62);
     glow(parent,p.x,2.53,p.z+.4,3.45,'#ffb239');
   }
   for(const z of [13,24,27,31])glow(parent,k*(z===13?5.3:3.96),2,z,3.5,'#ffad42');
 }
 for(const k of [-1,1]){
   for(const x of [12,23])glow(parent,k*x,19.4-7.3*Math.pow(x/29,1.46)+1.4,-6.4,4,'#ffa537');
   glow(parent,k*10.6,1.9,10.6,3.1,'#ffb550');
 }
 for(const m of flock)glow(m,0,0,.46,10,'#945cff');
 return (t:number,active:boolean)=>{
   plume.position.y=.36*sin(t);plume.rotation.y=.23*sin(t*.51);
   swirl.position.y=.12*sin(t*2);
   flow(t);globe.rotation.y=.42*sin(t*.47);jewel.rotation.y=-t*.8;cage.rotation.x=t*.31;
   lights.forEach(o=>o.visible=active);
   tome.rotation.x=-.89;tome.position.y=1.48+.1*sin(t*1.6);
   flock.forEach((m,i)=>{
     const a=t*.22+tau*i/7;
     m.position.set(9.8*cos(a),8.5+sin(2*a)*1.62,5.4*sin(a)-6);
     m.rotation.set(-.68,.54*cos(a),.34*cos(t+i));
   });
 };
}
