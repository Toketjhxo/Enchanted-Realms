import {duskspire,duskFloor,duskBlocks} from './duskArt'
import {emberPeak,emberHeight} from './ember'
import type {Display} from './flowBoard'
import {canStand} from './ranch';
import {amberMesa,ranchFloor,desertBlocks} from './mesaLand';
import {cloudsong,cloudFloor,cloudObstacles} from './cloudsong';
import {roots,extras,distant,outerProps} from './skylands';

import {art,breeze,butterflies,contact,gardenCulling} from './atelier';
import {ground,gardens,elevation,groundShade} from './gardens';
import {waters} from './water';
import {wanderers,villagers} from './wander';
import {woven,housePath,names,rainbow,localFromMoon,landing,edge,bridgeHeight} from './data';
import {library} from './library';
import {appearance,explorer,guideFor,type Character} from './characters';
import {storyFloor,entranceBook} from './stairs';
import {crossing,sceneryDetail,batch} from './scenery';
import {islands,localToMoon,stepAcross,deckY} from './data';
import {bookOpen,bookPath,flowerPath,bloomOpen,pippa,supplies,material} from './data';
import { forestPath, waterPath, powered, isPickup,houses, region, walter, fox, blockType, trees, total } from './data';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { distance, seq, shapes, spots, tint, type Save, type Spot } from './data';
type G = T.Object3D;
const tau = Math.PI * 2,
  cream = '#fff0ce',
  wood = '#a3654d',
  bark = '#784b49',
  gold = '#edb661',
  mint = '#76bbb0',
  rose = '#e69796',
  lilac = '#ada0d2',
  leaf = '#538f77';
const ball = new T.SphereGeometry(1, 12, 9),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.14),
  tube = new T.CylinderGeometry(1, 1, 1, 20),
  ring = new T.TorusGeometry(1, 0.08, 7, 32);
const moonShape = new T.Shape();
moonShape.moveTo(0.27, -0.32);
moonShape.bezierCurveTo(-0.55, -0.58, -0.59, 0.49, 0.16, 0.44);
moonShape.bezierCurveTo(-0.22, 0.19, -0.17, -0.22, 0.27, -0.32);
const moonMesh = new T.ExtrudeGeometry(moonShape, { depth: 0.1, bevelThickness: 0.02, bevelSize: 0.02 });
const materials = new Map<string, T.MeshStandardMaterial>();
function group(p: G, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(
  p: G,
  geo: T.BufferGeometry,
  c: string,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  d: number,
) {
  if (!materials.has(c))
    materials.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: c === gold ? 0.38 : 0.81,
        metalness: c === gold ? 0.22 : 0,
      }),
    );
  let m = new T.Mesh(geo, materials.get(c));
  m.position.set(x, y, z);
  m.scale.set(a, b, d);
  p.add(m);
  return m;
}
const orb = (p: G, c: string, x: number, y: number, z: number, a: number, b = a, d = a) =>
  mesh(p, ball, c, x, y, z, a, b, d);
const box = (p: G, c: string, x: number, y: number, z: number, a: number, b: number, d: number) =>
  mesh(p, round, c, x, y, z, a, b, d);
const cyl = (p: G, c: string, x: number, y: number, z: number, r: number, h: number) =>
  mesh(p, tube, c, x, y, z, r, h, r);
function hoop(p: G, c: string, x: number, y: number, z: number, r: number) {
  return mesh(p, ring, c, x, y, z, r, r, r);
}
function radial(g: G, n: number, f: (a: G, i: number) => void) {
  seq(n).forEach((i) => {
    let a = group(g);
    a.rotation.z = (i * tau) / n;
    f(a, i);
  });
}
function bake(g: G) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    bins = new Map<string, T.Mesh[]>();
  g.traverse((o) => {
    if (o instanceof T.Mesh) {
      let k = o.geometry.uuid + o.material.uuid;
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k)!.push(o);
    }
  });
  g.clear();
  bins.forEach((ms) => {
    let m = new T.InstancedMesh(ms[0].geometry, ms[0].material, ms.length);
    m.name=ms[0].name;
    ms.forEach((a, i) => m.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, a.matrixWorld)));
    g.add(m);
  });
}
import { origin, crew, typeOf, type Point } from './data';
const suit = '#fff4e8',
  navy = '#3b446c',
  steel = '#788ab0',
  peach = '#f19a81',
  ice = '#89e0da';
const letterArt=new Map<number,T.MeshBasicMaterial>();
const plaque=new T.PlaneGeometry(.79,.92);
function goldenLetter(g:G,id:number){
  if(!letterArt.has(id)){
    const c=document.createElement('canvas');c.width=256;c.height=288;
    const ctx=c.getContext('2d')!;
    ctx.fillStyle='#ffedbd';ctx.fillRect(0,0,256,288);
    ctx.strokeStyle='#c38644';ctx.lineWidth=5;ctx.strokeRect(9,9,238,270);
    ctx.fillStyle='#653752';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 206px Georgia';ctx.fillText(String.fromCharCode(65+id),128,157,221);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    letterArt.set(id,new T.MeshBasicMaterial({map}));
  }
  art(g,'Letter');
  for(const k of [-1,1]){
    const face=new T.Mesh(plaque,letterArt.get(id));
    face.position.z=k*.091;face.rotation.y=k<0?Math.PI:0;g.add(face);
    art(g,'Glimmer',k*.553,.32,0,.728);
  }
}
function pickup(g:G,id:number,side:boolean,kind?:Spot['kind']){
  if(kind==='letter'){goldenLetter(g,id);return}
  if(kind==='benchItem'||kind==='archItem'){
    const name=material(id,kind==='benchItem');
    if(name!=='Machine part'){
      art(g,name==='Wood'?'Timber':name);
      return;
    }
  }
  if(kind==='drop'){art(g,'Dew');return}
  if(kind==='tile'){art(g,'Tile'+(id%2));return}
  if(!side){
    art(g,['Footing','Coil','Cell','Gear','Lens'][typeOf(id)]);
    return;
  }
  const t=blockType(id),shape=shapes[t];
  shape.forEach((row,j)=>row.forEach((v,i)=>{
    if(!v)return;
    const x=(i-(row.length-1)/2)*.389,y=((shape.length-1)/2-j)*.389;
    art(g,'Block',x,y,0,1,tint[t]);
    art(g,'Glimmer',x,y,.208,.514);
  }));
}
function build(g: G, s: Save, rotor: G) {
  const counts = seq(5).map((k) => s.installed.filter((id) => typeOf(id) === k).length);
  // The scaffolding remains visible until its corresponding parts are secured.
  art(g,'Dais0');
  art(g,'Clockwork');
  cyl(g, steel, 0, 0.254, 0, 1.79, 0.084);
  for (let j of seq(5)) {
    let a = (j - 2) * 1.2566,
      x = Math.sin(a) * 1.32,
      z = Math.cos(a) * 1.32;
    cyl(g, counts[0] > j ? ice : navy, x, 0.4, z, 0.31, 0.23);
    if (counts[0] > j) cyl(g, suit, x, 0.585, z, 0.23, 0.17);
    if (counts[1] > j) cyl(g, peach, x, 0.68, z, 0.27, 0.11);
  }
  const ready = s.installed.length === 25;
  cyl(g, navy, 0, 0.79, 0, 1.54, 0.22);
  cyl(g, suit, 0, 0.94, 0, 1.47, 0.1);
  for (let k of [-1, 1]) {

    for (let j of seq(counts[1])) cyl(g, peach, k * 1.17, 1.6 + j * 0.29, 0, 0.237, 0.18);
    if (ready) orb(g, cream, k * 1.17, 3.18, 0, 0.205);
  }
  for (let j of seq(5)) {
    box(g, counts[2] > j ? tint[2] : steel, (j - 2) * 0.4, 1.2, 0.916, 0.34, 0.4, 0.31);
    box(g, counts[2] > j ? cream : navy, (j - 2) * 0.4, 1.21, 1.085, 0.211, 0.079, 0.03);
  }

  if (counts[3]) {
    hoop(rotor, gold, 0, 0, 0, 0.93);
    radial(rotor, 10, (a, j) => {
      if (j < counts[3] * 2) {
        box(a, gold, 0, 0.99, 0, 0.21, 0.23, 0.22);
        box(a, peach, 0, 0.6, 0, 0.1, 0.6, 0.1);
      }
    });
  }
  if (counts[4]) {
    orb(g, lilac, 0, 2.48, 0.24, 0.68, 0.68, 0.25);
    radial(group(g, 0, 2.48, 0.49), 5, (a, j) => {
      if (j < counts[4]) orb(a, cream, 0, 0.56, 0, 0.065);
    });
  }
  if (ready) {
    mesh(g, moonMesh, cream, 0, 2.46, 0.5, 1, 1, 1);
    hoop(g, ice, 0, 2.48, 0.41, 0.69);
  } else {
    art(g,'Latch',0,2.46,.182,1.17);
  }
  if (s.wins) {
    mesh(g, moonMesh, gold, 0, 4.14, 0, 1, 1, 1);
    radial(group(g, 0, 4.14, 0), 12, (a) => orb(a, suit, 0, 0.63, 0, 0.038));
  }
}
function droplet(g:G,scale=1){
  const a=group(g);a.scale.setScalar(scale);
  art(a,'Dew');
}
function tideTable(g:G){
  art(g,'Dais2');
  art(g,'Inlay');
  art(g,'Sconces1').rotation.y=-.83;
  cyl(g,suit,0,.22,0,2.06,.17);
  cyl(g,navy,0,.7,0,1.07,.99);
  cyl(g,gold,0,1.16,0,1.39,.14);
  cyl(g,ice,0,1.3,0,1.48,.21);
  const panel=group(g,0,2.18);
  panel.rotation.y=-.83;
  box(panel,navy,0,0,0,2.8,1.93,.36);
  cyl(panel,gold,0,1.02,0,.29,.15);
  cyl(panel,navy,0,1.13,0,.23,.13);
  for(const k of [-1,1]){
    // The lanterns in Sconces1 sit above the rounded corners of the panel.
    cyl(panel,gold,k*1.173,1.02,0,.13,.24);
    for(const side of [-1,1]){
      box(panel,k===1?'#9ae2dc':'#ffe6b4',k*.654,0,side*.221,1.21,1.36,.25);
      const n=group(panel,k*.654,0,side*.36);
      if(side<0)n.rotation.y=Math.PI;
      for(const y of [-.42,0,.42])box(n,navy,0,y,0,.59,.115,.06);
      for(const l of [-1,1])box(n,navy,l*.246,l*.21,0,.104,.49,.06);
    }
  }
  droplet(group(panel,0,3.76-2.18,0),.82);
}
function moonTrail(g:G,points:Point[],accent:string,multicolor=false){
  const curve=new T.CurvePath<T.Vector3>();
  const vertices=points.map(p=>new T.Vector3(p.x,0,p.z));
  for(let i=1;i<vertices.length;i++)curve.add(new T.LineCurve3(vertices[i-1],vertices[i]));
  const len=curve.getLength(),rows=Math.round((len-1.62)/.71);
  const baseColor=new T.Color(accent);
  const shades=[-.08,0,.12,.24,.31].map(f=>'#'+baseColor.clone().lerp(new T.Color('#fff1dd'),f).getHexString());
  const mortar='#'+baseColor.clone().multiplyScalar(.58).getHexString();
  for(let i=0;i<rows;i++){
    const step=(len-1.62)/rows;
    const a=curve.getPoint((1.62+i*step)/len),b=curve.getPoint((1.62+(i+1)*step)/len);
    const q=group(g,(a.x+b.x)*.5,0,(a.z+b.z)*.5);
    q.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    box(q,mortar,0,.016,0,1.76,.11,step+.11);
    const seam=.11*Math.sin(13*i);
    const edges=i%2?[-.873,-.47+seam,.351+seam,.873]:[-.873,seam,.873];
    for(let j=1;j<edges.length;j++){
      const left=edges[j-1],right=edges[j];
      const p=box(q,multicolor?rainbow[Math.floor(i/4)%rainbow.length]:shades[(i*3+j*2)%5],(left+right)*.5,.071,0,right-left-.017,.109,step-.015);
      p.rotation.y=.048*Math.sin(i+j*8);
    }
    if(i>2&&i%9===4){
      const x=(i%2?1:-1)*1.02;
      cyl(q,navy,x,.194,0,.076,.39);
      cyl(q,gold,x,.38,0,.126,.066);
      orb(q,accent,x,.522,0,.135,.18,.135);
    }
  }
}
const flowerTones=['#f18eac','#ffc884','#caa5eb','#fff3cc','#8cbddf'];
// The world shadow map is static. A softer outer shadow and a narrow one
// at the soles keep the animated characters grounded as they move.
function characterShadow(g:G,x:number,y:number,z:number,r:number){
  const shadow=contact(g,x,y,z,r);
  const soles=contact(shadow,0,-.071,.058,.556);
  soles.scale.z=.397;
  return shadow;
}

function flowerTable(g:G,s:Save){
  const [flowers,boards,screws]=supplies(s.bench,true).map(m=>m.count);
  art(g,'Dais3');
  art(g,'Planter',-1.42,.121,.867,.495);
  art(g,'Planter',1.42,.121,-.867,.495);
  for(const x of [-1,1])for(const z of [-1,1]){
    cyl(g,wood,x,.53,z*.66,.14,1.028);
    cyl(g,gold,x,.193,z*.66,.165,.11);
  }
  for(const z of [-.815,.815])box(g,bark,0,.97,z,2.94,.2,.205);
  for(const x of [-1.34,0,1.34])box(g,wood,x,.95,0,.17,.19,1.67);
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.298;
    if(i<boards)box(g,'#dd9d6d',x,1.14,0,.294,.162,1.98);
    if(i<screws)cyl(g,steel,x,i<boards?1.237:1.089,.82,.051,.041);
    if(i<flowers)daisy(group(g,x,1.029,1),flowerTones[i%5],.15);
  }
  if(s.bench.length===30){
    const frame=group(g,0,2.11);
    frame.rotation.y=.83;
    box(frame,wood,0,0,0,2.08,1.81,.22);
    for(const k of [-1,1]){
      const face=group(frame,0,0,k*.126);face.rotation.y=k===1?0:Math.PI;
      box(face,'#d1e6c6',0,0,0,1.91,1.61,.062);
      for(let j=0;j<8;j++)daisy(group(face,(j%4-1.5)*.42,.51-Math.floor(j/4)*.42,.08),flowerTones[j%5],.201);
      daisy(group(face,0,-.51,.08),rose,.232);
    }
  }
}

const oval=orb,curves=new Map<string,T.BufferGeometry>();
function line(g: G, c: string, r: number, ...pts: number[][]) {
  const id = JSON.stringify([r, pts]);
  if (!curves.has(id))
    curves.set(
      id,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))), 20, r, 8),
    );
  return mesh(g, curves.get(id)!, c, 0, 0, 0, 1, 1, 1);
}
function turned(g: G, c: string, profile: number[][], zScale = 1) {
  const id = JSON.stringify(profile);
  if (!curves.has(id))
    curves.set(
      id,
      new T.LatheGeometry(
        profile.map(([r, y]) => new T.Vector2(r, y)),
        40,
      ),
    );
  return mesh(g, curves.get(id)!, c, 0, 0, 0, 1, 1, zScale);
}
function daisy(g: G, c: string, r: number) {
  radial(g, 5, (a) => oval(a, c, 0, r * 0.58, 0, r * 0.34, r * 0.55, r * 0.18));
  oval(g, gold, 0, 0, r * 0.14, r * 0.33);
}
function forestLoom(g: G, s: Save, rotor: G) {
  art(g,'Dais1');
  art(g,'Sconces0');
  art(g,'Cotton',-.374,.277,1.426,.883);
  cyl(g,bark,0,.451,0,1.238,.41);
  hoop(g,gold,0,.555,0,1.251).rotation.x=Math.PI/2;
  cyl(g, wood, 0, 0.719, 0, 1.52, 0.23);
  cyl(g, gold, 0, 0.858, 0, 1.58, 0.08);
  for (let k of [-1, 1]) {
    cyl(g, wood, k * 1.165, 1.936, 0, 0.152, 2.53);
    for (let j of seq(5))
      orb(
        g,
        leaf,
        k * (1.17 + 0.197 * Math.sin(j * 2.35)),
        1.26 + j * 0.4,
        0.162,
        0.209,
        0.115,
        0.084,
      ).rotation.z = j;
    orb(g, cream, k * 1.165, 3.29, 0, 0.205);
  }
  box(g, wood, 0, 3.21, 0, 2.55, 0.208, 0.274);
  for (let j of seq(12)) cyl(g, j % 2 ? mint : cream, (j - 5.5) * 0.165, 2, 0, 0.026, 2.15);
  hoop(rotor, gold, 0, 0, 0.04, 0.68);
  radial(rotor, 8, (a) => orb(a, cream, 0, 0.38, 0.04, 0.125, 0.31, 0.06));
  orb(rotor, gold, 0, 0, 0.09, 0.19);
  box(g, leaf, 0, 1.1, 0.33, 2.34, 0.4, 0.45);
  for (let j of seq(10))
    box(
      g,
      j < Math.ceil((s.loaded.length / total(s)) * 10) ? gold : navy,
      (j - 4.5) * 0.207,
      1.1,
      0.581,
      0.155,
      0.258,
      0.063,
    );
}
export function world(
  canvas: HTMLCanvasElement,
  get: () => Save,
  mode: () => string,
  near: (p?: Spot) => void,
  speaker: () => number,
  arrive: () => void,
  sound: (d: number, x: number, k: string) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(49, 1, 0.1, 850);

  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1.065;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const sun = new T.DirectionalLight('#ffe3bc', 2.14);
  sun.position.set(-27, 35, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, far: 102 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -0.0002;
  const bounce=new T.HemisphereLight('#f4f7ff','#f4bdab',1.97);
  const rim=new T.DirectionalLight('#c3deff',.52);
  rim.position.set(1,2,-3);
  scene.add(sun,bounce,rim);
  const sky = new T.Mesh(
    new T.SphereGeometry(540, 40, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { twilight:{value:0},daylight:{value:false},high:{value:new T.Color(.09,.085,.29)},time:{value:0},space:{value:true},low: { value: new T.Color('#f6caba') } },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        `
        uniform vec3 high,low;uniform float time;uniform bool space,daylight;uniform float twilight;
        varying vec3 v;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float field(vec2 p){
          vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
        }
        void main(){
          vec3 dir=normalize(v);
          float h=dir.y;
          vec3 col=mix(low,high,smoothstep(-.06,.59,h));
          vec2 p=vec2(dir.x+.31*dir.y,dir.z+.63*dir.y)*4.3+time*.003;
          float cloud=.49*field(p)+.25*field(p*2.)+.15*field(p*4.)+.08*field(p*9.)+.03*field(p*22.);
          float stripe=sin(dot(dir,vec3(3.,4.,5.))+cloud*2.25);
          float haze=exp(-4.8*stripe*stripe)*smoothstep(.21,.89,cloud);
          col=mix(vec3(.048,.07,.25),vec3(.31,.24,.55),exp(-9.*h*h));
          col+=vec3(.13,.21,.37)*cloud*cloud+haze*mix(vec3(.19,.46,.74),vec3(.68,.21,.75),smoothstep(-.5,.4,dir.x));
          vec2 st=vec2(atan(dir.z,dir.x),asin(dir.y))*240.;
          col+=vec3(.89,.76,.98)*step(.97,hash(floor(st)))*exp(-17.*dot(fract(st)-.5,fract(st)-.5));
          if(daylight){
            col=mix(vec3(1.,.823,.633),vec3(.397,.746,.997),smoothstep(-.1,.53,h));
            col=mix(col,vec3(1.,.96,.882),smoothstep(.59,.78,cloud)*smoothstep(.0,.24,h));
          }
          if(twilight>0.){
            vec3 moonSky=col;
            col=mix(vec3(1.,.375,.19),vec3(.225,.053,.175),smoothstep(-.34,.235,h+.19*(cloud-.5)));
            col=mix(col,vec3(.14,.036,.13),smoothstep(.38,.93,h));
            col=mix(col,vec3(.87,.285,.236),smoothstep(.54,.71,cloud)*.69);
            col=mix(col,vec3(.63,.196,.32),smoothstep(.05,.52,-h));
            col=mix(moonSky,col,twilight);
          }
          if(!space)col=mix(col,vec3(.055,.14,.41),.53);
          gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  // Draw space behind all geometry, including the far shore in wide views.
  sky.renderOrder=100;
  sky.material.depthWrite=false;
  scene.add(sky);
  const flutter=butterflies(scene);
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=64;
  const brush=sprite.getContext('2d')!;
  const halo=brush.createRadialGradient(32,32,1,32,32,31);
  halo.addColorStop(0,'white');
  halo.addColorStop(.31,'rgba(255,255,255,.92)');
  halo.addColorStop(1,'rgba(255,255,255,0)');
  brush.fillStyle=halo;
  brush.fillRect(0,0,64,64);
  const fleck=new T.CanvasTexture(sprite);
  const points = new T.BufferGeometry(),
    coords = [];
  for (let j of seq(2200)) {
    let a = j * 2.39996,
      h = j / 1100 - 1,
      r = Math.sqrt(1 - h * h);
    coords.push(Math.cos(a) * r * 440, h * 440, Math.sin(a) * r * 440);
  }
  points.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  const stars = new T.Points(points, new T.PointsMaterial({ color: '#fff8eb', size:2.48,map:fleck,transparent:true,depthWrite:false,fog:false }));
  scene.add(stars);
  const pollen = new T.BufferGeometry(),
    dots = [];
  for (let j of seq(440))
    dots.push(Math.sin(j * 139) * 29, 1 + Math.sin(j * 0.731) * 2 + Math.cos(j) * 2, Math.cos(j * 134) * 29);
  pollen.setAttribute('position', new T.Float32BufferAttribute(dots, 3));
  const dust = new T.Points(pollen, new T.PointsMaterial({ color: '#ffefa9', size:.106,map:fleck,transparent:true,depthWrite:false }));
  scene.add(dust);
  const cosmos=group(scene);
  const shorelines=islands.map(({i,yaw,h})=>{
    const p=localToMoon(i,origin),land=group(cosmos,p.x,h,p.z);land.rotation.y=yaw;
    return land;
  });
  const pools=shorelines.slice(1,4).map((land,index)=>{
    const pool=waters();
    pool.configure(index+1,false);
    land.add(pool.reflection,pool.falls);
    return pool;
  });
  shorelines.forEach(roots);extras(cosmos);
  const crossings=group(cosmos),paths=group(shorelines[0]);
  islands.slice(1).forEach(a=>crossing(crossings,a.i));
  // Preserve a walkable ring around each outer island's central landmark.
  const outcrops:Record<number,(Point&{r:number})[]>={
    5:cloudObstacles,6:desertBlocks,
    7:[],8:duskBlocks,
    9:[{x:0,z:-3,r:6},...outerProps(9)],10:[{x:0,z:-4,r:6},...outerProps(10)],11:[{...origin,r:8}]
  };
  // An older save can be inside a newly solid tree, tower or geode.
  function clearLanding(s:Save){
    if(s.outer<7||s.span)return;
    if(s.outer===7){if(!ember.canWalk(s.x,s.z)){s.x=0;s.z=22}return}
    const clear=(p:Point)=>Math.hypot(p.x,p.z)<=edge(s.outer)&&
      outcrops[s.outer].every(o=>distance(p,o)>=o.r+.25);
    if(clear(s))return;
    for(let d=.25;d<=edge(s.outer);d+=.25){
      for(let j=0;j<32;j++){
        const angle=j*tau/32,p={x:s.x+d*Math.sin(angle),z:s.z+d*Math.cos(angle)};
        if(clear(p)){Object.assign(s,p);return}
      }
    }
    s.x=0;s.z=edge(s.outer)-1;
  }
  const travelCleo=duskspire(shorelines[8],cosmos);
  const ember=emberPeak(shorelines[7],shorelines[0]);
  let peakView=0;
  let flow:((dt:number)=>Display|undefined)|undefined;
  const animateCloud=cloudsong(shorelines[5]);
  const animateMesa=amberMesa(shorelines[6]);
  const animateHall=library(shorelines[4]);
  const terrains=shorelines.slice(0,4).map((land,i)=>{
    const landcover=group(land),door=group(land);
    gardens(landcover,door,i);
    if(i!==2){
      const floor=ground(i);land.add(floor);groundShade(landcover,floor);
    }
    bake(landcover);
    const cull=gardenCulling(landcover);
    return {door,cull,landcover,far:distant(land,i,houses[i]),base:group(land),rotor:group(land)};
  });

  const horizon=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere();
  const centers=islands.map(({i})=>localToMoon(i,origin));
  const detail=shorelines.map(land=>sceneryDetail(land));
  const bridgeDetail=crossings.children.map(sceneryDetail);
  const bridgeEnds=islands.slice(1).map(a=>landing(a.i));
  // Cull at island granularity before Three traverses individual decorations.
  const ranges=centers.map(()=>0)
  const moonMist=new T.Color('#796baa'),lavaMist=new T.Color('#9c3641')
  const summit=new T.Color('#ffba85'),neutralSun=new T.Color('#ffe3bc')
  const hero = group(scene),
    model = group(scene, 0, 0, 11),
    hands = group(camera);
  scene.add(camera);
  const pavers=new T.BoxGeometry();
  for(const a of islands.slice(1)){
    const trail=group(paths);
    const path=housePath(a.i);
    moonTrail(trail,path,a.color,a.i===5);
    trail.traverse(m=>{if(m instanceof T.Mesh&&m.geometry===round)m.geometry=pavers})
    batch(trail);
  }
  const hub=group(paths,houses[0].x,0,houses[0].z);
  cyl(hub,'#bc7952',0,.038,0,6.42,.09);
  cyl(hub,'#ffdea2',0,.072,0,6.18,.08);
  const portraits=characterShadow(scene,0,0,11,.83);
  let resident:Save|undefined,zone=-1,player:Character|undefined;
  let crowd=wanderers(()=>woven(get()),region(get())),tracked=-1;
  const guides=crowd.visitors.map(({marker})=>{
    const visitor=villagers[marker.id-names.length];
    const guide=group(scene),npc=visitor?explorer(visitor):guideFor(marker.id);
    if(visitor)guide.scale.setScalar(.85);
    guide.add(npc.root);
    return {guide,npc,feet:characterShadow(scene,0,0,0,.81),actor:{...crew,id:marker.id,name:marker.name}};
  });
  const sparkle=new T.MeshBasicMaterial({color:'#fff29c'});
  const sparks=seq(18).map(()=>{
    const bead=new T.Mesh(ball,sparkle);
    bead.scale.setScalar(.083);scene.add(bead);return bead;
  });
  let lastRoute=-1,waypoint:Point|undefined;
  function floorAt(x:number,z:number,area:number){
    if(area===8)return Math.abs(x)<1.86&&z>1?duskFloor(z):0;
    if(area===7)return emberHeight(x,z);
    if(area===9)return .23*(1-T.MathUtils.smoothstep(Math.hypot(x,z),14.97,15.62));
    return area===5?cloudFloor(x,z):area===6?ranchFloor(x,z):elevation(x,z,area)
  }
  function walk(s:Save,dt:number,m:string){
    const here=localToMoon(zone,s);
    crowd.visitors.forEach(({marker,move},i)=>{
      const {guide,npc,feet,actor}=guides[i];
      const close=!s.inBarn&&distance(here,marker)<(i===5||i===6?2.78:2.2)&&s.storyY<1;
      const before=localFromMoon(zone,marker);
      const walking=(m==='play'||m==='map'||m==='title'&&i!==5&&i!==6)&&!close&&move(dt);
      const p=localFromMoon(zone,marker),local=localFromMoon(marker.area,marker);
      const y=marker.y-islands[zone].h+(marker.span?0:floorAt(local.x,local.z,marker.area));
      Object.assign(actor,p,{y});
      guide.position.set(p.x,y,p.z);
      feet.position.set(p.x,y+.056,p.z);
      const speaking=(m==='crew'||m==='welcome')&&i===speaker();
      guide.visible=feet.visible=!model.visible&&!s.inBarn&&(speaking||
        (m!=='title'&&m!=='sky'&&m!=='confirm'&&distance(here,marker)<42));
      if(!guide.visible)return;
      if(speaking)guide.rotation.y=.15;
      else if(close||walking){
        const angle=close?Math.atan2(s.x-p.x,s.z-p.z):Math.atan2(p.x-before.x,p.z-before.z);
        const turn=angle-guide.rotation.y;
        guide.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-10*dt));
      }
      npc.update(dt,s.settings.motion,!!walking,close||speaking);
    });
    const target=crowd.visitors[tracked]?.marker;
    if(target&&distance(here,target)<2.2&&s.storyY<1)tracked=-1;
    sparks.forEach(o=>o.visible=false);
    if(!target||tracked<0||m!=='play')return;
    const dest=localFromMoon(zone,target);
    const bridge=s.span||zone||target.span||target.area;
    const same=target.area===zone&&!target.span&&!s.span;
    let to:Point=dest;
    if(!same&&bridge){
      const onRoute=target.span===bridge;
      const outward=target.area===bridge;
      const landingPoint=zone?{x:0,z:edge(zone)-2}:landing(bridge,29);
      if(!s.span&&distance(s,landingPoint)>3.2)to=landingPoint;
      else to=onRoute?dest:localFromMoon(zone,landing(bridge,outward?islands[bridge].d-edge(bridge)+1:edge(0)-1));
    }
    const grid=crowd.grids[zone];
    if(grid&&!s.span&&Math.hypot(s.x,s.z)<27&&!grid.clear(s,to)){
      if(clock.elapsedTime-lastRoute>.33||!waypoint||distance(s,waypoint)<.65){
        const end=grid.points.reduce((a,b)=>distance(a,to)<distance(b,to)?a:b);
        waypoint=grid.route(s,end).find(p=>distance(s,p)>.65);
        lastRoute=clock.elapsedTime;
      }
      to=waypoint??to;
    }
    const d=distance(s,to);
    sparks.forEach((o,j)=>{
      const u=(j+1+clock.elapsedTime*2%1)*.52/Math.max(.1,d);
      if(u>1)return;
      const x=s.x+u*(to.x-s.x),z=s.z+u*(to.z-s.z);
      const q=localFromMoon(bridge,localToMoon(zone,{x,z}));
      const h=bridge&&Math.abs(q.x)<2.5&&q.z>=edge(bridge)&&q.z<=islands[bridge].d-edge(0)?
        bridgeHeight(bridge,islands[bridge].d-q.z)-islands[zone].h:floorAt(x,z,zone)+s.storyY;
      o.position.set(x,h+.28+.08*Math.sin(j+clock.elapsedTime*4),z);
      o.visible=true;
    });
  }
  let avatarKey = '';
  function outfit() {
    const v=get().avatar,earned=get().flow.rewards.length>=4;
    const styleKey=JSON.stringify(v)+earned;
    if(avatarKey===styleKey)return;
    avatarKey=styleKey;
    player?.dispose();
    player=explorer(v);
    model.add(player.root);
    const style=appearance(v);
    hands.clear();
    for (const k of [-1, 1]) {
      let sleeve = group(hands, k * 0.384, -0.325, -0.49);
      sleeve.rotation.x = -1.05;
      sleeve.rotation.z = k * 0.37;
      art(sleeve,'Sleeve',0,0,0,1,style.top);
      art(sleeve,'Cuff');
      if(earned){
        cyl(sleeve,gold,0,-.045,0,.099,.039);
        orb(sleeve,'#ff5425',0,-.045,.098,.024);
      }
      art(sleeve,'Hand',0,0,0,1,style.skin).scale.x=k;
    }
  }
  let props: Spot[] = [],
    focus = new T.Vector3(),
    eye = new T.Vector3(),
    look = new T.Vector3(),
    previous = '',
    phase = 0,
    steps = 0,
    pitch = 0.13,
    reach = 0;
  const pack = group(hero, 0, 1.05, -0.75),
    flights: { g: G; start: T.Vector3; age: number }[] = [];
  const displays=shorelines.slice(0,5).map(land=>{
    const root=group(land);
    return {root,stands:group(root),items:new Map<number,G>(),signature:''};
  });
  const keys = new Set<string>(),
    clock = new T.Clock();
  let scale=1, elapsed=0, frames=0, fastWindows=0;
  function resolution(){
    const quality=get().settings.quality;
    const cap=Math.sqrt((quality?1728000:921600)/(innerWidth*innerHeight));
    return Math.min(devicePixelRatio,quality?1.5:.85,cap)*scale;
  }
  function adapt(dt:number){
    if(document.hidden||dt>1){elapsed=frames=fastWindows=0;return}
    elapsed+=dt;
    frames++;
    if(elapsed<1.5)return;
    const fps=frames/elapsed;
    elapsed=frames=0;
    fastWindows=fps>56?fastWindows+1:0;
    // Recover slowly so a marginal GPU does not resize every few seconds.
    const next=fps<47?Math.max(.6,scale-.2):fastWindows>=8?Math.min(1,scale+.1):scale;
    if(next===scale)return;
    fastWindows=0;
    scale=next;
    renderer.setPixelRatio(resolution());
  }
  function resize() {
    pools.forEach((pool,i)=>pool.configure(i+1,zone===i+1&&get().settings.quality));
    const ratio=resolution();
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    if(canvas.width!==Math.floor(innerWidth*ratio)||canvas.height!==Math.floor(innerHeight*ratio))renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  let workshopSave:Save|undefined;
  function rebuild() {
    const s = get();
    outfit();
    const area=region(s);
    crossings.visible=paths.visible=woven(s);
    if(resident!==s||zone!==area){
      if(resident!==s)clearLanding(s);
      for(const f of flights)scene.remove(f.g);
      flights.length=0;

      if(resident&&resident!==s){crowd=wanderers(()=>woven(get()),region(get()));tracked=-1}
      resident=s;
    }
    if(zone!==area){
      zone=area;
      const a=islands[zone];
      cosmos.rotation.y=-a.yaw;
      cosmos.position.set(0,-a.h,a.d);
      terrains.forEach(({landcover},i)=>landcover.children.forEach(o=>{
        o.castShadow=zone===i;o.receiveShadow=true;
      }));
      dust.visible=zone!==0;
      scene.fog=new T.Fog('#796baa',88,330);
      const uniforms=sky.material.uniforms;
      uniforms.high.value.setRGB(.055,.058,.24);
      uniforms.low.value.setRGB(.27,.204,.48);
      sun.intensity=s.library?1.22:2.32;
      resize();
    }
    pack.clear();
    const stack = s.meadow?s.benchBag:s.water?s.tiles:s.side?s.cargo:s.parts.length?s.parts:s.drops.length?s.drops:s.bridgeParts;
    if (stack.length) {
      const part = group(pack);
      part.scale.setScalar(0.43);
      pickup(part, stack[stack.length - 1], s.side,s.meadow?'benchItem':s.water?'tile':stack===s.drops?'drop':undefined);
    }
    // Keep every island's workshop in place. Only the local one changes during play.
    terrains.forEach(({base,rotor},i)=>{
      if(i!==area&&base.children.length&&workshopSave===s)return;
      base.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});
      base.clear();
      rotor.clear();
      rotor.scale.setScalar(i===0?.5:1);
      rotor.position.set(0,i===1?2.16:1.24,i===1?.21:.105);
      if(i===3)flowerTable(base,s);
      else if(i===2)tideTable(base);
      else if(i===1)forestLoom(group(base),s,rotor);
      else if(!woven(s)){
        const centre=group(base);
        centre.scale.setScalar(.5);
        build(centre,s,rotor);
      }
      bake(base);
      base.traverse(o=>{o.castShadow=true;o.receiveShadow=true});
    });
    workshopSave=s;

    renderer.shadowMap.needsUpdate = true;
    props = spots(s);
    // Each island owns its pickups, even while the player is still across the bridge.
    displays.forEach((display,i)=>{
      const {root,stands,items}=display;
      const props=spots({...s,outer:0,side:i===1,water:i===2,meadow:i===3,library:i===4}).filter(isPickup);
      const signature=JSON.stringify(props);
      if(display.signature===signature)return;
      const animate=display.signature!==''&&i===area&&s.settings.motion;
      display.signature=signature;
      for (const [id, g] of items)
        if (!props.some(v=>isPickup(v)&&v.id===id&&g.userData.kind===v.kind&&distance(g.position,v)<.001)) {
          if (animate) {
            const p = g.children[0];
            scene.attach(p);
            flights.push({ g: p, start: p.position.clone(), age: 0 });
          }
          root.remove(g);
          items.delete(id);
        }
      for (const p of props)
        if (isPickup(p) && !items.has(p.id)) {
          const pad = group(root,p.x,p.y??elevation(p.x,p.z,i),p.z),
            part = group(pad, 0, 1, 0);
          pickup(part, p.id, i===1,p.kind);
          if(p.kind==='tile'||p.kind==='block')part.scale.setScalar(.75);
          pad.userData.kind=p.kind;
          items.set(p.id, pad);
        }
      stands.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});
      stands.clear();
      for(const pad of items.values()){
        const {x,y,z}=pad.position;
        art(stands,'Plinth',x,y,z);
        contact(stands,x,y+(i===2?.028:0),z,.937);
        art(stands,'Glimmer',x,y+(pad.userData.kind==='drop'?2.12:1.84),z);
      }
      bake(stands);
      for(const child of stands.children)child.castShadow=child.name==='Plinth';
    });

    if(import.meta.env.DEV&&location.search==='?survey')
      canvas.dataset.pickups=JSON.stringify(Array.from(displays[area]?.items.values()??[],g=>g.userData.kind));
    previous = '';
    near(undefined);
    reach = 0.47;
  }
  function reset() {
    hero.rotation.y = Math.PI;
    pitch = 0.13;

    keys.clear();
    camera.position.set(0, 0, 0);
  }
  window.addEventListener('keydown', (e) => {
    if (mode() === 'play') keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('resize', resize);
  document.addEventListener('mousemove', (e) => {
    if (mode() !== 'play' || !document.hasFocus()) return;
    get().yaw -= e.movementX * 0.000035 * get().settings.sensitivity;
    pitch = T.MathUtils.clamp(pitch + e.movementY * 0.000035 * get().settings.sensitivity, -1.35, 1.35);
  });
  let overlay:((r:T.WebGLRenderer,dt:number)=>void)|undefined;
  function frame() {
    const delta=clock.getDelta();
    const dt = Math.min(0.09, delta),
      s = get(),
      m = mode(),
      t = s.settings.motion ? clock.elapsedTime : 0,
      a = s.yaw;
    if((m==='memory'||m==='dusk')&&overlay){keys.clear();overlay(renderer,dt);requestAnimationFrame(frame);return}
    adapt(delta);
    breeze.value=t;
    flutter(t,(zone===1||zone===3)&&m==='play');
      model.visible = ['custom', 'portrait', 'victory'].includes(m);
    walk(s,dt,m);
    const {guide,actor}=guides[speaker()]??guides[0];
    const regionAtStart=zone;
    const colliders = s.inBarn?[]:s.outer?outcrops[s.outer]:s.library?[]:[houses[zone],...(zone===0&&woven(s)?[]:[origin]),...(s.side?trees:[])];
    for(const pool of pools){
      pool.uniforms.time.value=t;
      pool.falls.update(t);
    }
    let dx = 0,
      dz = 0;
    if (m === 'play') {
      const f = +keys.has('KeyS') - +keys.has('KeyW'),
        q = +keys.has('KeyD') - +keys.has('KeyA');
      dx = q * Math.cos(a) + f * Math.sin(a);
      dz = f * Math.cos(a) - q * Math.sin(a);
      s.yaw += dt * 2 * (+keys.has('ArrowLeft') - +keys.has('ArrowRight'));
      if (dx || dz) {
        const speed = ((keys.has('ShiftLeft') ? 9 : 5.5) * dt) / Math.hypot(dx, dz);
        const n=Math.ceil(speed*Math.hypot(dx,dz)/.105);
        for(let j=0;j<n;j++){
          const x=s.x+dx*speed/n,z=s.z+dz*speed/n;
          if(s.outer===7&&!s.span){
            if(ember.canWalk(x,s.z))s.x=x;
            if(ember.canWalk(s.x,z))s.z=z
          }else if(s.outer===6&&!s.span){
            if(canStand(x,s.z,s.inBarn))s.x=x;
            if(canStand(s.x,z,s.inBarn))s.z=z
          }else if(s.library&&!s.span){
            for(const [u,v] of [[x,z],[x,s.z],[s.x,z]]){
              const y=storyFloor(u,v,s.storyY);
              if(y!==null){s.x=u;s.z=v;s.storyY=y;break}
            }
          }else{s.x=x;s.z=z}
          if(stepAcross(s)){rebuild();arrive();break}
        }
        for (const o of (zone===regionAtStart?colliders:[])) {
          let r = distance(s, o),
            min = 'r' in o ? Number(o.r) + 0.25 : o === origin ? (zone===0?1.12:2.08) : 1.79;
          if (r < min && r) {
            s.x = o.x + ((s.x - o.x) * min) / r;
            s.z = o.z + ((s.z - o.z) * min) / r;
          }
        }
        phase += dt * 9;
      }
      const neighbors=s.inBarn?[]:guides.map(g=>g.actor);
      const p = [...props,...neighbors]
             .filter(p=>(!s.span||p.kind==='crew')&&(!s.library||Math.abs(s.storyY-(p.y??0))<1))
            .filter((p) => distance(s, p) < (p.kind==='dragon'?3.1:p.kind==='crew'&&(p.id===5||p.id===6)?2.78:p.kind==='ranchDoor'?2.31:p.kind==='cards'?1.86:s.inBarn?3.13:zone===7&&p.kind==='machine'?5.31:s.library&&p.kind==='machine'?4.8:p.kind === 'machine' || p.kind === 'gate'||p.kind==='tideGate'||p.kind==='flowerGate'||p.kind==='bookGate' ? 3.4 : p.kind==='door'?2.9:2.25))
            .sort((u,v)=>distance(s,u)-distance(s,v))[0];
      const id = p ? p.kind + p.id : '';
      if (previous !== id) {
        previous = id;
        near(p);
      }
      if(s.water && phase-steps>3)pools[1].uniforms.stepAt.value.set(s.x,s.z,t);
      sound(s.water?.57:s.inBarn?.02:zone===6?.24+.118*Math.sin(clock.elapsedTime*.725):.25, Math.sin(a), phase - steps > 3 ? s.water?'splash':'step' : '');
      if (phase - steps > 3) steps = phase;
    } else keys.clear();
    let bob = dx || dz ? Math.sin(phase) : 0;
    reach = Math.max(0, reach - dt);
    const y=s.span?deckY(s):s.library?s.storyY:s.inBarn?0:floorAt(s.x,s.z,zone);
    hero.position.set(s.x,y+Math.abs(bob)*.119,s.z);
    hero.visible = false;
    travelCleo(s,dt);
    animateCloud(t);
    const preview=model.visible;
    model.position.set(0,elevation(0,11,zone),11);
    model.rotation.y=-.032+.12*Math.sin(t*.64);
    if(preview)player?.update(dt,s.settings.motion,false,m==='victory'||m==='portrait');
    hands.visible=m==='play';
    hands.position.y = 0.018 * bob + reach * 0.17;
    dust.rotation.y = t * 0.018;
    dust.position.y = 0.35 * Math.sin(t * 0.6);
    animateHall(t,s.library);

    for(const {rotor} of terrains)rotor.rotation.z = t * (s.installed.length === 25 ? 1.19 : 0.11);
    displays[zone]?.items.forEach((g, j) => {
      g.children[0].position.y = 1 + 0.09 * Math.sin(t * 2 + j);
      g.children[0].rotation.y = zone===4&&s.library?Math.atan2(s.x-g.position.x,s.z-g.position.z):0.63 * Math.sin(t * 1.65 + j);
      g.children[0].rotation.z = 0.095 * Math.cos(t * 2 + j);
    });

    portraits.visible=preview;
    portraits.position.y=model.position.y+.061;
    const fp = m!=='symphony'&&!(m==='welcome'&&guide.visible)&&!preview && !['title', 'machine', 'puzzle', 'gate','flowerGate','bookGate','lectern','search','petals','bench','tideGate','tide', 'crew', 'confirm'].includes(m);
    if (preview) {
      eye.set(0, 1.54, 14.68);
      focus.set(1.38, 1.22, 11);
    } else if (m === 'crew'||m==='welcome'&&guide.visible) {
      eye.copy(guide.position);
      eye.y += 1.94;
      eye.z += 4.12;
      focus.copy(guide.position);
      focus.y += 1.24;
      focus.x = 1.65 + guide.position.x;
    } else if(m==='lectern'||m==='search'){
      eye.set(entranceBook.x+1.3,3.54,entranceBook.z+6.6);focus.set(entranceBook.x+2.42,1.55,entranceBook.z);
    } else if(m==='bench'||m==='petals'){
      eye.set(4.24,2.98,5.48);
      focus.set(1.86,1.54,-1.45);
    } else if (m === 'tide'||m === 'machine' || m === 'puzzle') {
      eye.set(1, 2.8, 7.4);
      focus.set(2.73, 1.93, 0);
      if(zone===0){eye.multiplyScalar(.5);focus.multiplyScalar(.5)}
    } else {
      eye.set(s.x, y+1.74 + (s.settings.motion ? 0.036 * bob : 0), s.z);
      focus.set(
        s.x - Math.sin(s.yaw) * Math.cos(pitch),
        eye.y - Math.sin(pitch),
        s.z - Math.cos(s.yaw) * Math.cos(pitch),
      );
    }
    if(m==='practice'){
      const site=props.reduce((best,p)=>distance(s,p)<distance(s,best)?p:best);
      eye.set(site.x+1.2,3.54,site.z+5.25);
      focus.set(site.x+2.18,1.3,site.z);
    }else if(m==='symphony'){eye.set(2.7,5.2,9);focus.set(3.64,1.9,0)}
    const panorama=m==='panorama',peak=m==='peak';
    if(!peak)peakView=0;
    const vista=panorama||m==='title'||m==='confirm'||m==='sky';
    animateMesa(s,t,vista||preview);
    const daylight=zone===6&&!vista&&!s.span;
    sky.material.uniforms.daylight.value=daylight;
    const viewerPos=localToMoon(zone,s)
    const warmth=vista||zone!==7&&s.span!==7?0:1-T.MathUtils.smoothstep(distance(viewerPos,centers[7]),26,54)
    const twilight=warmth>0;
    sky.material.uniforms.twilight.value=warmth;
    stars.visible=!daylight&&!twilight;
    const flowCamera=ember.update(s,t,dt,twilight,m==='flow'?flow?.(dt):undefined);

    sun.color.copy(neutralSun).lerp(summit,warmth);if(daylight)sun.color.set('#ffe1b3');
    if(zone===7)sun.intensity=twilight?2.45:2.32;
    if(zone===6)sun.intensity=s.inBarn?1.12:2.44;
    if(peak){
      if(peakView===0){eye.set(2.8,17.4,64);focus.set(0,.1,0)}
      else if(peakView===1){eye.set(9,53,24);focus.set(0,0,0)}
      else {eye.set(33,-26,49);focus.set(0,-3,0)}
    }else if(panorama){
      eye.set(4,30,104);focus.set(0,2.85,1);
    }else if(vista){
      const a=islands[zone];
      const offset=m==='sky'?0:64,dist=m==='sky'?Math.max(398,486/camera.aspect):Math.max(395,672/camera.aspect);
      focus.set(-offset,0,6);eye.set(-offset,dist*.655,dist*.756+6);
      for(const v of [eye,focus]){v.applyAxisAngle(new T.Vector3(0,1,0),-a.yaw);v.z+=a.d;v.y-=a.h}
    }
    const viewDistance=eye.distanceTo(focus);
    (scene.fog as T.Fog).color.copy(moonMist).lerp(lavaMist,warmth);
    (scene.fog as T.Fog).near=vista?viewDistance+190:88-48*warmth;
    (scene.fog as T.Fog).far=vista?viewDistance+410:340-234*warmth;
    if(peak){
      (scene.fog as T.Fog).near=67;(scene.fog as T.Fog).far=129
    }
    const fov = peak?Math.max([36,57,49][peakView],2*Math.atan(.513/camera.aspect)*180/Math.PI):panorama?Math.max(21,2*Math.atan(.342/camera.aspect)*180/Math.PI):vista ? 49 : fp ? 72 : 49;
    const farPlane=vista?Math.max(850,viewDistance+300):850;
    if (camera.fov !== fov||camera.far!==farPlane) {
      camera.far=farPlane;
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const showSupplies = !vista && !preview && m!=='welcome' && m !== 'crew' && !['machine', 'gate','flowerGate','bookGate','lectern','search','petals','bench','tideGate', 'puzzle'].includes(m);
    displays.forEach((display,i)=>display.root.visible=showSupplies&&i===zone);
    for (const f of [...flights]) {
      f.age += dt;
      const u = Math.min(1, f.age / 0.46);
      f.g.position.lerpVectors(f.start, hero.position, u);
      f.g.position.y += Math.sin(u * Math.PI) * 1.25 + u;
      f.g.scale.setScalar(1 - 0.8 * u);
      f.g.rotation.y += dt * 6;
      if (u === 1) {
        scene.remove(f.g);
        flights.splice(flights.indexOf(f), 1);
      }
    }
    const ease = !vista && !fp && camera.position.length()<110 && camera.position.length() && s.settings.motion ? 1 - Math.exp(-dt * 12) : 1;
    camera.position.lerp(eye, ease);
    look.lerp(focus, ease);
    camera.lookAt(look);
    sky.material.uniforms.space.value=!panorama;
    sky.material.uniforms.time.value=t;
    sky.position.copy(camera.position);stars.position.copy(camera.position);
    if(import.meta.env.DEV && location.search==='?survey') {canvas.dataset.view=hands.visible?'hands':model.visible?'portrait':'other';canvas.dataset.pose=JSON.stringify([s.x,s.z,s.yaw]);canvas.dataset.crowd=JSON.stringify(crowd.visitors.map(v=>v.marker));canvas.dataset.guide=JSON.stringify([actor.x,actor.z,"roam"]);}
    const overview=vista&&!panorama;
    camera.updateMatrixWorld();
    ember.clouds(twilight,camera);
    const viewer=localToMoon(zone,camera.position);
    horizon.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    shorelines.forEach((root,i)=>{
      const d=ranges[i]=distance(viewer,centers[i])
      const a=islands[i]
      const c=localFromMoon(zone,centers[i])
      bounds.center.set(c.x,a.h-islands[zone].h,c.z)
      bounds.radius=a.radius+15
      root.visible=vista||peak||i===zone||horizon.intersectsSphere(bounds)
    })
    const nearby=(i:number)=>!overview&&ranges[i]<67;

    if(crossings.visible)bridgeDetail.forEach((set,i)=>set(!overview&&(s.span===i+1||zone===i+1||distance(viewer,bridgeEnds[i])<14)));
    terrains.forEach(({door,landcover,far,cull,base,rotor},i)=>{
      const near=!overview;
      // The actual houses stay in view. Only omit fine ground cover in the distance.
      const close=nearby(i)
      for(const child of landcover.children)
        child.visible=close||/House|Orchard|Horizon|Fir|Tree|Post/.test(child.name);
      door.visible=landcover.visible=base.visible=rotor.visible=near;
      far.visible=!near;
      if(near&&shorelines[i].visible)cull(camera,renderer.shadowMap.needsUpdate);
      const pool=pools[i-1];
      if(pool)pool.reflection.visible=pool.falls.visible=near;
    });
    detail.forEach((set,i)=>set(nearby(i)));
    bounce.intensity=(s.inBarn&&!vista?1.31:s.library?1.36:1.74)+warmth*.48;
    renderer.render(scene, flowCamera??camera);

    if(import.meta.env.DEV && location.search==='?survey'){
      canvas.dataset.supplies=JSON.stringify(displays.map(d=>d.items.size));
      canvas.dataset.draw=JSON.stringify(renderer.info.render);
      canvas.dataset.islands=terrains.map(({landcover,door,base,far},i)=>{
        const full=landcover.visible&&door.visible&&base.visible&&(base.children.length>0||i===0&&woven(s));
        return full&&!far.visible?'full':far.visible&&!landcover.visible?'overview':'mixed';
      }).join(',');
    }
    requestAnimationFrame(frame);
  }
  rebuild();
  reset();
  frame();
  return {
    greetDragon:ember.greet,
    peakView:(index:number)=>{peakView=index},
    flow:(cb?:typeof flow)=>{flow=cb},
    overlay:(draw?:typeof overlay)=>{overlay=draw},
    rebuild,
    outfit,
    resize,
    markers:()=>crowd.visitors.slice(0,names.length).map(v=>v.marker),
    track:(id:number)=>{tracked=id},
    tracking:()=>tracked,
    reset,
  };
}
