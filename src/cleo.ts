import * as T from 'three'
import {node,orb,disc,ring,beam,place,batch,tau,type Node} from './scenery'
import {contact} from './atelier'

const skin='#ffb77d',hair='#482922',ink='#30192b',gold='#ffbc40'
const {cos,sin,PI}=Math
const strip=new T.CylinderGeometry(1,1.04,1,24)
const crown=new T.LatheGeometry([new T.Vector2(.16,0),new T.Vector2(.2,.14)],48)
const pos=crown.attributes.position
for(let i=1;i<pos.count;i+=2)pos.setY(i,.085+.096*(.5+.5*cos((i-1)/2*tau/8))**3)
crown.computeVertexNormals()
const cloth=['#ffebc4','#f4d8ac','#fff0d3','#ffe4ba']
export function cleo(parent:Node){
 const root=node(parent,0,0,0,'Cleo'),body=node(root),head=node(body,0,1.37,0)
 const shirt=node(body)
 contact(root,0,-.038,0,.54)
 function wrap(p:Node,y:number,r:number,h:number,i:number){
   const b=place(p,strip,cloth[i%4],0,y,0,r,h,r*.95)
   b.rotation.z=.104*sin(4*i)
   const edge=ring(p,'#e7c393',0,y-h*.47,0,r*1.024)
   edge.rotation.order='ZXY';edge.rotation.set(PI/2,0,b.rotation.z);edge.scale.y*=.95
 }
 orb(shirt,cloth[0],0,.69,0,.267,.39,.232)
 for(let j=0;j<6;j++)wrap(shirt,.422+.092*j,.265-.063*(j/5)**3,.129,j)
 for(const k of [-1,1]){
   const band=place(shirt,strip,k<0?cloth[1]:cloth[2],0,.796+k*.038,0,.25,.101,k<0?.232:.246)
   band.rotation.z=k*.42
 }
 batch(shirt)
 const limbs=[-1,1].map(s=>{
   const arm=node(body,s*.235,.878,0),leg=node(body,s*.129,.44,0)
   for(let j=0;j<4;j++){
     wrap(arm,-.06-.083*j,.094,.111,j)
     wrap(leg,-.062-.084*j,.112,.12,j+1)
   }
   orb(leg,cloth[2],0,-.357,.033,.122,.089,.161)
   orb(arm,skin,0,-.408,0,.104,.121,.106)
   const thumb=orb(arm,skin,-s*.07,-.39,.064,.043,.105,.047)
   arm.remove(thumb);batch(leg);batch(arm);arm.add(thumb)
   return {arm,leg,s,thumb}
 })
 const face=node(head)
 orb(face,hair,0,.063,-.042,.56,.517,.499)
 orb(face,skin,0,-.046,.044,.536,.439,.466)
 orb(face,hair,.174,.394,-.322,.245,.242,.226)
 for(let i=0;i<6;i++)orb(face,i%2?hair:'#563025',.324+.055*i,.354-.129*i,-.41-.088*sin(i*.78),.237-.011*i,.25,.194)
 for(let i=-3;i<=3;i++){
   const a=i*.306
   const fringe=node(face,.469*sin(a),.258-.094*(Math.abs(i)/3)**4,.42*cos(a))
   fringe.rotation.y=a
   orb(fringe,hair,0,.051,-.04,.112,.204,.094)
   place(fringe,strip,hair,0,-.053,0,.098,.165,.053).rotation.x=-.19
 }
 for(const s of [-1,1]){
   orb(face,skin,s*.516,-.098,.023,.09,.116,.075)
   orb(face,hair,s*.47,.071,.153,.064,.2,.112)
   const eye=node(face,s*.228,-.048,.462)
   eye.rotation.y=s*.398
   orb(eye,ink,0,0,0,.088,.113,.034)
   orb(eye,'#73422a',0,-.055,.019,.052,.04,.013)
   orb(eye,'+#fffbe2',-.026,.043,.032,.019)
   orb(eye,'#ffdea4',.025,-.057,.032,.011)
   for(let j=0;j<2;j++)beam(eye,ink,[s*.053,.052-.047*j,0],[s*.108,.097-.059*j,.003],.01)
   const cheek=node(face,s*.301,-.164,.4);cheek.rotation.y=s*.606;cheek.rotation.x=.25
   orb(cheek,'#ff936b',0,0,0,.105,.055,.017)
   for(let j=0;j<6;j++)orb(cheek,'#c86443',.067*cos(j*2.39),.035*sin(j*2.39),.016,.008+j%2*.003,.009,.003)
 }
 orb(face,'#ee7954',0,-.115,.51,.052,.036,.042)
 for(let i=-4;i<4;i++){
   const p=(j:number):[number,number,number]=>[j*.023,-.235+j*j*.0028,.467+j*j*.0006]
   beam(face,ink,p(i),p(i+1),.012)
 }
 const hat=node(face,0,.531,.063);hat.rotation.z=-.064
 disc(hat,gold,0,.029,0,.172,.074)
 place(hat,crown,gold,0,0,0,1,1,1)
 for(let j=0;j<6;j++){
   const a=tau*j/6
   orb(hat,gold,.198*sin(a),.179,.198*cos(a),.026)
   orb(hat,['#ae3086','#42b9c9','#8157b9'][j%3],.18*sin(a),.065,.18*cos(a),.033,.043,.033)
 }
 batch(face)
 let time=0,stride=0,phase=0
 function animate(dt:number,walking:boolean,action='',motion=true){
   time+=dt;stride=T.MathUtils.damp(stride,+walking,12,dt);phase+=dt*stride*10
   const w=motion?stride*sin(phase):0,clap=action==='clap',shrug=action==='shrug',proud=action==='proud'
   head.rotation.y=motion?.24*sin(time*1.66)*cos(time*.78):0
   head.rotation.z=shrug?.18:proud?-.13:.038
   body.position.y=motion?.033*Math.abs(w)+.009*sin(time*2.7):0
   for(const {arm,leg,s,thumb} of limbs){
     leg.rotation.x=s*w*.49
     arm.rotation.order='XZY'
     arm.rotation.x=clap?-1.07:shrug?-1.3:proud&&s===1?-1.52:-s*w*.37
     arm.rotation.z=clap?-s*(.314+.134*sin(time*17)):s*(shrug?1.18:.38)
     arm.position.y=.878+(shrug?.074:0)
     thumb.visible=proud&&s===1
     thumb.position.y=-.428;thumb.position.z=.13
     thumb.scale.y=.042;thumb.scale.z=.124
   }
 }
 animate(0,false)
 return {root,animate}
}
