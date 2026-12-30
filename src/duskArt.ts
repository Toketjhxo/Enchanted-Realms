import * as T from 'three'
import {node,place,batch,box,orb,disc,ring,beam,crystal,tau,brick,cone,type Node} from './scenery'
import {random,cellSize,center,dx,dz,type Maze} from './labyrinth'
import {bridgeHeight,islands,type Save} from './data'
import {cleo} from './cleo'
import {contact} from './atelier'
const {sin,cos,PI,hypot}=Math
const limestone='#efcfba',trim='#e7c9bc',stone='#ae93be',gold='#e9ab52',violet='#7644aa',plum='#4a336b',flame='+#ffcb66'
const jewels=['+#f46a8d','+#ff8a45','+#ffd764','+#74eacc','+#62ccff','+#7072ff','+#d67dff']
const spire=new T.LatheGeometry([[0,0],[1,.01],[1.025,.06],[1,.11],[.84,.18],[.46,.48],[.12,.91],[0,1]].map(([x,y])=>new T.Vector2(x,y)),28)
const starShape=new T.Shape()
for(let i=0;i<10;i++){
 const a=i*tau/10,r=i%2?.5:1
 if(i)starShape.lineTo(r*sin(a),r*cos(a));else starShape.moveTo(0,1)
}
starShape.closePath()
const starGeo=new T.ExtrudeGeometry(starShape,{depth:.1,bevelSize:.034,bevelThickness:.033,bevelSegments:2})
function star(g:Node,x:number,y:number,z:number,r:number,c=flame){
 return place(g,starGeo,c,x,y,z,r,r,r)
}
// Camera-facing veils share one draw per batch, even in the maze wall pool.
const veil=new T.PlaneGeometry()
const shine=new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`
 varying vec2 offset;
 void main(){
   mat4 local=modelViewMatrix*instanceMatrix;
   vec4 center=local[3];
   center.xy+=position.xy*length(local[0].xyz);
   offset=position.xy*2.;
   gl_Position=projectionMatrix*center;
 }`,
 fragmentShader:`
 varying vec2 offset;
 void main(){
   float a=pow(max(0.,1.-length(offset)),2.)*.43;
   gl_FragColor=vec4(1.,.58,.22,a);
 }`
})
function halo(p:Node,x:number,y:number,z:number,r:number){
 const quad=new T.Mesh(veil,shine)
 quad.position.set(x,y,z);quad.scale.setScalar(r);p.add(quad)
}
function lamp(g:Node,x:number,y:number,z:number){
 const p=node(g,x,y,z)
 disc(p,gold,0,0,0,.24,.093)
 disc(p,flame,0,.285,0,.174,.5)
 halo(p,0,.28,0,2.4)
 for(const i of [-1,1])for(const j of [-1,1])disc(p,'#9b5952',i*.141,.28,j*.141,.022,.52)
 cone(p,'#965351',0,.61,0,.32,.212)
 orb(p,gold,0,.752,0,.07)
}
function arch(g:Node,r:number,h:number,w:number,c=trim){
 for(const s of [-1,1]){
   box(g,c,s*r,h/2,0,w,h,.58)
   for(const y of [.23,h])box(g,limestone,s*r,y,0,w+.18,.26,.7)
 }
 for(let j=0;j<15;j++){
   const a=PI*(j+.5)/15
   box(g,c,cos(a)*r,h+sin(a)*r,0,w,(r+w*.45)*.212,.57).rotation.z=a
 }
 star(g,0,h+r,.328,w*.55,gold)
}
function windowpane(g:Node,x:number,y:number,z:number,s=1){
 const p=node(g,x,y,z);p.scale.setScalar(s)
 for(const [w,c,d] of [[.42,plum,0],[.321,flame,.074]] as const){
   box(p,c,0,0,d,w*2,.85,.138)
   orb(p,c,0,.37,d,w,.486,.076)
 }
 halo(p,0,.19,.167,2.33)
 box(p,'#96617a',0,.172,.158,.061,1.14,.086)
 box(p,'#96617a',0,.25,.16,.68,.054,.084)
 box(p,trim,0,-.416,.075,1,.128,.28)
}
function tower(g:Node,x:number,z:number,h:number,r:number,flag=false){
 const t=node(g,x,0,z)
 disc(t,stone,0,h*.5,0,r*.89,h)
 disc(t,limestone,0,h-.84*r,0,r,1.68*r)
 for(const y of [.32,h-1.72*r,h-.17*r]){
   disc(t,trim,0,y,0,r*1.12,.34*r)
   disc(t,gold,0,y-.18*r,0,r*1.084,.062*r)
 }
 for(let i=0;i<6;i++){
   const p=node(t);p.rotation.y=i*tau/6
   windowpane(p,0,h-1.09*r,r*.965,.81*r)
   if(r>.84)windowpane(p,0,h*.39,r*.86,.8)
 }
 place(t,spire,violet,0,h,0,r*1.28,r*2.83,r*1.28)
 disc(t,plum,0,h+.094*r,0,r*1.317,.122)
 orb(t,gold,0,h+2.86*r,0,.137*r)
 if(flag){
   disc(t,gold,0,h+3.33*r,0,.034,r*1.13)
   box(t,'#d580f2',.45,h+3.55*r,0,.94,.46,.082).rotation.z=-.12
   orb(t,gold,0,h+3.96*r,0,.073)
 }
}
function castle(g:Node){
 disc(g,'#9379a6',0,.255,-2,5.25,.51)
 box(g,trim,0,2.52,-2,7.36,4.84,5.64)
 box(g,stone,0,2.52,.68,4.18,4.95,1.11)
 box(g,plum,0,5,-2,7.68,.37,5.86)
 for(let i=0;i<11;i++)box(g,limestone,(i-5)*.665,5.32,.69,.43,.58,.52)
 tower(g,0,-1.23,7.53,1.19,true)
 for(const k of [-1,1]){
   tower(g,k*3.54,.041,5.82,.998,true)
   tower(g,k*2.63,-3.56,6.92,.94)
   tower(g,k*1.86,1.09,4.6,.511)
   for(let j=0;j<6;j++)box(g,'#85516c',k*(.115+j*.2),1.52,1.34,.212,2.33,.16)
   orb(g,gold,k*.22,1.56,1.52,.083)
   lamp(g,k*1.97,.81,2.34)
 }
 orb(g,'#85516c',0,2.63,1.345,1.225,1.24,.081)
 const entry=node(g,0,.462,1.45)
 arch(entry,1.39,2.02,.437)
 star(entry,0,2.65,.18,.303)
 for(let i=0;i<5;i++)box(g,trim,0,.05+i*.1,4.13-i*.373,3.54,.122,.434)
}
export const duskFloor=(z:number)=>.5*T.MathUtils.smoothstep(4.4-z,0,2)
const pathX=(z:number)=>z<4||z>=17?0:1.55*sin((z-4)*tau/13)*sin((z-4)*PI/13)
const trees=[[-6,10,1.22],[7,11,1.05],[-9,5,.88],[5.7,6.9,.83],[10,1,1.17],[-12,-2,1.1],[12,-7,1],[-8,-10,.92],[0,-13,1.18],[6,-12,.93],[-13,7,.82],[13,6,.83],[-6,-6,.87],[7,-5,.94],[-3,14,.62],[4,14,.56],[-12,-8,.76],[11,10,.63],[-5,-14,.85]]
const lanterns=[-1,1].flatMap(s=>[4.67,9.21,15.2].map(z=>({x:pathX(z)+s*2.18,z,r:.34})))
export const duskBlocks=[...lanterns,{x:0,z:-2,r:4.29},...[-1,1].flatMap(k=>[{x:k*3.51,z:0,r:1.18},{x:k*3.4,z:-3.86,r:1.38}]),...trees.map(([x,z,r])=>({x,z,r:.78*r}))]
const leafGeo=new T.SphereGeometry(1,6,4)
const trunk=new T.TubeGeometry(new T.CatmullRomCurve3([[0,0],[.52,1.2],[-.34,2.65],[.28,4.15]].map(([x,y])=>new T.Vector3(x,y,0))),18,.455,9,false)
function tree(g:Node,x:number,z:number,r:number,j:number){
 const p=node(g,x,0,z),special=j<3||j===8
 p.scale.setScalar(r);p.rotation.y=j*1.14
 const bark='#84516c',blues=['#454e99','#5d79bf','#7996db'],purples=['#673d91','#9754c0','#bd83e2']
 if(special)place(p,trunk,bark,0,0,0,1,1,1)
 else disc(p,bark,0,1.89,0,.396,3.78)
 for(let k=0;k<6;k++){
   const q=node(p);q.rotation.y=k*tau/6
   beam(q,bark,[.87,0,0],[0,.72,0],.18)
   beam(q,bark,[0,2.71,0],[1.33,3.82,0],.198)
   if(special&&k%2===0){
     beam(q,gold,[1.72,3.94,0],[1.72,2.62,0],.02)
     halo(q,1.72,2.6,0,1.25)
     star(q,1.72,2.6,0,.243).rotation.y=-q.rotation.y-p.rotation.y
   }
 }
 for(let k=0;k<(special?5:3);k++){
   const a=k*tau/(special?4:2),c=(j+k)%3?purples:blues
   const q=node(p,k?1.31*cos(a):0,k?4.12:4.96,k?1.31*sin(a):0)
   orb(q,c[0],0,0,0,1.55,1.19,1.49)
   for(let i=0;i<21;i++){
     const w=i*2.4,y=i/16-.23,d=Math.sqrt(1-y*y)
     orb(q,c[1+(i%4===0?1:0)],1.27*d*sin(w),y,.001+1.23*d*cos(w),.57,.57,.55)
     if(i<14){
       const twig=node(q,1.65*d*sin(w),y-.26,1.65*d*cos(w))
       twig.rotation.y=w
       for(const side of [-1,1]){
         const leaf=place(twig,leafGeo,c[1+(i%3?0:1)],side*.116,-.032,0,.174,.36,.111)
         leaf.rotation.set(-.63,0,side*.54)
       }
     }
   }
 }
}
export function duskspire(land:Node,world:Node){
 const g=node(land),roll=random(3287)
 const keep=node(g);keep.scale.y=.91;castle(keep)
 for(let j=0;j<35;j++){
   const z=4.37+j*.39
   for(let k=-2;k<=2;k++){
     const p=place(g,stoneTile,roll(7)?['#b087cb','#9d73bf','#c09bcf'][roll(3)]:'#ebbd71',pathX(z)+k*.555,.009+.003*((j%3)*3+k+2),z+.033*sin(k*3+j),.33,.069,.252)
     p.rotation.y=j*.12
   }
 }
 trees.forEach(([x,z,r],i)=>{tree(g,x,z,r,i);contact(land,x,0,z,2.64*r)})
 for(let j=0;j<110;j++){
   const z=roll(310)/10-15,x=roll(310)/10-15
   if(hypot(x,z)>16.2||hypot(x,z+2)<5.86||Math.abs(x-pathX(z))<2.37)continue
   const p=node(g,x,0,z)
   contact(p,0,0,0,1.19)
   if(j%3===0)halo(p,0,.75,0,1.68)
   for(let k=-1;k<=1;k++){
     orb(p,'#536594',k*.31,.18,0,.41,.32,.52)
     if(j%3===0)crystal(p,jewels[roll(7)],k*.24,.18,.18,.155,k?.52:.83).rotation.z=-k*.48
     else {
       const bloom=node(p,k*.34,.464+.11*cos(j+k),.314)
       bloom.rotation.y=j*.72+k
       for(let b=0;b<5;b++)place(bloom,leafGeo,k?'#bc8adf':'#8472e3',.092*sin(b*tau/5),.084*cos(b*tau/5),0,.085,.081,.069)
       orb(bloom,gold,0,0,.047,.052)
     }
   }
 }
 for(const {x,z} of lanterns){
   box(g,stone,x,.32,z,.61,.64,.61);lamp(g,x,.69,z)
   contact(land,x,0,z,.91)
 }
 batch(g)
 // Follow the winding path and standard bridge in the island's local frame.
 const actor=cleo(world),a=islands[8]
 const route=node(world);route.rotation.y=a.yaw;route.add(actor.root)
 return (s:Save,dt:number)=>{
   const d=s.dusk
   actor.root.visible=d.journey>0
   if(!actor.root.visible)return
   const returning=d.returning
   const prev=d.journey
   d.journey=T.MathUtils.clamp(prev+(returning?-1:1)*dt*3.66/130,0,1)
   if(!d.journey)d.returning=false
   const z=2.6+d.journey*130
   const y=z<17?a.h+duskFloor(z):bridgeHeight(8,a.d-z)+.136*T.MathUtils.smoothstep(z,17,17.4)*T.MathUtils.smoothstep(a.d-z,31.42,31.86)
   actor.root.position.set(pathX(z),y,z-a.d)
   actor.root.rotation.y=Math.atan2(pathX(z+.04)-pathX(z),.04)+(returning?PI:0)
   actor.animate(dt,prev!==d.journey,'',s.settings.motion)
 }
}
const stoneTile=new T.CylinderGeometry(1,1,1,7)


function bookshelf(p:Node){
 contact(p,0,.007,.21,1.46)
 box(p,'#693e60',0,1.3,0,2.18,2.5,.51)
 for(let row=0;row<4;row++){
   box(p,'#a46762',0,.19+row*.61,.27,2.28,.116,.44)
   for(let j=0;j<10;j++){
     const x=-.91+j*.2,h=.46-.046*((row+j)%3)
     box(p,[violet,'#b06073','#547ab1',plum][(j+row*2)%4],x,.257+row*.61+h/2,.32,.184,h,.242)
     box(p,gold,x,.36+row*.61,.445,.146,.035,.021)
   }
 }
}
function rug(g:Node,z:number,r:number){
 disc(g,violet,0,.043,z,r,.038)
 for(const u of [.55,.91,.98]){
   const band=ring(g,gold,0,.072,z,r*u);band.rotation.x=PI/2;band.scale.z=.055
 }
 for(let j=0;j<=10;j++){
   const a=j*tau/10,d=j?r*.74:0
   const inlay=star(g,d*sin(a),.074,z+d*cos(a),r*(j?.066:.46),gold)
   inlay.rotation.x=-PI/2;inlay.scale.z=.011
 }
}
function pot(g:Node,x:number,z:number){
 contact(g,x,.007,z,.81)
 disc(g,stone,x,.367,z,.374,.72)
 disc(g,gold,x,.71,z,.405,.071)
 for(let j=0;j<10;j++){
   const p=node(g,x,.72,z);p.rotation.y=j*2.39
   orb(p,j%2?'#508076':'#428174',.29,.306,0,.148,.49,.21).rotation.z=-.66
   if(j%3===0)orb(p,'#cf88d3',.44,.609,0,.109)
 }
}
export function hall(parent:Node){
 const g=node(parent)
 for(const [z,r,count] of [[0,7.3,32],[-13,4.27,20]]){
   const room=node(g,0,0,z)
   disc(room,'#d7b4bd',0,-.071,0,r+.12,.14)
   disc(room,plum,0,6.51,0,r+.6,.3)
   const step=tau/count
   for(let i=0;i<count;i++){
     const a=i*step,p=node(room,r*sin(a),0,r*cos(a));p.rotation.y=a+PI
     const gap=Math.abs(r*sin(a))<1.88
     const width=2*r*Math.tan(step*.5)
     for(let j=gap?8:0;j<12;j++){
       box(p,j%2?'#ad8cbe':'#b396c0',0,j*.552+.276,0,width+.05,.559,.36)
     }
     if(gap)continue
     for(const y of [.24,3.55,6.14])box(p,trim,0,y,.19,width+.09,.19,.28)
     if(i%2===0){
       disc(p,stone,-width/2,3.23,.261,.185,6.46)
       for(const y of [.38,3.55,5.86])disc(p,limestone,-width/2,y,.261,.274,.32)
       windowpane(p,0,4.56,.258,1.33)
       box(p,gold,-width/2,2.182,.465,.212,.104,.428)
       lamp(p,-width/2,2.22,.55)
     }else{
       box(p,plum,0,4.64,.29,.93,2.6,.086)
       box(p,gold,0,3.47,.36,.95,.072,.089)
       star(p,0,4.63,.366,.35,gold)
     }
     if(i%5===3&&(!z||i!==8))bookshelf(node(p,0,0,.46))
     else if(i%4===0&&(!z||i===4)){
       contact(p,0,.007,.84,1.51)
       box(p,'#884e56',0,.34,.824,1.89,.51,.88)
       box(p,violet,0,.618,.824,1.96,.28,.96)
       box(p,violet,0,.926,.454,1.91,.73,.291)
     }
   }
   for(let i=-Math.floor(r);i<=r;i++)for(let j=-Math.floor(r);j<=r;j++){
     if(hypot(i,j)<r-.46)brick(room,(i+j)%3?'#d9badd':'#ceadd1',i,.012,j,.982,.026,.982)
   }
   rug(g,z,z?2.36:3.37)
 }
 // Open gallery linking the two circles, with a continuous floor.
 box(g,trim,0,-.068,-8,4.08,.181,4.96)
 for(const z of [-6.91,-9.22,7,-16.81]){
   const a=node(g,0,0,z)
   if(z===7)a.rotation.y=PI
   arch(a,1.79,2.39,.515)
   box(a,stone,0,4.453,0,4.43,.524,.43)
   for(const k of [-1,1]){
     box(a,stone,k*2.255,2.156,0,.664,4.32,.42)
     box(a,gold,k*2.177,1.865,.434,.25,.13,.694)
     lamp(a,k*2.177,1.93,.682)
     if(z!==-9.22){
       if(z!==-16.81)pot(a,k*2.785,.92)
       disc(a,trim,k*1.713,.235,.55,.416,.46)
       halo(a,k*1.713,.98,.628,1.7)
       for(let j=-1;j<2;j++)crystal(a,z===-6.91?'+#ffdc82':'+#b788ff',k*1.713+j*.24,.44,.55,.14,j?.515:.9).rotation.z=-j*.38
     }
   }
 }
 for(const s of [-1,1]){
   box(g,stone,s*1.862,2.56,-8.12,.28,5.23,2.55)
   // Flowering ivy trailing from the gallery ledge.
   for(const a of [.475,.985]){
     const x=s*6.79*sin(a),z=-6.79*cos(a)
     const ledge=node(g,x,3.55,z);ledge.rotation.y=-s*a
     box(ledge,trim,0,0,0,.92,.16,.56)
     for(let i=0;i<13;i++){
       const p=node(ledge,.16*sin(i*2.5),.22-i*.098,.18+.09*cos(i))
       orb(p,i%2?'#456873':'#427868',0,0,0,.175,.203,.127).rotation.z=sin(i)
       if(i%3===0)orb(p,'#bc7cee',.05,.05,.101,.091)
     }
   }
 }
 box(g,stone,0,4.62,-8.23,4,.34,2.55)
 box(g,'#884e6d',0,1.89,7.18,3.34,4,.28)
 for(const s of [-1,1])orb(g,gold,s*.217,1.47,6.976,.105)
 for(const r of [.88,1.51]){
   const hoop=ring(g,gold,0,4.48,0,r);hoop.rotation.x=PI/2
   for(let i=0;i<8;i++){
     const x=r*sin(i*tau/8),z=r*cos(i*tau/8)
     beam(g,gold,[x,4.48,z],[0,6.3,0],.028)
     orb(g,flame,x,4.66,z,.105,.17,.105)
     halo(g,x,4.66,z,1.41)
     crystal(g,'+#c787fb',x,4.29,z,.113,.336).rotation.z=PI
   }
 }
 star(g,0,3.79,-16.392,.561)
 batch(g)
 const glow=new T.PointLight('#ffda86',3,5);glow.position.set(0,1.94,-6.79);parent.add(glow)
 const curtain=node(parent,0,0,-16.94)
 box(curtain,plum,0,2,0,3.32,4.16,.22)
 for(let i=-5;i<=5;i++)disc(curtain,violet,i*.281,1.956,.09,.147,3.88)
 batch(curtain)
 const opening=node(parent,0,0,-16.94)
 box(opening,'+#ffc367',0,2,0,3.33,4,.26)
 return (x:number,z:number,ready:boolean)=>{
   glow.intensity=2+8*(1-T.MathUtils.smoothstep(hypot(x,z+6.79),1,5))
   curtain.visible=!ready;opening.visible=ready
 }
}


// A fixed pool draws only the walls within the chamber fog. No geometry
// creation when moving, no edits to the underlying layout.
export function mazeRoom(parent:Node){
 const wall=new T.Group(),floor=new T.Group(),c=cellSize
 box(wall,plum,0,1.98,0,c+.14,4.12,.286)
 for(let row=0;row<8;row++){
   const cuts=row%2?[-1.9,-1.34,-.16,1.13,1.9]:[-1.9,-.73,.66,1.9]
   for(let j=1;j<cuts.length;j++){
     const a=cuts[j-1],b=cuts[j]
     brick(wall,['#967ab2','#ad90c7','#a185b8','#b193be'][(j+row*3)%4],(a+b)/2,.25+row*.5,0,b-a-.019,.482,.343)
   }
 }
 for(const y of [.23,3.54,3.79])brick(wall,y===3.54?gold:stone,0,y,0,c,.118,.41)
 for(const x of [-1.9,1.9]){
   disc(wall,trim,x,1.97,0,.224,4)
   for(const y of [.35,3.46])disc(wall,gold,x,y,0,.25,.115)
 }
 const detail=new T.Group()
 box(detail,violet,0,2.52,0,.818,1.98,.379)
 for(const s of [-1,1]){
   star(detail,0,2.69,.211*s,.279,gold)
   box(detail,gold,0,1.617,.252*s,.203,.105,.35)
   lamp(detail,0,1.662,.327*s)
 }
 brick(floor,'#766094',0,-.071,0,c+.01,.128,c+.01)
 for(const i of [-1,1])for(const j of [-1,1])
   brick(floor,i===j?'#d7b4cd':'#c3a6cd',i*.95,-.043,j*.95,1.884,.091,1.884)
 brick(floor,gold,0,.005,0,.266,.016,.266).rotation.y=PI/4
 brick(floor,plum,0,4.12,0,c+.01,.27,c+.01)
 for(const s of [-1,1])brick(floor,stone,s*1.86,3.9,0,.105,.23,c)
 function pool(template:T.Group,capacity:number){
   batch(template)
   const objects=template.children.map(o=>{
     const src=o as T.InstancedMesh
     const dest=new T.InstancedMesh(src.geometry,src.material,src.count*capacity)
     dest.frustumCulled=false;dest.count=0
     if(src.instanceColor){
       const color=new T.Color()
       for(let i=0;i<capacity*src.count;i++){src.getColorAt(i%src.count,color);dest.setColorAt(i,color)}
     }
     parent.add(dest)
     return {src,dest}
   })
   const matrix=new T.Matrix4(),local=new T.Matrix4()
   return {
     reset(){for(const {dest} of objects)dest.count=0},
     draw(x:number,z:number,a=0){
       matrix.makeRotationY(a).setPosition(x,0,z)
       for(const {src,dest} of objects)for(let i=0;i<src.count;i++){
         src.getMatrixAt(i,local);dest.setMatrixAt(dest.count++,local.premultiply(matrix))
       }
     },
     flush(){for(const {dest} of objects)dest.instanceMatrix.needsUpdate=true}
   }
 }
 const floors=pool(floor,121),walls=pool(wall,484),trimPool=pool(detail,484)
 const gate=node(parent),warm=new T.PointLight('#ffd18c',5,4)
 arch(gate,1.18,1.936,.32)
 box(gate,'+#ffba55',0,1.1,0,2.19,2.21,.13)
 orb(gate,'+#ffba55',0,2.01,0,1.09,1.02,.08)
 halo(gate,0,1.69,.2,4.8)
 star(gate,0,2,.119,.48,'+#fff8c4')
 batch(gate);warm.position.set(0,1.8,.91);gate.add(warm)
 let last=-1,previous:Maze|undefined
 return (maze:Maze,current:number)=>{
   if(last===current&&previous===maze)return
   last=current;previous=maze
   const n=maze.size,mx=current%n,mz=Math.floor(current/n)
   floors.reset();walls.reset();trimPool.reset()
   for(let j=Math.max(0,mz-5);j<=Math.min(n-1,mz+5);j++)
    for(let i=Math.max(0,mx-5);i<=Math.min(n-1,mx+5);i++){
     const index=i+j*n
     floors.draw(i*c,-j*c)
     for(let d=0;d<4;d++){
       if(maze.links[index]&(1<<d)||d===2&&j>0||d===3&&i>0)continue
       const x=(i+.5*dx[d])*c,z=(-j+.5*dz[d])*c
       walls.draw(x,z,d*PI/2)
       if((index*17+d*13)%4===0)trimPool.draw(x,z,d*PI/2)
     }
   }
   floors.flush();walls.flush();trimPool.flush()
   const p=center(maze,maze.exit),d=maze.face
   gate.position.set(p.x+dx[d]*1.419,0,p.z+dz[d]*1.419)
   gate.rotation.y=-d*PI/2
   warm.intensity=current===maze.exit?5:0
   gate.visible=hypot(mx-maze.exit%n,mz-Math.floor(maze.exit/n))<5
 }
}
