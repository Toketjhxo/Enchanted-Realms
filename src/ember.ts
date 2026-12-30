import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {cloudBanks,fissures} from './emberSky'
import {node,place,box,orb,disc,ring,beam,tau,batch,type Node} from './scenery'
import {flowBoard,boardZ,type Display} from './flowBoard'
import {currentBoard,puzzle,type Progress} from './lava'
import {peakDragon,type Save} from './data'
import {art,contact} from './atelier'
const {cos,sin,hypot,abs,PI}=Math
const basalt=['#473142','#59394a','#342738','#69404b','#523444','#352737']
const gold='#ef933b',iron='#502732',fire='+#ffbb41'
const rockGeo=new RoundedBoxGeometry(1.7,2,1.66,1,.29)
const rp=rockGeo.attributes.position
for(let i=0;i<rp.count;i++){
 const x=rp.getX(i),z=rp.getZ(i),y=rp.getY(i)
 const taper=1-.12*y+.037*sin(x*3+z*2)
 const soften=.52+.48/hypot(x,y,z)
 rp.setXYZ(i,(x*taper+.09*y)*soften,(y+.12*x-.05*z)*soften,z*taper*soften)
}
rockGeo.computeVertexNormals()
const jewelGeo=new T.LatheGeometry([[0,0],[.9,0],[1,.64],[.25,.98],[0,1]].map(([x,y])=>new T.Vector2(x,y)),6).toNonIndexed()
jewelGeo.computeVertexNormals()
function rng(){
 let seed=1057
 return ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
function lantern(g:Node,x:number,y:number,z:number){
 const p=node(g,x,y,z)
 box(p,basalt[2],0,.27,0,.84,.54,.84);box(p,basalt[1],0,.55,0,.95,.18,.95)
 disc(p,iron,0,.78,0,.21,.4);disc(p,gold,0,.98,0,.35,.12)
 disc(p,fire,0,1.36,0,.27,.68)
 for(const i of [-1,1])for(const j of [-1,1])box(p,iron,i*.213,1.35,j*.213,.064,.74,.064)
 disc(p,iron,0,1.71,0,.4,.11);orb(p,iron,0,1.78,0,.36,.19,.36);orb(p,gold,0,2,0,.086)
}
const leaf=new T.SphereGeometry(1,10,10)
const lp=leaf.attributes.position
for(let i=0;i<lp.count;i++){
 const y=lp.getY(i)
 lp.setXYZ(i,lp.getX(i)*(1-y*.31),1-y*y+.13*y-lp.getZ(i)*.143,1+y)
}
leaf.computeVertexNormals()
function plant(g:Node,x:number,y:number,z:number,s:number,v:number){
 const base=node(g,x,y,z);base.scale.setScalar(s)
 const colors=[['#862234','#c33128','#f75121'],['#be3920','#ff8525','#ffc545'],['#571c37','#8d223c','#cc3040']][v%3]
 for(let j=0;j<12;j++){
   const k=Math.floor(j/5)
   const blade=place(base,leaf,colors[k],0,.21+k*.18,0,.28,.8+.09*k,.69-.14*k)
   blade.rotation.order='YXZ';blade.rotation.y=j*2.39;blade.rotation.x=-.36*k
 }
 if(s<.6)for(let k=0;k<3;k++){
   const a=k*2.1,h=1.34+.3*cos(k)
   beam(base,iron,[0,.2,0],[.5*cos(a),h,.5*sin(a)],.055)
   for(let j=0;j<5;j++)orb(base,'#ff4323',.5*cos(a)+.21*cos(j*tau/5),h,.5*sin(a)+.21*sin(j*tau/5),.17,.145,.17)
   orb(base,fire,.5*cos(a),h+.06,.5*sin(a),.145)
 }
}
function rewardGarden(moon:Node){
 const gifts=[node(moon),node(moon),node(moon)]
 for(const k of [-1,1]){
   lantern(gifts[0],-6+k*2.8,0,4)
   for(let j=0;j<3;j++)plant(gifts[1],-6+k*(2.25+j*.38),0,3.1-j*.69,.42,j)
   box(gifts[2],basalt[0],-6+k*.96,.33,-2.62,.49,.66,.8)
 }
 box(gifts[2],basalt[1],-6,.69,-2.62,2.95,.25,1.04)
 box(gifts[2],iron,-6,1.13,-3.02,2.91,.85,.23)
 box(gifts[2],gold,-6,1.36,-2.89,2.64,.073,.06)
 gifts.forEach(batch)
 return (p:Progress)=>gifts.forEach((g,i)=>g.visible=p.rewards.length>i)
}

type Pair=[number,number]
const curve=(list:number[][],steps=80)=>new T.CatmullRomCurve3(list.map(([x,z])=>new T.Vector3(x,0,z))).getPoints(steps)
const paths=[curve([[0,25.9],[0,22],[-1.53,17],[-1.32,14],[1.16,9],[0,5],[0,-5]])]
const exterior:T.Vector3[][]=[],bridges:{x:number,z:number,across:boolean}[]=[],pools:Pair[]=[]
for(const k of [-1,1]){
 paths.push(curve([[0,16.3],[k*6,16],[k*12,16+k*.54],[k*16,13],[k*17.82,6],[k*18,-4],[k*17.84,-11],[k*10.91,-19],[0,-23.14]]))
 paths.push(curve([[0,8.35],[k*6,9],[k*11,9],[k*14,8-k*.81],[k*17.3,8.3-k*.73]]))
 const front=curve([[5.5*k,3],[6*k,6],[k===1?7:-8,9],[k*8.6,12],[k===1?6:-9,16],[k*10.4,19.5],[k*12,21]])
 exterior.push(front,curve([[k*12,-8],[k*14,-6],[k*18,-3],[k*21,1],[k*21.6,5]]))
 bridges.push({x:k===1?7:-8,z:9,across:true},{x:k===1?6:-9,z:16,across:true},{x:k*18,z:-3,across:false})
 pools.push([k*10.4,19.5],[k*21.6,5])
}
function nearLines(lines:T.Vector3[][],x:number,z:number,d:number){
 return lines.some(line=>line.some(p=>(p.x-x)**2+(p.z-z)**2<d*d))
}
const onBridge=(x:number,z:number)=>bridges.some(p=>abs(x-p.x)<(p.across?2.67:1.55)&&abs(z-p.z)<(p.across?1.55:2.67))
const hotStone=(lines:T.Vector3[][],x:number,z:number,d:number)=>nearLines(lines,x,z,d)||pools.some(([a,b])=>hypot(a-x,b-z)<d+.64)
export function emberHeight(x:number,z:number){
 const d=hypot(x,z-boardZ)
 if(d<3.96)return .27
 if(onBridge(x,z))return .26
 return .046
}
function pave(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const c=canvas.getContext('2d')!,scale=2048/52
 c.translate(1024,1024);c.scale(scale,scale)
 const rand=rng()
 c.fillStyle='#64353a';c.fillRect(-26,-26,52,52)
 for(let i=0;i<14500;i++){
   c.fillStyle=rand()<.5?'#b3684d49':'#351d2d55'
   c.beginPath();c.arc(rand()*52-26,rand()*52-26,rand()*.122,0,tau);c.fill()
 }
 const road=new Path2D()
 paths.forEach((l,i)=>{
   const stroke=new Path2D()
   l.forEach(p=>stroke.lineTo(p.x,p.z))
   c.lineCap=c.lineJoin='round'
   c.strokeStyle='#402534';c.lineWidth=i?3.7:4.7;c.stroke(stroke)
   l.forEach(p=>{road.moveTo(p.x,p.z);road.arc(p.x,p.z,i?1.72:2.24,0,tau)})
 })
 for(const [x,z,r] of [[0,21,3.53],[0,-8,7.36]]){
   road.moveTo(x,z);road.arc(x,z,r,0,tau)
 }
 c.save();c.clip(road);c.fillStyle='#31202e';c.fillRect(-26,-26,52,52)
 // Stagger the joints and bevel each flagstone.
 for(let j=-29;j<29;j++){
   let x=-27+rand()
   while(x<26){
     const w=.92+rand()*.91,y=j*.91
     c.beginPath()
     c.moveTo(x+.09,y+.04);c.lineTo(x+w-.16,y+.045)
     c.lineTo(x+w-.04,y+.15);c.lineTo(x+w-.036,y+.7)
     c.lineTo(x+w-.12,y+.877);c.lineTo(x+.16,y+.881)
     c.lineTo(x+.036,y+.76);c.lineTo(x+.042,y+.14);c.closePath()
     c.fillStyle=['#635264','#62505d','#514657','#615462','#55495a'][Math.floor(rand()*5)];c.fill()
     c.strokeStyle='#a6807466';c.lineWidth=.044;c.stroke()
     x+=w
   }
 }
 c.restore()
 const shade=(x:number,z:number,r:number,col:string)=>{
   const grad=c.createRadialGradient(x,z,0,x,z,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent')
   c.fillStyle=grad;c.fillRect(x-r,z-r,2*r,2*r)
 }
 exterior.forEach(l=>l.forEach((p,i)=>{if(i%4===0)shade(p.x,p.z,2.67,'#ff4a0f75')}))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return {map,shade}
}

function molten(){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},power:{value:0}},vertexShader:`
 varying vec2 q;
 void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 q;
 uniform float time,power;
 void main(){
   float a=q.x*7.,b=q.y*3.-time*(.8+power*1.6);
   float v=sin(b+sin(a+b*.57))+sin(a*1.7+cos(b*.83))+cos(b*.63-a);
   float line=1.-smoothstep(.0,.32,abs(v+.3));
   float rim=smoothstep(.32,.5,abs(q.x-.5));
   vec3 col=mix(vec3(.94,.002,.001),vec3(1.,.23,.003),.47+.18*v);
   col=mix(col,vec3(1.,.83,.13),.79*line+.15*rim);
   gl_FragColor=vec4(col*(.99+.58*power),1.);
   #include <colorspace_fragment>
 }`})
}
function ribbon(g:Node,points:T.Vector3[],width:number,mat:T.Material,up=false){
 const verts:number[]=[],uv:number[]=[],faces:number[]=[]
 let length=0
 points.forEach((p,i)=>{
   const v=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)])
   if(i)length+=p.distanceTo(points[i-1])
   const tangent=up?new T.Vector3(p.z+8,0,-p.x):new T.Vector3(v.z,0,-v.x)
   tangent.normalize().multiplyScalar(width*(.5+.043*sin(i*.36)))
   for(const k of [-1,1]){
     const a=p.clone().addScaledVector(tangent,k)
     verts.push(a.x,a.y,a.z);uv.push((k+1)/2,length)
   }
   const j=i*2
   if(i)faces.push(j-2,j,j+1,j-2,j+1,j-1)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces)
 g.add(new T.Mesh(geo,mat))
}
const spillways=[-2.46,-1.57,-.46,.46,1.57,2.85]
function mountain(parent:Node,lava:T.ShaderMaterial){
 const positions:number[]=[],indices:number[]=[],colors:number[]=[]
 const rows=[[13,-.25],[12.25,1.45],[11.52,3.68],[10.78,4.62],[9.63,5.46],[8.49,6.54],[7.54,8.24],[6.62,9.3],[5.16,11.87],[4.36,12.43],[3.57,12.13],[3.22,11.28]]
 const surface=(a:number,r:number,h:number)=>{
   const d=r*(1+(.046*sin(5*a)+.032*sin(9*a+h*.4)+.021*cos(15*a))*Math.min(1,abs(a)*2))
   return new T.Vector3(d*sin(a),h+.135*sin(a*7),d*cos(a)-8)
 }
 const segments=112
 rows.forEach(([r,h],i)=>{
   const open=[.248,.242,.195,.127,0][i]||0
   for(let j=0;j<=segments;j++){
     const a=open+(tau-open*2)*j/segments
     const p=surface(a>PI?a-tau:a,r,h)
     positions.push(p.x,p.y,p.z)
     const c=new T.Color(basalt[i%basalt.length]).multiplyScalar(.96+.21*sin(a*8+h))
     colors.push(c.r,c.g,c.b)
     const k=positions.length/3-1,t=k-segments-1
     if(i&&j)indices.push(t-1,t,k,k,k-1,t-1)
   }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
 parent.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})))
 const summit=new T.Mesh(new T.CircleGeometry(3.83,64),lava)
 summit.rotation.x=-PI/2;summit.position.set(0,11.72,-8);parent.add(summit)
 for(const angle of spillways){
   const line=rows.slice().reverse().map(([r,h],k)=>surface(angle+.069*sin(k*1.62),r+.33,h+.18))
   ribbon(parent,line,abs(angle)<1?1.45:.99,lava,true)
 }
 return surface
}


function caveDragon(land:Node){
 const {x,z}=peakDragon
 const dragon=node(land,x,.02,z,'Ember Peak dragon')
 dragon.scale.setScalar(.47)
 dragon.rotation.y=.48
 contact(land,x,0,z,.97)
 for(const side of [-1,1])contact(dragon,side*.85,-.06,.32,.61)
 // Meshes share the Blender rest pose. Offset each joint around its own pivot.
 function joint(name:string,x=0,y=0,z=0){
   const pivot=node(dragon,x,y,z)
   const mesh=art(pivot,'EmberDragon'+name,-x,-y,-z)
   mesh.castShadow=false
   return pivot
 }
 joint('Body')
 const head=joint('Head',0,3.83,.18),tail=joint('Tail',0,1.48,-.27)
 const sides=[-1,1].map(s=>{
   const suffix=s<0?'L':'R'
   return {s,wing:joint('Wing'+suffix,s*.36,2.845,-.3),arm:joint('Arm'+suffix,s*.415,2.915,.025)}
 })
 let greeting=0
 return {
   greet(){greeting=1.36},
   update(player:Save,t:number,dt:number,active:boolean){
     greeting=Math.max(0,greeting-dt)
     const motion=player.settings.motion
     const distance=hypot(player.x-x,player.z-z)
     const angle=Math.atan2(player.x-x,player.z-z)-dragon.rotation.y
     // Ease back to the resting pose when the player passes behind him.
     const attention=motion&&active?(1-T.MathUtils.smoothstep(distance,4,6))*T.MathUtils.smoothstep(cos(angle),-.6,0):0
     const look=attention*T.MathUtils.clamp(angle,-.75,.75)
     const wave=motion?sin(PI*greeting/1.36)**2:0
     const breath=motion?sin(t*2.15):0
     head.rotation.y=T.MathUtils.damp(head.rotation.y,look,6,dt)
     head.rotation.x=T.MathUtils.damp(head.rotation.x,attention*.126+breath*.033+wave*.21,8,dt)
     tail.rotation.y=motion?.134*sin(t*1.41):0
     for(const {s,wing,arm} of sides){
       wing.rotation.y=s*(breath*.067-wave*.24)
       arm.rotation.x=-.044*breath-wave*.57
     }
   }
 }
}

export function emberPeak(land:Node,moon:Node){
 const streams=exterior.map(l=>l.map(p=>p.clone()))
 const rand=rng(),props=node(land),crystals=node(land),foundation=node(land),mist=node(land)
 const clouds=cloudBanks(land)
 const gift=rewardGarden(moon),board=flowBoard(land),lava=molten(),{map,shade}=pave()
 const dragon=caveDragon(land)
 const obstacles:{x:number,z:number,r:number}[]=[{...peakDragon,r:.65}]
 const ground=new T.Mesh(new T.CircleGeometry(26,192).rotateX(-PI/2),new T.MeshStandardMaterial({map,roughness:.79}))
 ground.receiveShadow=true;land.add(ground)
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=96
 const ctx=glowCanvas.getContext('2d')!,gradient=ctx.createRadialGradient(48,48,0,48,48,48)
 gradient.addColorStop(0,'#ffd56d');gradient.addColorStop(.24,'#ff632396');gradient.addColorStop(1,'#ff210000')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96)
 const halo=new T.CanvasTexture(glowCanvas)
 const lights=new T.SpriteMaterial({map:halo,transparent:true,opacity:.61,depthWrite:false,blending:T.AdditiveBlending})
 function glow(x:number,y:number,z:number,r:number){
   const sprite=new T.Sprite(lights);sprite.position.set(x,y,z);sprite.scale.setScalar(r);land.add(sprite)
 }
 function stone(x:number,y:number,z:number,r:number,h:number,depth=r){
   const m=place(y<-.5&&hypot(x,z)<29?foundation:props,rockGeo,basalt[Math.floor(rand()*basalt.length)],x,y,z,r,h,depth)
   m.rotation.set(rand()*.24,rand()*tau,rand()*.21)
 }
 function jewels(x:number,y:number,z:number,size:number){
   const p=node(crystals,x,y,z)
   for(let j=-1;j<2;j++){
     const a=place(p,jewelGeo,['+#ff450c','+#ff7315','+#ffab1a'][j+1],j*.37*size,0,j*.15*size,.29*size,(j?1.06:1.75)*size,.31*size)
     a.rotation.z=-j*.45
   }
   glow(x,y+size*.81,z,size*2.85)
   shade(x,z,2*size,'#ff5513a8')
 }
 // A solid, tapering basalt core and layered lip hold the entire landscape.
 const underside=new T.LatheGeometry([[0,-15],[6,-14],[12,-12],[18,-9],[23,-5],[25.86,-1],[26,0]].map(([r,y])=>new T.Vector2(r,y)),96)
 place(foundation,underside,basalt[2],0,0,0,1,1,1)
 for(let row=0;row<4;row++){
   const r=[25.14,22,16,8][row],h=[-1.6,-5.7,-9.6,-13][row]
   for(let i=0;i<r*1.95;i++){
     const a=tau*i/Math.ceil(r*1.95)+row*.114,d=r+rand()*1.23
     const bank=row===0&&abs(sin(a)*d)<4&&cos(a)>0
   if(!row&&!bank)obstacles.push({x:d*sin(a),z:d*cos(a),r:1.04})
     stone(d*sin(a),h,d*cos(a),1.69+rand()*.89,bank?1.29:row?2.54+rand()*1.27:1.64+rand()*1.19)
   }
 }
 batch(foundation)
 fissures(foundation,lava.uniforms.power)
 for(let i=0;i<9;i++){
   const a=tau*i/9
   stone(30*sin(a),-6-rand()*6,30*cos(a),.84,1.27)
 }
 // Floating stones are separate from the baked foundation.
 
 const surface=mountain(land,lava)
 for(let j=0;j<220;j++){
   const h=rand()*11.85,a=rand()*tau-PI
   const gap=Math.min(...spillways.map(b=>abs(a-b)))
   if(abs(a)<.33&&h<6||gap<.22)continue
   const p=surface(a,12.64-h*.67,h)
   // Reserve the full ribbon width, including its lateral meander.
   const clearance=Math.max(.31,(gap-.07)*hypot(p.x,p.z+8)-.8)
   const size=Math.min(.59+rand()*1.14,clearance)
   stone(p.x,h,p.z,size,Math.min(.73+rand()*1.27,1.6*size))
   if(j%11===1&&size>.69)plant(props,p.x,h+.64,p.z,.78,0)
 }
 for(let i=0;i<28;i++){
   const a=tau*i/28
   stone(4.29*sin(a),12.09,-8+4.29*cos(a),.62,.44+rand()*.44)
 }
 glow(0,13,-8,16)
 glow(0,12.8,-5.22,8)
 // The cutout and the chamber share the same ground. No teleport or door.
 for(const k of [-1,1]){
   for(let j=0;j<8;j++){
     stone(k*(3.46-.11*j),1.17,4.76-j*.86,1.04,2.89,1.26)
     stone(k*(2.99-.087*j),3.35,4.31-j*.76,1.09,1.36)
   }
   for(let j=0;j<4;j++)stone(k*(.45+.73*j),5.06-.143*j*j,4.42+j*.27,.87,.82,1.14)
   jewels(k*3.86,.05,k<0?5.55:6.1,.95)
   plant(props,k*4.68,.04,5.75,.87,0)
   glow(k*1.96,2,3,5.34)
   const trench=curve([[2.04*k,4.8],[1.89*k,1.1],[3.32*k,-1.9],[5.59*k,-4.2],[5.7*k,-9],[4.66*k,-12],[1.44*k,-14.13]])
   trench.forEach(p=>p.y=.075);streams.push(trench)
 }
 for(let i=0;i<46;i++){
   const a=(i/45)*(tau-1.1)+.55
   const x=8.12*sin(a),z=-8+8.12*cos(a)
   stone(x,1.93,z,1.82,3.54,1.59)
   stone(x*.76,5.21,(z+8)*.76-8,1.89,1.48)
   if(i%5===1)jewels(x*.776,0,(z+8)*.776-8,.77+rand()*.51)
 }
 orb(props,'#392332',0,6.6,-8,6.76,1.12,6.76)
 for(let i=0;i<5;i++)stone(0,5.22,1.42-i,2.51,1.19,1.73)
 for(const [r,h,c] of [[4,.16,basalt[1]],[3.67,.31,basalt[0]],[3.45,.38,basalt[2]],[3.32,.42,'#623b3d']] as const)
   place(props,new T.CylinderGeometry(r,r+.05,h,64),c,0,h/2,boardZ,1,1,1)
 for(const radius of [3.45,3.84]){
   const m=ring(props,'+#ff7923',0,.32,boardZ,radius);m.rotation.x=PI/2;m.scale.z=.88
 }
 box(props,basalt[2],0,.56,-8,4.91,.37,4.91)
 box(props,gold,0,.758,-8,4.78,.09,4.78)
 box(props,iron,0,.81,-8,4.64,.077,4.64)
 for(const l of streams){
   l.forEach(p=>p.y=.063)
   const inside=l[0].x===2.04||l[0].x===-2.04
   ribbon(land,l,inside?.57:1.61,lava)
   for(let j=1;j<l.length;j+=inside?6:3){
     const p=l[j],v=l[j+1].clone().sub(l[j-1]).normalize()
     if(onBridge(p.x,p.z))continue
     for(const k of [-1,1]){
       const d=k*(inside?.44:1.03)
       stone(p.x+d*v.z,.042,p.z-d*v.x,inside?.227:.39,.15+rand()*.22)
     }
     if(j%9===1)glow(p.x,.31,p.z,2.87)
   }
 }
 for(const [x,z] of pools){
   const pool=new T.Mesh(new T.CircleGeometry(1.61,32),lava)
   pool.rotation.x=-PI/2;pool.position.set(x,.072,z);land.add(pool)
   for(let i=0;i<15;i++)stone(x+1.6*sin(i*tau/15),0,z+1.6*cos(i*tau/15),.41,.4)
 }
 for(const {x,z,across} of bridges){
   const span=node(props,x,0,z)
   if(!across)span.rotation.y=PI/2
   for(let i=-6;i<=6;i++)box(span,i%2?'#ae5130':'#914127',i*.43,.182,0,.421,.247,3.32)
   for(const k of [-1,1]){
     box(span,iron,0,.186,k*1.63,5.72,.35,.17)
     for(const j of [-1,1])box(span,iron,2.32*j,.423,k*1.61,.24,.84,.24)
   }
 }
 function decorate(x:number,z:number,scale:number,j:number){
   const r=scale*.87
   stone(x,.07,z,r,.61*scale);shade(x,z,scale*1.66,'#140716b9')
   if(j%3===0)jewels(x,.38*scale,z,scale)
   else if(j%3===1)plant(props,x,.53*scale,z,scale*1.08,x<0?0:2)
   else stone(x,scale*.53,z,r*.78,scale*(.78+rand()*.41))
   for(let i=0;i<4;i++){
     const u=x+cos(i*2.4)*r,v=z+sin(i*2.4)*r
     if(i%2===0)stone(u,.1,v,.41*scale,.45*scale)
     else plant(props,u,.098,v,.29*scale,i%3)
   }
   obstacles.push({x,z,r:r+.21})
 }
 for(const k of [-1,1]){
   for(const [x,z] of [[3.14,24],[4,19],[15.1,13],[15.5,3],[20,-8],[7,-20.4],[2.99,-4.54]]){
     lantern(props,k*x,0,z);glow(k*x,1.35,z,3.69);shade(k*x,z,2.72,'#ff894586')
     obstacles.push({x:k*x,z,r:.65})
   }
   decorate(k*5.42,21.14,1.15,0);decorate(k*6.92,20.54,1.07,1)
   decorate(k*12.64,12.76,1.48,1);decorate(k*12.7,4.46,1.63,2)
   plant(props,k*13.1,1.21,4.43,1.39,0)
   plant(props,k*4.68,.22,12.5,1.27,k<0?1:0)
   jewels(k*5.21,0,13.16,.63)
   for(let j=0;j<3;j++){
     const x=k*(20.8-j*.1),z=8+j*2
     stone(x,.8,z,1.67,1.53)
     if(j===0)lantern(props,x,2.27,z)
     if(j===2)plant(props,x,2.07,z,1.16,0)
     obstacles.push({x,z,r:1.55})
   }
 }
 for(let i=0;i<630;i++){
   const x=rand()*50-25,z=rand()*50-25,r=.56+rand()*1.16
   if(hypot(x,z)>24.85||hypot(x,z+8)<14||abs(x)<3.95||nearLines(paths,x,z,2.26+r)||hotStone(streams,x,z,1.04+r)||obstacles.some(o=>hypot(o.x-x,o.z-z)<o.r+r+.32))continue
   decorate(x,z,r,i)
 }
 for(let i=0;i<230;i++){
   const x=rand()*50-25,z=rand()*50-25
   if(hypot(x,z)>24.85||hypot(x,z+8)<13.7||nearLines(paths,x,z,2.42)||hotStone(streams,x,z,1.05))continue
   plant(props,x,0,z,.17+rand()*.22,i)
 }
 batch(props);batch(crystals)
 props.children.forEach(o=>o.castShadow=true)
 for(const m of crystals.children as T.InstancedMesh[])m.material=(m.material as T.Material).clone()
 const sources=[[0,2.46,4],[0,4.36,-8],[0,13.55,-8]] as const
 const lamps=sources.map(([x,y,z],i)=>{
   const l=new T.PointLight(i===1?'#ffc082':'#ff5519',18,12,1.63)
   l.position.set(x,y,z);land.add(l);return l
 })
 const smoke=Array.from({length:10},(_,i)=>{
   const puff=new T.Mesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({transparent:true,opacity:.38,depthWrite:false,color:'#b34b49'}))
   mist.add(puff);return puff
 })
 const haze=new T.SpriteMaterial({map:halo,transparent:true,opacity:.42,depthWrite:false,color:'#fb773b'})
 const plumes=Array.from({length:14},()=>{const puff=new T.Sprite(haze);mist.add(puff);return puff})
 const embers=new T.InstancedMesh(rockGeo,new T.MeshBasicMaterial({color:'#ffca54'}),138)
 embers.frustumCulled=false;land.add(embers)
 const matrix=new T.Matrix4()
 let lastProgress:Progress|undefined,signature=''
 const idle:Display={board:puzzle(0),host:null,marked:-1,blocked:-1,hover:-1,fill:0,path:[],side:-1}
 return {
   canWalk(x:number,z:number){
     const d=hypot(x,z+8)
     if(d<13.55&&!(abs(x)<1.86&&z>=-2.48)&&d>5.99)return false
     if(abs(x)<2.57&&abs(z+8)<2.57)return false
     if(hotStone(streams,x,z,d<13?.62:1.14)&&!onBridge(x,z))return false
     return !obstacles.some(o=>hypot(x-o.x,z-o.z)<o.r+.21)
   },
   clouds,greet:dragon.greet,
   update(s:Save,t:number,dt:number,active:boolean,v?:Display){
     dragon.update(s,t,dt,active)
     const p=s.flow,power=p.restored
     gift(p)
     const key=p.attempt?.id+'-'+p.attempt?.moves+'-'+power
     if(!v&&(lastProgress!==p||signature!==key)){
       lastProgress=p;signature=key;idle.board=p.attempt?currentBoard(p.attempt):puzzle(0)
     }
     lamps.forEach((l,i)=>{l.visible=active;l.intensity=[31,22,82][i]*(1+power*.78+.057*sin(t*3))})
     lava.uniforms.time.value=t;lava.uniforms.power.value=power
     lights.opacity=.42+power*.35+.032*sin(t*4)
     for(const m of crystals.children as T.InstancedMesh[])(m.material as T.MeshStandardMaterial).emissiveIntensity=.33+Math.max(0,power-.21)*1.59
     embers.count=57+Math.floor(power*81)
     for(let i=0;i<embers.count;i++){
       const u=(i*.382+t*(.15+.04*sin(i)))%1
       const loc=streams[i%streams.length][(i*27)%80],top=i%3===0
       const sz=(.026+.039*(1-u))*(1+.37*power)
       matrix.makeScale(sz,sz,sz).setPosition((top?sin(i*4)*2:loc.x)+.33*sin(i+t),top?11.8+u*8:u*1.94,top?-8+cos(i)*1.6:loc.z)
       embers.setMatrixAt(i,matrix)
     }
     embers.instanceMatrix.needsUpdate=true
     smoke.forEach((s,i)=>{
       const u=(t*.102+i*.1)%1
       s.scale.setScalar(1+u*1.77)
       s.position.set(u*2+sin(2.4*i+u*3)*1.04,12.26+u*7.82,-8+cos(i))
       s.material.color.setRGB(.86-.68*u,.094+.052*u,.017+.133*u)
       s.material.opacity=.52*(1-u)
     })
     plumes.forEach((o,i)=>{
       const u=(t*.114+i/14)%1
       o.position.set(sin(i+u*3)+u*2+.16*sin(5*t+i),12.14+u*8.15,-8+cos(i))
       o.scale.setScalar((5+u*5.1)*Math.min(1,6*(1-u)))
     })
     return board(v??idle,dt)
   }
 }
}
