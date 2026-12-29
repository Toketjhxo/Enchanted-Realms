import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const {sin,cos,PI,abs,pow,sqrt,exp,max,min}=Math, tau=2*PI,V=T.Vector3;
function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
// Compensate for the amber sun and peach ground bounce in the game world.
const fill=new T.Color(1,1.15,1.34);
function mat(color,roughness=.65,metalness=0){
 const material=new T.MeshStandardMaterial({color,roughness,metalness});
 material.color.multiply(fill);
 return material
}
function mesh(p,g,m,x=0,y=0,z=0){const a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);a.receiveShadow=true;return a}
function oval(p,m,x,y,z,w,h,d){
 const a=mesh(p,new T.SphereGeometry(1,20,14),m,x,y,z);a.scale.set(w,h,d);return a
}
function box(p,m,x,y,z,w,h,d,r){return mesh(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)}
function ring(p,m,x,y,z,r,b,k=1){const a=mesh(p,new T.TorusGeometry(r,b,10,44),m,x,y,z);a.rotation.x=PI/2;a.scale.y=k;return a}
function lathe(p,m,points,y=0,z=0,depth=1){
 const coords=new T.SplineCurve(points.map(([r,h])=>new T.Vector2(r,h))).getPoints(max(14,points.length*2));
 const a=mesh(p,new T.LatheGeometry(coords,24),m,0,y,z);a.scale.z=depth;return a
}
function tube(p,m,points,r){
 let curve=new T.CatmullRomCurve3(points.map(q=>new V(...q)));
 return mesh(p,new T.TubeGeometry(curve,min(56,max(10,points.length*2)),r,7),m)
}
function grid(p,m,n,h,fn){
 let pos=[],uv=[],ix=[];
 for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/h,a=pos.length/3, [x,y,z,s=u,t=v]=fn(u,v);pos.push(x,y,z);uv.push(s,t);
  if(i<n&&j<h)ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 return mesh(p,g,m)
}
const white=mat(0xffefd7,.45),ivory=mat(0xffebce),teal=mat(0x235256,.52),dark=mat(0x153844),mint=mat(0x75b9ab),gold=mat(0xe59a33,.33,.41),honey=mat(0xffbd4e,.34,.25),leather=mat(0x5c423c),pink=mat(0xf97566);
// The collar, neck and head share the same rigid shoulder transform.
function attachHead(torso,collarHeight,center,z,radius,material,pitch=0,tilt=0){
 const socket=group(torso,0,collarHeight-torso.position.y,0);
 socket.name='Neck';
 const bridge=lathe(socket,material,[[0,-.132],[radius*1.14,-.111],[radius,-.011],[radius*1.04,.102],[radius*1.29,.168],[0,.218]]);
 bridge.name='Throat';
 const head=group(socket,0,center-collarHeight,z);
 head.rotation.set(pitch,0,tilt);head.name='Head';
 return head
}
/** @returns {[T.CanvasTexture, CanvasRenderingContext2D]} */
function canvasTex(n){
 const c=document.createElement('canvas');
 c.width=c.height=n;
 const ctx=c.getContext('2d');
 if(!ctx)throw new Error('Cannot draw character textures');
 const tx=new T.CanvasTexture(c);
 tx.colorSpace=T.SRGBColorSpace;
 return [tx,ctx]
}
function gauss(x,y,w,h){return exp(-((x/w)**2+(y/h)**2))}
function star(p,x,y,z,r){
 const path=new T.Shape();
 for(let i=0;i<10;i++){let a=PI*.5+i*PI/5,R=i%2?r*.55:r;path[i?'lineTo':'moveTo'](cos(a)*R,sin(a)*R)}
 path.closePath();
 return mesh(p,new T.ExtrudeGeometry(path,{depth:r*.17,bevelSegments:4,bevelSize:r*.1,bevelThickness:r*.12}),honey,x,y,z)
}

function limb(p,profile,m,which){
 // Continuous cloth with two smoothly blended bone influences across each joint.
 const a=lathe(p,m,profile);a.frustumCulled=false;
 const attr=a.geometry.attributes.position,rest=attr.array.slice(),vec=new V(),copy=new V();
 let prevX,prevZ;
 const bend=new T.Quaternion(),joint=new T.Euler();
 a.userData.bend=(angle,side=0)=>{
  if(angle===prevX&&side===prevZ)return;
  prevX=angle;prevZ=side;bend.setFromEuler(joint.set(angle,0,side,'ZXY'));
  for(let i=0;i<attr.count;i++){
   vec.fromArray(rest,3*i);
   let k=max(0,min(1,(which-vec.y+.119)/.238));k=k*k*(3-2*k);
   copy.copy(vec);copy.y-=which;copy.applyQuaternion(bend);copy.y+=which;
   vec.lerp(copy,k);attr.setXYZ(i,vec.x,vec.y,vec.z)
  }
  attr.needsUpdate=true;a.geometry.computeVertexNormals()
 };
 return a
}

function tint(o,fn){
 const pos=o.geometry.attributes.position,uv=o.geometry.attributes.uv,cols=[];
 for(let i=0;i<pos.count;i++)cols.push(...fn(uv.getX(i),uv.getY(i),pos.getX(i),pos.getY(i),pos.getZ(i)).toArray());
 o.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));return o
}

const signs=[-1,1],smooth=T.MathUtils.smoothstep,blend=T.MathUtils.lerp;
/** @param {((u:number,v:number)=>number) | null} [fn] */
function sweep(p,m,points,widths,depth=1,n=22,l=16,fn=null){
 const curve=new T.CatmullRomCurve3(points.map(q=>new V(...q)));
 const diam=new T.SplineCurve(widths.map((w,i)=>new T.Vector2(i,w)));
 const frames=curve.computeFrenetFrames(n,false);
 const t=curve.getTangent(0),start=abs(t.z)>.98?new V(1,0,0):new V(-t.y,t.x,0).normalize();
 const off=Math.atan2(start.dot(frames.binormals[0]),start.dot(frames.normals[0]));
 return grid(p,m,l,n,(u,v)=>{
  const a=tau*u+off,j=Math.round(v*n),at=curve.getPointAt(v),w=max(.0001,diam.getPoint(v).y)*(fn?fn(u,v):1);
  return at.addScaledVector(frames.normals[j],w*cos(a)).addScaledVector(frames.binormals[j],w*depth*sin(a)).toArray()
 })
}
function petal(p,x,y,z,r,color=cream){
 const f=group(p,x,y,z);
 for(let i=0;i<10;i++){
  const a=tau*i/10;
  oval(f,color,sin(a)*r*.60,cos(a)*r*.6,0,r*.197,r*.44,r*.128).rotation.z=-a;
 }
 oval(f,sun,0,0,r*.08,r*.341,r*.34,r*.245);return f
}
const cream=mat(0xffefd7),sun=mat(0xffb636),thread=mat(0xe5ac55,.56,.14),sole=mat(0x482b24),cognac=mat(0x8c4c2b),rose=mat(0xc55146),leaves=mat(0x577239);
function grain(){
 const [texture,ctx]=canvasTex(256);texture.colorSpace=T.NoColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;
 const a=ctx.createImageData(256,256);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  let val=174+29*cos(i*PI*.5)+17*sin(j*PI*.5+i*PI*.25)+29*(1+sin(i*77+j*118.7));
  a.data.set([val,val,val,255],4*(256*j+i))
 }
 ctx.putImageData(a,0,0);texture.repeat.set(5,3);texture.anisotropy=4;return texture
}
const clothTex=grain();
function fabric(hex){let a=mat(hex,.93);a.bumpMap=clothTex;a.map=clothTex;a.color.multiplyScalar(1.14);a.bumpScale=.0018;a.side=T.DoubleSide;return a}
function jewel(p,x,y,z,r,points=5,m=thread){
 const g=new T.BufferGeometry(),pts=[],idx=[];
 pts.push(0,0,r*.39);
 for(let j=0;j<2*points;j++){
  const a=PI*.5+j*PI/points,k=r*(j%2?.51:1);
  pts.push(k*cos(a),k*sin(a),0);idx.push(0,1+j,1+(j+1)%(points*2))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);
 const o=mesh(p,g.toNonIndexed(),m,x,y,z);o.geometry.computeVertexNormals();return o
}
function line(p,m,points,r=.006){return tube(p,m,points,r)}
function embroidery(p,x,y,z,r,flip=1){
 const g=group(p,x,y,z);g.scale.setScalar(r);g.scale.x*=flip;
 line(g,thread,[[0,0,0],[.15,.22,0],[.07,.54,0],[-.09,.77,0],[-.07,1,0]],.017);
 for(const [a,b,d] of [[.12,.23,1],[.14,.36,-1],[.06,.59,1],[-.065,.72,-1]]){
  oval(g,thread,a+d*.085,b+.074,0,.048,.125,.02).rotation.z=-d*.77;
 }
 jewel(g,-.08,1.02,0,.16,7);return g
}
function ink(n=512){
 const [tx,k]=canvasTex(n);tx.anisotropy=4;
 const dot=(x,y,w,h,col,rot=0)=>{k.beginPath();k.ellipse(x,y,w,h,rot,0,tau);k.fillStyle=col;k.fill()};
 function glow(x,y,w,h,col,end=col.slice(0,7)+'00'){
  k.save();k.translate(x,y);k.scale(w,h);const g=k.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,end);k.fillStyle=g;k.fillRect(-1,-1,2,2);k.restore()
 }
 function path(x,y,...arr){k.beginPath();k.moveTo(x,y);for(const [a,b,c,d,e,f] of arr)k.bezierCurveTo(a,b,c,d,e,f)}
 function fill(col){k.fillStyle=col;k.fill()}
 function stroke(col,w){k.strokeStyle=col;k.lineWidth=w;k.lineCap='round';k.stroke()}
 return {tx,k,dot,glow,path,fill,stroke}
}
function eyes(pen,x,y,r,s,blink,look,opt){
 const {k,dot,glow,path,fill,stroke}=pen,h=1-blink;
 k.save();k.translate(s*x,y);k.scale(s*r,r*(opt.tall||1));
 glow(0,.27,1.44,1.31,'#63241668');
 const upper=1.536*h-.225,lower=-.654*h-.225;
 path(-.99,-.24,[-.975,upper,.78,upper+.21*h,.98,-.14],[.78,lower,-.975,lower,-.99,-.24]);
 k.save();k.clip();fill('#fff5e8');
 const center=-.047+look*s;
 dot(center,.084,.637,.817,'#301d20');dot(center,.07,.585,.774,opt.blue?'#284c79':'#784024');
 glow(center,-.36,.71,.67,opt.blue?'#70b5e3':'#dd8b48');dot(center,.127,.376,.469,opt.blue?'#142d53':'#2c1a17');
 const shade=k.createLinearGradient(0,.95,0,-.17);shade.addColorStop(0,'#2e1615c9');shade.addColorStop(1,'#25111300');
 k.fillStyle=shade;k.fillRect(-1,-1,2,2);
 dot(center-.215*s,.41,.115,.138,'#fffdf4');dot(center+.255*s,-.14,.047,.05,'#fff4d8');
 k.restore();
 path(-.99,-.24,[-.975,upper,.78,upper+.21*h,.98,-.14],[.69,.84*h-.235,-.88,1.14*h-.235,-.99,-.24]);fill('#452322');
 path(-.99,-.24,[-.975,upper,.78,upper+.21*h,.98,-.14]);stroke('#452322',.06+.035*blink);
 if(opt.lash)for(let i=0;i<2;i++){
  const b=h*(.5-i*.255)-.17;
  path(.80+i*.09,b,[1,b,1.07,b+.047,1.19-i*.015,b+.208],[1.17,b+.012,1.08,b-.13,.85,b-.125]);fill('#482324')
 }
 if(opt.brow){
  const a=opt.high||1.25;
  path(-.77,a,[ -.56,a+.387,.5,a+.451,.822,a-.13],[.193,a-.027,-.51,a-.12,-.74,a-.064]);fill(opt.brow);
 }
 k.restore()
}
function smile(pen,x,y,r,tooth=false){
 const {k,dot,path,fill,stroke}=pen;
 k.save();k.translate(x,y);k.scale(r,r);
 path(-1,.11,[-.67,-.022,.64,-.03,1,.11],[.78,-1.092,-.69,-1.086,-1,.11]);
 fill('#792821');stroke('#57241e',.093);k.save();k.clip();
 dot(0,-.768,.714,.376,'#fb8170');if(tooth)dot(0,.088,.82,.238,'#fff5dc');k.restore();k.restore()
}
function stepLeg(parent,s,x,hip,ankle,length,stride){
 const thigh=group(parent,x*s,hip,0),shin=group(thigh,0,-length*.5,0),foot=group(shin,0,-length*.5,0);
 function update(f,m,bob){
  const u=(f+(s<0?.5:0))%1,D=.54,v=max(0,(u-D)/(1-D)),swing=sin(PI*v)**2;
  const z=m*stride*(u<D?1-2*u/D:-1+2*v-sin(tau*v)/(PI*D));
  const roll=m*(.32*exp(-(((u-.68)/.092)**2))-.127*exp(-(((u-.934)/.047)**2)))*sin(PI*v);
  const y=ankle+m*stride*.48*swing+ankle*(cos(roll)-1)+(roll>0?.236:-.107)*sin(roll);
  const dy=hip+bob-y,L=length/2,d=min(length,sqrt(z*z+dy*dy));
  const knee=2*Math.acos(min(1,d/length));
  thigh.rotation.x=-Math.atan2(z,dy)-knee/2;shin.rotation.x=knee;foot.rotation.x=roll-thigh.rotation.x-knee;
  foot.rotation.y=s*.081;thigh.position.x=x*s-parent.position.x*.66;

  return knee
 }
 return {thigh,shin,foot,update}
}
// Short directional fibers on cloth and fur, independent of the expression map.
function texturePattern(type){
 const [tx,k]=canvasTex(512);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;
 let seed=21741;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 if(type==='wool'){
  k.fillStyle='#ada29f';k.fillRect(0,0,512,512);k.lineCap='round';
  /** @type {Array<[number,string,number]>} */
  const stitches=[[9,'#a89f9d',0],[7,'#ebded5',0],[4,'#fffaef',-1]];
  for(let y=-1;y<33;y++)for(let x=-1;x<33;x++)for(let s of [-1,1]){
   const a=x*16,b=y*16;
   for(const [w,col,d] of stitches){
    k.beginPath();k.moveTo(a+s*6+d,b-8);k.quadraticCurveTo(a+s*7+d,b,a+s*1.1+d,b+6);k.strokeStyle=col;k.lineWidth=w;k.stroke()
   }
  }
 }else{
  k.fillStyle='#f0ecea';k.fillRect(0,0,512,512);
  for(let i=0;i<38000;i++){
   const x=random()*512,y=random()*512,len=(type==='hair'?37:10)*(1+random()),d=(random()-.5)*len*(type==='hair'?.04:.41)+sin(x*.054+y*.018)*len*.146;
   k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+d*.34,y+len*.48,x+d,y+len);k.lineWidth=.48+random()*.97;
   k.strokeStyle=random()<.63?'#ffffffba':'#59323248';k.stroke()
  }
 }
 tx.needsUpdate=true;return tx
}
const woolMap=texturePattern('wool'),furMap=texturePattern('fur'),hairMap=texturePattern('hair');
function finishFabric(material,map,x,y,strength=1){
 const surface=map.clone();surface.repeat.set(x,y);surface.needsUpdate=true;
 material.map=surface;material.bumpMap=surface;material.bumpScale=.0038*strength;
 material.color.multiplyScalar(1.19);return material
}
function fluff(obj,len=0.024,count=8000){
 // Scatter small tapered tufts using the local coat color and normal.
 const {position:p,normal:n,color:c}=obj.geometry.attributes;
 const idx=obj.geometry.index.array;
 const pts=[],ns=[],col=[],em=new V(),norm=new V(),t=new V(),w=new V(),vec=new V(),cl=new T.Color(),co=new T.Color();
 let seed=193;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<count;i++){
  const j=3*Math.floor(rand()*idx.length/3);let a=rand(),b=rand();if(a+b>1){a=1-a;b=1-b}
  em.set(0,0,0);norm.set(0,0,0);cl.setRGB(0,0,0);
  for(let k=0;k<3;k++){
   const l=idx[j+k],r=[a,b,1-a-b][k];
   em.addScaledVector(vec.fromBufferAttribute(p,l),r);norm.addScaledVector(vec.fromBufferAttribute(n,l),r);
   if(c)cl.add(co.fromBufferAttribute(c,l).multiplyScalar(r))
  }
  if(!c)cl.copy(obj.material.color);
  norm.normalize();t.set((rand()-.5)*.8,-1,(rand()-.5)*.8).addScaledVector(norm,.68+rand()*.21).normalize();
  if(norm.dot(t)<.06)t.addScaledVector(norm,.42);
  w.crossVectors(norm,t).normalize().multiplyScalar(.00076+rand()*.00085);t.multiplyScalar(len*(.35+rand()*.76));
  cl.multiplyScalar(.954+rand()*.271);
  for(let v=0;v<3;v++){
   vec.copy(em);if(v===2)vec.add(t);else vec.addScaledVector(w,v?1:-1).addScaledVector(norm,-.001);
   pts.push(...vec.toArray());ns.push(...norm.toArray());col.push(...cl.toArray())
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data] of Object.entries({position:pts,normal:ns,color:col}))g.setAttribute(key,new T.Float32BufferAttribute(data,3));
 let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')};
 let tuft=mesh(obj,g,m);tuft.castShadow=false
}

function twinBuns(portrait,brown,rootColor,lightBrown){
 const soft=T.MathUtils.smoothstep,bunRoots=[];
const chestnut=mat(0xffffff,.59);chestnut.vertexColors=true;
function strand(val){return val<0?brown.clone().lerp(rootColor,min(1,-val)):brown.clone().lerp(lightBrown,min(1,val))}
function flow(a,t){return 12*t+6*abs(sin(a))*sin(t)+1.2*cos(a)}
function hairline(a){
 const d=abs(a);
 return .92+.12*soft(d,.2,.77)+.52*soft(d,.67,1.28)+.18*gauss(d-1.11,0,.112,1)+.98*soft(d,1.32,2.77)
}
function scalp(a,t,pad=0){
 const f=flow(a,t),k=sin(t),side=sin(a)*k;
 const part=.011*exp(-((side/.065)**2));
 const r=pad+.005*cos(f)*k-.003*cos(2*f)*k-part;
 return [(.612+r)*pow(max(0,k),.84)*sin(a),(.60+r)*cos(t)+.003,(.581+r)*pow(max(0,k),.89)*cos(a)-.039]
}
tint(grid(portrait,chestnut,96,44,(u,v)=>{
 const a=tau*(u-.5),b=hairline(a);
 const t=v<.055?b-.025+.025*sin(PI*v/.11):b*(1-(v-.055)/.945);
 return scalp(a,t,-.096*(1-soft(v,0,.06)))
}),(u,v,x,y,z)=>{
 const a=tau*(u-.5),t=hairline(a)*(1-v);
 return strand(-.34+.23*y+.135*cos(flow(a,t))-.45*exp(-((x/.036)**2))-.27*(1-soft(v,0,.16)))
});
// Tapered locks laid along the forehead. Each tip rounds back into the hairline.
for(const [start,end,w,length,arc,shade] of [
 [-.47,-.95,.265,1.195,.044,-.08],[.425,.864,.248,1.197,.039,-.04],
 [.043,.383,.333,1.127,.059,.08],[-.206,-.024,.211,1.122,.048,.02]
]){
 const geo=grid(portrait,chestnut,24,28,(u,v)=>{
  const f=1-v,d=u*2-1;
  const tip=soft(f,.71,1),t=.19+(length-.19)*f-.037*tip*d*d;
  const angle=start+(end-start)*pow(f,1.64)+w*d*(1.17-.12*f-.85*tip);
  const height=arc*sin(PI*f*.9)*sqrt(max(0,1-d*d))+.018-.066*pow(d,6)-.052*pow(1-f,5)-.049*pow(f,14);
  return scalp(angle,t,height)
 });
 tint(geo,(u,v)=>strand(shade+.136*sin(u*PI)+.028*cos(7*PI*u)-.6*pow(2*u-1,4)-.4*pow(1-v,10)));
}
// The gathered hair wraps around a tilted axis, with wide soft folds.
for(const s of [-1,1]){
 const pivot=group(portrait,.424*s,.365,-.147);
 const bun=group(pivot,.088*s,.078,-.027);
 bun.rotation.z=-s*.80;bun.rotation.x=-.30;
 bunRoots.push({s,pivot});
 tint(grid(bun,chestnut,120,88,(u,v)=>{
  const a=tau*(u-.5),b=PI*(v-.5),k=cos(b);
  const phi=3.7*PI*sin(b)+1.84*sin(a+.44)*k+1.18*cos(a)*k;
  const fold=pow(.5+.5*cos(phi),3);
  const r=.248+.009*cos(3*a+1.5*b)*k-.013*fold*k+.003*sin(2*phi)*k;
  return [r*cos(b)*sin(a),.237*sin(b),r*cos(b)*cos(a)]
 }),(u,v,x,y,z)=>{
  const a=tau*(u-.5),b=PI*(v-.5),k=cos(b);
  const phi=3.7*PI*sin(b)+(1.84*sin(a+.44)+1.18*cos(a))*k;
  return strand(.095-.55*pow(.5+.5*cos(phi),3)*k+.04*cos(4*phi)*k-.44*(1-soft(v,.14,.48)))
 });
}

return bunRoots;
}
export {T,PI,tau,sin,cos,exp,pow,max,min,abs,sqrt,group,mat,oval,box,ring,lathe,grid,white,ivory,teal,dark,mint,gold,honey,leather,pink,attachHead,canvasTex,gauss,star,limb,tint,twinBuns,V,mesh,signs,smooth,sweep,petal,cream,sun,thread,sole,cognac,rose,fabric,jewel,line,embroidery,ink,eyes,smile,stepLeg,hairMap,finishFabric,blend,leaves,clothTex,woolMap,furMap,fluff};

// Solid colors and pattern maps are shared by all characters. Free only the
// outgoing outfit's individual materials, texture instances and geometry.
const sharedMaterials=new Set([white,ivory,teal,dark,mint,gold,honey,leather,pink,cream,sun,thread,sole,cognac,rose,leaves]);
export function release(root){
 const materials=new Set(),textures=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  o.geometry.dispose();
  if(!sharedMaterials.has(o.material))materials.add(o.material);
 });
 for(const material of materials){
  for(const map of [material.map,material.bumpMap])if(map&&map!==clothTex)textures.add(map);
  material.dispose();
 }
 for(const map of textures)map.dispose();
 root.clear();
}
