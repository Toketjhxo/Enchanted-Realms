import * as T from 'three';
import {roundGround,moonSteps} from './terrain';
import {art} from './atelier';
import {housePath,islands,bookPath,flowerPath,waterPath,forestPath,houses,trees,fields,benchPads,tilePads,groveGate,gardenExit,forestBridge,bookGate,flowerGate,waterGate,distance,type Point} from './data';

const {sin,cos,hypot,PI,sqrt}=Math, tau=2*PI;
const smooth=T.MathUtils.smoothstep;
function random(seed:number){
  return ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}

function meadowPath(x:number,z:number,zone:number){
  const h=houses[zone];
  const a=T.MathUtils.clamp((h.z+3-z)/(h.z+3),0,1);
  const trail=hypot(x-h.x*(1-a)+sin(a*tau)*1.78,z-(h.z+3)*(1-a));
  const approach=zone===0?hypot(x+.62*sin(z*.58),Math.min(0,z),Math.max(0,z-10)):
    hypot(zone===1?-.61*x-z*.81+1.91*sin(.365*z):.69*x-z*.8+sin(.48*z),Math.min(0,z),Math.max(0,z-12));
  const edge=hypot(x,z)-(zone===0?2.16:2.86);
  return Math.min(trail*.74,approach,edge+.984)+.105*sin(x*3.13+z*2.7)+.073*cos(3.76*z);
}
export function streamX(z:number,zone:number){
  return (zone===1?-19:19)+1.55*sin((z+12)*.429);
}
function pond(x:number,z:number,zone:number){
  const pool=hypot((x-(zone===1?-19:19))*.78,z+12+.61*sin(x*.69));
  const brook=2.878+.18*cos(z*1.25)+hypot(x-streamX(z,zone),Math.max(0,z+12));
  return Math.min(pool,brook);
}
const roots=trees.filter(t=>pond(t.x,t.z,1)<6);
const paving=islands.slice(1).flatMap(a=>housePath(a.i));
function onTrail(x:number,z:number,r:number){
  return paving.some(p=>(p.x-x)**2+(p.z-z)**2<r*r);
}
// All navigation and distance checks remain in XZ. Flatten landmarks and construction routes.
export function elevation(x:number,z:number,zone:number){
  if(zone===2||zone>=4)return 0;
  const r=hypot(x,z);
  if(zone===0||r>=31.8)return 0;
  const q=houses[zone],gate=zone===1?groveGate:gardenExit;
  const blend=smooth(r,3.8,9)*smooth(hypot(x-q.x,z-q.z),4.3,9)*smooth(hypot(x-gate.x,z-gate.z),2,7);
  const d=pond(x,z,zone);
  const bank=smooth(d,4.2,6.8);
  let island=0;
  if(zone===1&&d<7)for(const t of roots){
    island=Math.max(island,1-smooth(hypot(t.x-x,t.z-z),.681,1.719));
  }
  const hill=.36+.31*sin(.32*x+.7*cos(.26*z))+.26*cos(.36*z-.3*sin(x))+.11*sin(.63*z+.51*x);
  return (1-smooth(r,29,31.8))*blend*(Math.max(.035,hill)*bank+(.33*island-.201)*(1-bank));
}

function turf(lunar:boolean){
  const rand=random(483),canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#f6f6f6';ctx.fillRect(0,0,768,768);
  for(let i=0;i<9600;i++){
    ctx.save();
    ctx.translate(8+rand()*752,8+rand()*752);ctx.rotate(rand()*tau);
    const r=rand()**3*6+.86;
    ctx.fillStyle=rand()<.52?'#ffffff':'rgba(115,89,85,.12)';
    ctx.beginPath();
    if(lunar&&i%7===0){
      ctx.moveTo(-r,0);ctx.lineTo(0,r*1.6);ctx.lineTo(r,0);ctx.lineTo(0,-r*1.6);
    }else ctx.ellipse(0,0,r,.51*r,0,0,tau);
    ctx.fill();ctx.restore();
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.set(14,14);
  tex.anisotropy=4;
  return tex;
}
export function ground(zone:number){
  const moon=zone===0;
  const radius=islands[zone].radius;
  const geo=roundGround(radius,moon?moonSteps:144);
  const canopy=new Map<number,typeof trees>();
  if(zone===1)for(const tree of trees){
    for(let i=Math.floor((tree.x-2.38)/4);i<=Math.floor((tree.x+2.38)/4);i++)
      for(let j=Math.floor((tree.z-2.38)/4);j<=Math.floor((tree.z+2.38)/4);j++){
        const key=i+32*j;
        if(!canopy.has(key))canopy.set(key,[]);
        canopy.get(key)!.push(tree);
      }
  }
  const pos=geo.attributes.position,colors=[],c=new T.Color();
  const grass=[0x88c8a9,0x89c957,0,0xa7d85c][zone];
  const dry=[0xffd49f,0xecc07a,0,0xffcf85][zone];
  const mix=new T.Color(moon?'#cca3d7':'#cedf63'),sand=new T.Color(dry);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    const n=sin(x*.71+sin(.52*z))*cos(.59*z)+.48*cos(1.11*z+.72*x)+.12*sin(2.93*x+2.58*z);
    const path=meadowPath(x,z,zone);
    const y=elevation(x,z,zone)+(-.016+n*.019)*smooth(radius-hypot(x,z),0,1);
    c.set(grass).lerp(mix,.36+.28*n);
    const edge=smooth(path,.77,1.46);
    if(moon){
      const rock=smooth(hypot(x,z)+3*n,4,13);
      c.lerp(new T.Color('#e3b2ac'),rock*.88);
    }else{
      const d=pond(x,z,zone);
      c.lerp(sand,(1-smooth(d,4.14,5.75))*smooth(-y,-.19,-.038));
      c.lerp(new T.Color('#2bb1b7'),(1-smooth(d,3.4,4.7))*smooth(-y,.066,.19));
    }
    const house=houses[zone];
    const ao=smooth(hypot(x-house.x,z-house.z),1.69,3.54)*smooth(hypot(x,z),moon?.83:1.55,moon?1.83:2.73);
    c.lerp(sand,1-edge).multiplyScalar((.96+.073*n+.024*sin(x*23+z*15))*(.54+.46*ao));
    const nearby=canopy.get(Math.floor(x/4)+32*Math.floor(z/4));
    if(nearby)for(const tree of nearby)c.multiplyScalar(.43+.57*smooth(hypot(x-tree.x,z-tree.z),.43,2.38));
    pos.setY(i,y);
    colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const floor=new T.Mesh(geo,new T.MeshStandardMaterial({map:turf(moon),vertexColors:true,roughness:.96}));
  floor.receiveShadow=true;
  return floor;
}

export function gardens(g:T.Object3D,door:T.Object3D,zone:number){
  const moon=zone===0,forest=zone===1,sea=zone===2;
  const rand=random(71832+zone);
  function put(name:string,x:number,z:number,s=1,y=0,angle=0){
    const m=art(g,name,x,elevation(x,z,zone)+y,z,s);
    m.rotation.y=angle;
    return m;
  }
  const home=houses[zone];
  put('House'+zone,home.x,home.z);
  door.clear();
  door.position.set(home.x-.826,sea?.119:0,home.z+[2.139,2.25,3.39,2.281][zone]+.035);
  art(door,'Door'+zone);
  for(const k of [-1,1]){
    put('Post',home.x+(sea?2.42:1.946)*k,home.z+(sea?2.31:1.799),sea?.78:.87,sea?.185:0);
    if(!sea){
      for(let i=0;i<4;i++)put('Shrub'+(moon?1:0),home.x+k*(2.395+.124*sin(i)),home.z+.981-i*.693,.66+rand()*.41,0,i);
      for(let i=0;i<6;i++)put('Bells'+(i%3),home.x+k*(1.12+rand()*1.081),home.z+2.69+rand()*.71,.76+rand()*.332,0,i);
    }
  }
  if(moon){
    for(const k of [-1,1]){
      for(let j=0;j<5;j++){
        const x=k*(2.18+.457*j),z=2.83+.285*sin(j*2.39);
        if(onTrail(x,z,1.201))continue;
        put('Bells'+(j%3),x,z,.61+.12*j,0,j);
      }
    }
    // A bordered observatory garden frames the assembly pad.
    for(const k of [-1,1]){
      put('Post',k*2.756,k===1?.37:-1.17,.566);
      for(let j=0;j<7;j++){
        const a=.34+j*.317;
        const x=k*3.04*sin(a),z=-3.04*cos(a);
        if(onTrail(x,z,1.49))continue;
        put('Shrub'+(j%3===0?2:1),x,z,.624+.283*rand(),0,j);
        put('Bells'+[0,2,1][j%3],x*1.109,z+.393,.673,0,j);
      }
    }
  }
  if(forest)for(const t of trees){
    const scale=.798+t.r*.428;
    const type=rand()<.24?'Fir':'Orchard'+(rand()<.68?0:1);
    put(type,t.x,t.z,scale,-.054,rand()*tau);
    for(let i=0;i<3;i++){
      const a=rand()*tau;
      put(i===0?'Toadstools':'Shrub0',t.x+.85*sin(a),t.z+.85*cos(a),.389+rand()*.439,-.046,a);
    }
  }
  // Keep the lagoon clear around the tile pedestals.
  if(sea){
    for(let j=0;j<85;j++){
      const a=j*2.4,r=7+rand()*24;
      const x=sin(a)*r,z=cos(a)*r;
      if(distance(home,{x,z})<4.4||tilePads.some(p=>distance(p,{x,z})<1.38))continue;
      put('Stone3',x,z,1,-.035,a).scale.set(1.05,.34,1);
      put('Stone3',x+.019,z,1,.031,a).scale.set(.991,.254,.92);

    }
    put('FirSnow',home.x-2.552,home.z+1.543,.496,.09);
    return;
  }
  const avoid:Point[]=moon?[forestBridge,bookGate,flowerGate,waterGate]:[forest?groveGate:gardenExit];
  const pads=zone===3?benchPads:fields[zone];
  if(!moon){
    const x=forest?-19:19;
    for(let j=0;j<29;j++){
      const a=tau*j/29,dx=x+6.01*sin(a),z=-12+4.62*cos(a)-.61*sin(dx*.69);
      if(pond(dx,z,zone)>4.34)put(j%3?'Stone0':'Grass1',dx,z,.62+rand()*.52,0,a);
    }
  }
  if(!moon){
    for(let i=0;i<18;i++){
      const a=i*2.39,x=(forest?-19:19)+3.6*sin(a)*cos(i),z=-12+3.03*cos(a);
      if(pads.some(p=>distance(p,{x,z})<1.38)||elevation(x,z,zone)>-.147)continue;
      if(i%3===0)art(g,'Lotus',x,-.081,z,.797).rotation.y=a;
      else{
        const lily=art(g,'Stone4',x,-.066,z);
        lily.rotation.y=a;
        lily.scale.set(.53,.049,.595);
      }
    }
    for(let j=0;j<20;j++){
      const z=-16-j*.51;
      const x=streamX(z,zone)+(j%2?1:-1)*1.71;
      if(pads.every(p=>distance(p,{x,z})>1.16))put(j%3?'Grass1':'Stone0',x,z,.88,0,j);
    }
  }
  const count=moon?1410:forest?2090:2330;
  for(let i=0;i<count;i++){
    const a=i*2.39996+rand()*.21,r=31.8*sqrt(rand());
    const x=sin(a)*r,z=cos(a)*r,p={x,z};
    if(distance(p,home)<3.17||meadowPath(x,z,zone)<1.279||avoid.some(q=>distance(q,p)<1.8))continue;
    if(!moon&&pond(x,z,zone)<4.9)continue;
    if(pads.some(q=>distance(q,p)<.96)||moon&&onTrail(x,z,1.374))continue;
    const patch=sin(.81*x)+cos(z*1.274)+.62*cos(.83*z+.317*x);
    const h=.463+.635*rand();
    let species='Grass'+(moon?1+(i%2):0);
    if(i%13===1)species='Stone'+(moon?1:0);
    else if(i%21===2)species=moon?'Bells3':i%2?'Toadstools':'Twig';
    else if(patch>1.31&&i%4===1)species='Shrub'+(moon?1+i%3%2:0);
    else if(patch>(zone===3?-.245:.92)||i%11===2)species='Bells'+Math.floor(2.49+1.21*sin(.61*x)+1.21*cos(z*.43));
    put(species,x,z,h,-.024,a);
  }
}

// A single UV-aligned occlusion layer conforms to slopes.
// Stamped before merging so every plant has its own soft base shadow.
export function groundShade(group:T.Object3D,floor:ReturnType<typeof ground>){
  if(floor.material.aoMap)return;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='white';ctx.fillRect(0,0,1536,1536);
  ctx.translate(768,768);ctx.scale(16,16);
  const brush=ctx.createRadialGradient(0,0,0,0,0,1);
  brush.addColorStop(0,'rgba(0,0,0,.49)');
  brush.addColorStop(.52,'rgba(0,0,0,.21)');
  brush.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=brush;
  for(const node of group.children){
    const {x,z}=node.position;
    const r=node.scale.x*(node.name.startsWith('House')?3.48:node.name.startsWith('Grass')?.29:
      node.name.startsWith('Bells')?.496:/Fir|Orchard|Horizon/.test(node.name)?2.23:
      /Stone|Shrub/.test(node.name)?.94:.635);
    ctx.save();ctx.translate(x,z);ctx.scale(r,r);
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.channel=0;
  floor.material.aoMap=map;
  floor.material.aoMapIntensity=1;
  floor.material.needsUpdate=true;
}
