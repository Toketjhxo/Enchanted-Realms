import {roots,extras,distant} from './skylands';
import {radiance} from './radiance';
import {art,breeze,butterflies,contact,gardenCulling} from './atelier';
import {ground,gardens,elevation,groundShade} from './gardens';
import {waters} from './water';
import {library,keeper} from './library';
import {appearance,explorer,guideFor,type Character} from './characters';
import {storyFloor} from './stairs';
import {crossing} from './scenery';
import {islands,localToMoon,stepAcross,deckY} from './data';
import {bookOpen,bookPath,flowerPath,bloomOpen,pippa,supplies,material} from './data';
import {navigation} from './roam';
import { forestPath, waterPath, powered, isPickup,houses, region, walter, fox, blockType, trees, pitAt, fall, total } from './data';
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
  for(const k of [-1,1]){
    box(panel,k===1?'#9ae2dc':'#ffe6b4',k*.654,0,.221,1.21,1.36,.25);
    for(const z of [-.36,.36]){
      const n=group(panel,k*.654,0,z);
      if(z<0)n.rotation.y=Math.PI;
      for(const y of [-.42,0,.42])box(n,navy,0,y,0,.59,.115,.06);
      for(const l of [-1,1])box(n,navy,l*.246,l*.21,0,.104,.49,.06);
    }
  }
  droplet(group(panel,0,3.76-2.18,0),.82);
}
function moonTrail(g:G,points:Point[],accent:string){
  const curve=new T.CurvePath<T.Vector3>();
  const vertices=points.map(p=>new T.Vector3(p.x,0,p.z));
  for(let i=1;i<vertices.length;i++)curve.add(new T.LineCurve3(vertices[i-1],vertices[i]));
  const len=curve.getLength(),rows=Math.round((len-3.24)/.71);
  const baseColor=new T.Color(accent);
  const shades=[-.08,0,.12,.24,.31].map(f=>'#'+baseColor.clone().lerp(new T.Color('#fff1dd'),f).getHexString());
  const mortar='#'+baseColor.clone().multiplyScalar(.58).getHexString();
  for(let i=0;i<rows;i++){
    const step=(len-3.24)/rows;
    const a=curve.getPoint((1.62+i*step)/len),b=curve.getPoint((1.62+(i+1)*step)/len);
    const q=group(g,(a.x+b.x)*.5,0,(a.z+b.z)*.5);
    q.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    box(q,mortar,0,.016,0,1.76,.11,step+.11);
    const seam=.11*Math.sin(13*i);
    const edges=i%2?[-.873,-.47+seam,.351+seam,.873]:[-.873,seam,.873];
    for(let j=1;j<edges.length;j++){
      const left=edges[j-1],right=edges[j];
      const p=box(q,shades[(i*3+j*2)%5],(left+right)*.5,.071,0,right-left-.017,.109,step-.015);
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

// Meadow visitors share the explorer rig and retain their individual palettes.
function flowerGirls(g:G){
  return seq(3).map(i=>{
    const q=group(g,[-5,5,-4][i],0,[-4,3,7][i]);
    q.rotation.y=[.66,-2.16,2.72][i];q.scale.setScalar(.81);
    q.position.y=elevation(q.position.x,q.position.z,3);
    const character=explorer({gender:0,face:i,hair:i===1?2:1,hairColor:[0,1,2][i],coat:[5,0,2][i],pants:[1,6,5][i]});
    q.add(character.root);
    const shadow=characterShadow(g,q.position.x,q.position.y,q.position.z,.68);
    return {q,shadow,character,route:[] as Point[],pause:2+i};
  });
}
function stroll(girls:ReturnType<typeof flowerGirls>,nav:ReturnType<typeof navigation>,s:Save,dt:number){
  for(const girl of girls){
    const {q,character}=girl,pos=q.position;
    const wave=distance(pos,s)<2.9;
    if(!wave&&girl.pause<=0&&!girl.route.length){
      girl.route=nav.route(pos,nav.destination(pos));
    }
    const target=wave?s:girl.route[0];
    let walking=false;
    girl.pause-=dt;
    if(target){
      const angle=Math.atan2(target.x-pos.x,target.z-pos.z)-q.rotation.y;
      q.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*6);
      if(!wave){
        const d=distance(pos,target),step=Math.min(dt*.91,d);
        if(d>0){
          pos.x+=(target.x-pos.x)*step/d;pos.z+=(target.z-pos.z)*step/d;
        }
        walking=step>0;
        if(d<.08){
          girl.route.shift();
          if(!girl.route.length)girl.pause=3+Math.random()*5;
        }
      }
    }
    pos.y=elevation(pos.x,pos.z,3);
    girl.shadow.position.set(pos.x,pos.y+.046,pos.z);
    character.update(dt,s.settings.motion,walking,wave);
  }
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
  onFall: (n: number) => void,
  greet: () => void,
  arrive: () => void,
  sound: (d: number, x: number, k: string) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(49, 1, 0.1, 850);
  const illuminate=radiance(renderer,scene);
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
      uniforms: { high:{value:new T.Color(.09,.085,.29)},time:{value:0},space:{value:true},low: { value: new T.Color('#f6caba') } },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        `
        uniform vec3 high,low;uniform float time;uniform bool space;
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
          gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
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
  const sea=waters();
  scene.add(sea.reflection,sea.falls);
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
  shorelines.forEach(roots);extras(cosmos);
  const gates=islands.slice(1).map(a=>crossing(cosmos,a.i));
  const animateHall=library(shorelines[4]);
  const terrains=shorelines.slice(0,4).map((land,i)=>{
    const landcover=group(land),door=group(land);
    gardens(landcover,door,i);
    if(i!==2){
      const floor=ground(i);land.add(floor);groundShade(landcover,floor);
    }
    bake(landcover);
    const cull=gardenCulling(landcover);
    const details=landcover.children.map(o=>({o,full:(o as T.InstancedMesh).count}));
    return {door,cull,details,landcover,far:distant(land,i,houses[i])};
  });
  let doorPanel=terrains[0].door;
  const base = group(scene),
    rotor = group(scene, 0, 2.48, 0.21),
    hero = group(scene),
    model = group(scene, 0, 0, 11),
    hands = group(camera);
  scene.add(camera);
  const trails=seq(4).map(()=>group(shorelines[0]));
  moonTrail(trails[3],bookPath,'#b69adc');
  moonTrail(trails[2],flowerPath,'#efa4bb');
  moonTrail(trails[0],forestPath,'#95d4a0');
  moonTrail(trails[1],waterPath,'#82ccea');
  for(const trail of trails)bake(trail);
  let cullGarden:ReturnType<typeof gardenCulling>|undefined;
  const residents=group(scene);
  let girls:ReturnType<typeof flowerGirls>=[];
  const portraits=characterShadow(scene,0,0,11,.83);
  const guide = group(scene, crew.x, 0, crew.z);
  const feet=characterShadow(scene,0,0,0,.894);
  let npc:Character, player:Character|undefined;
  const maps=new Map<number,ReturnType<typeof navigation>>();
  let resident:Save|undefined,zone=-1,nav:ReturnType<typeof navigation>,path:Point[]=[];
  let activity: 'roam'|'inside'|'home'|'exit'|'visit'='roam';
  let attend:ReturnType<typeof keeper>;
  const actor: Spot={...crew};
  
  function goHome(){
    if(zone===4)return;
    path=[...nav.route(actor),nav.inside];
    activity='home';
  }
  function knock(){
    if(activity!=='inside')return false;
    activity='exit';
    path=[nav.entry];
    return true;
  }
  function walk(s:Save,dt:number,m:string){
    const waving=activity==='roam' && distance(actor,s)<2.21;
    const walking=m==='play' && !waving && activity!=='inside' && activity!=='visit';
    if(walking){
      if(!path.length)path=nav.route(actor,nav.destination(actor));
      const p=path[0], d=distance(p,actor);
      const step=Math.min(d,dt*(activity==='roam'?1.42:3.25));
      if(d>0){
        guide.rotation.y=Math.atan2(p.x-actor.x,p.z-actor.z);
        actor.x+=(p.x-actor.x)*step/d;
        actor.z+=(p.z-actor.z)*step/d;
      }
      if(step===d){
        path.shift();
        if(!path.length && activity==='home')activity='inside';
        else if(!path.length && activity==='exit'){
          activity='visit';
          if(distance(s,actor)<3.6)greet();
        }
      }
    } else if(waving||activity==='visit')guide.rotation.y=Math.atan2(s.x-actor.x,s.z-actor.z);
    const y=elevation(actor.x,actor.z,zone);
    guide.position.set(actor.x,y,actor.z);
    feet.position.set(actor.x,y+(s.water?.064:.047),actor.z);
    guide.visible=activity!=='inside'&&!model.visible;
    feet.visible=guide.visible;
    if(guide.visible)npc.update(dt,s.settings.motion,walking,waving||activity==='visit'||m==='crew'||m==='welcome');
    // Swing inward to leave room for the guide's ears, tail and waving arm.
    doorPanel.rotation.y=1.52*T.MathUtils.clamp((3-distance(actor,nav.inside))*1.6,0,activity==='inside'?0:1);
  }
  let avatarKey = '';
  function outfit() {
    const v = get().avatar;
    if (avatarKey === JSON.stringify(v)) return;
    avatarKey = JSON.stringify(v);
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
      art(sleeve,'Hand',0,0,0,1,style.skin).scale.x=k;
    }
  }
  let falling = 0,
    props: Spot[] = [],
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
  const stands=group(scene);
  const items = new Map<number, G>(),
    keys = new Set<string>(),
    clock = new T.Clock();
  function resize() {
    sea.configure(zone,get().settings.quality);
    renderer.setPixelRatio(Math.min(devicePixelRatio, get().settings.quality ? 1.5 : 0.85));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  function rebuild() {
    const s = get();
    outfit();
    const area=region(s);
    if(resident!==s||zone!==area){
      for(const f of flights)scene.remove(f.g);
      flights.length=0;
      for(const item of items.values())scene.remove(item);
      items.clear();
      resident=s;
      if(s.library){
        activity='roam';path=[];Object.assign(actor,crew,{name:'Merlin',x:5,z:6,y:0});
      }else{
        if(!maps.has(area))maps.set(area,navigation(area));
        nav=maps.get(area)!;
        activity=s.met[area]?'inside':'roam';
        path=[];
        Object.assign(actor,s.meadow?pippa:s.water?walter:s.side?fox:crew,activity==='inside'?nav.inside:nav.destination(s));
      }
    }
    if (zone !== area) {
      zone=area;
      npc?.dispose();
      npc=guideFor(zone);
      guide.add(npc.root);
      doorPanel=terrains[zone]?.door??terrains[0].door;
      guide.visible=!s.library;
      if(s.meadow&&!girls.length)girls=flowerGirls(residents);

      guide.position.set(actor.x, 0, actor.z);
      if(s.library)attend=keeper(guide,actor,npc);

      const a=islands[zone];
      cosmos.rotation.y=-a.yaw;
      cosmos.position.set(0,-a.h,a.d);
      cullGarden=terrains[zone]?.cull;
      terrains.forEach(({details},i)=>details.forEach(({o,full})=>{
        o.visible=zone===i||!/Grass|Twig|Bells|Shrub|Toadstools|Lotus/.test(o.name);
        o.castShadow=zone===i;o.receiveShadow=true;
        (o as T.InstancedMesh).count=full;
      }));
      dust.visible=zone!==0;
      scene.fog=new T.Fog('#796baa',88,330);
      const uniforms=sky.material.uniforms;
      uniforms.high.value.setRGB(.055,.058,.24);
      uniforms.low.value.setRGB(.27,.204,.48);
      sun.intensity=s.library?1.66:2.32;
      resize();
    }
    pack.clear();
    const stack = s.meadow?s.benchBag:s.water?s.tiles:s.side?s.cargo:s.parts.length?s.parts:s.drops.length?s.drops:s.bridgeParts;
    if (stack.length) {
      const part = group(pack);
      part.scale.setScalar(0.43);
      pickup(part, stack[stack.length - 1], s.side,s.meadow?'benchItem':s.water?'tile':stack===s.drops?'drop':undefined);
    }
    base.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});
    base.clear();
    rotor.clear();
    trails[3].visible=bookOpen(s);
    trails[2].visible=bloomOpen(s);
    trails[0].visible=s.installed.length===25;
    trails[1].visible=powered(s);
    rotor.scale.setScalar(zone===0?.5:1);
    rotor.position.set(0,s.side?2.16:1.24,s.side?.21:.105);
    if(s.library)rotor.clear();
    else if(s.meadow)flowerTable(base,s);
    else if(s.water)tideTable(base);
    else if (!s.side) {
      const centre=group(base);
      centre.scale.setScalar(.5);
      build(centre,s,rotor);
    }
    else forestLoom(group(base), s, rotor);
    gates.forEach(update=>update(s));
    bake(base);
    base.traverse(o=>{o.castShadow=true;o.receiveShadow=true});
    renderer.shadowMap.needsUpdate = true;
    props = spots(s);
    for (const [id, g] of items)
      if (!props.some(v=>isPickup(v)&&v.id===id&&g.userData.kind===v.kind&&distance(g.position,v)<.001)) {
        if (s.settings.motion && !falling) {
          const p = g.children[0];
          scene.attach(p);
          flights.push({ g: p, start: p.position.clone(), age: 0 });
        }
        scene.remove(g);
        items.delete(id);
      }
    for (const p of props)
      if (isPickup(p) && !items.has(p.id)) {
        const pad = group(scene,p.x,p.y??elevation(p.x,p.z,zone),p.z),
          part = group(pad, 0, 1, 0);
        pickup(part, p.id, s.side,p.kind);
        if(p.kind==='tile'||p.kind==='block')part.scale.setScalar(.75);
        pad.userData.kind=p.kind;
        items.set(p.id, pad);
      }
    stands.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});
    stands.clear();
    for(const pad of items.values()){
      const {x,y,z}=pad.position;
      art(stands,'Plinth',x,y,z);
      contact(stands,x,y+(s.water?.028:0),z,.937);
      art(stands,'Glimmer',x,y+(pad.userData.kind==='drop'?2.12:1.84),z);
    }
    bake(stands);
    for(const child of stands.children)child.castShadow=child.name==='Plinth';

    if(import.meta.env.DEV&&location.search==='?survey')
      canvas.dataset.pickups=JSON.stringify([...items.values()].map(g=>g.userData.kind));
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
    if (mode() !== 'play' || falling || !document.hasFocus()) return;
    get().yaw -= e.movementX * 0.000035 * get().settings.sensitivity;
    pitch = T.MathUtils.clamp(pitch + e.movementY * 0.000035 * get().settings.sensitivity, -1.35, 1.35);
  });
  function frame() {
    const dt = Math.min(0.09, clock.getDelta()),
      s = get(),
      m = mode(),
      t = s.settings.motion ? clock.elapsedTime : 0,
      a = s.yaw;
    breeze.value=t;
    flutter(t,(zone===1||zone===3)&&m==='play');
      model.visible = ['custom', 'portrait', 'victory'].includes(m);
      const previousYaw=guide.rotation.y;
    if(!s.library)walk(s,dt,m);
    else{
      attend(s,dt,m);guide.visible=!model.visible;
      feet.visible=guide.visible;feet.position.copy(guide.position);feet.position.y+=.04;
    }
      if(m==='crew'||m==='welcome')guide.rotation.y=.15;
      if(guide.visible&&s.settings.motion){
        const turn=guide.rotation.y-previousYaw;
        const shortest=Math.atan2(Math.sin(turn),Math.cos(turn));
        guide.rotation.y=previousYaw+shortest*(1-Math.exp(-9*dt));
      }
      feet.rotation.y=guide.rotation.y;
    residents.visible=s.meadow&&m==='play';
    if(residents.visible)stroll(girls,nav,s,s.settings.motion?dt:0);
    const regionAtStart=zone;
    const colliders = s.library?[]:[houses[zone],origin,...(s.side?trees:[])];
    sea.uniforms.time.value=t;
    if(sea.falls.visible)sea.falls.update(t);
    let dx = 0,
      dz = 0;
    if (falling) {
      falling += dt;
      keys.clear();
      if (falling > 1.16) {
        const lost = fall(s);
        rebuild();
        reset();
        falling = 0;
        onFall(lost);
      }
    } else if (m === 'play') {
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
          if(s.library&&!s.span){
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
        if (zone===0&&pitAt(s, s.side, -0.18)) {
          falling = 0.01;
          near(undefined);
          sound(0, 0, 'miss');
        }
      }
      const p = falling
        ? undefined
        : [...props,...(activity==='roam'||activity==='visit'?[actor]:[])]
             .filter(p=>!s.span&&(!s.library||Math.abs(s.storyY-(p.y??0))<1))
            .filter(p=>p.kind!=='door'||activity!=='visit')
            .filter((p) => distance(s, p) < (p.kind === 'machine' || p.kind === 'gate'||p.kind==='tideGate'||p.kind==='flowerGate'||p.kind==='bookGate' ? 3.4 : p.kind==='door'?2.9:2.25))
            .sort((u,v)=>distance(s,u)-distance(s,v))[0];
      const id = p ? p.kind + p.id : '';
      if (previous !== id) {
        previous = id;
        near(p);
      }
      if(s.water && phase-steps>3)sea.uniforms.stepAt.value.set(s.x,s.z,t);
      sound(s.water?.57:.25, Math.sin(a), phase - steps > 3 ? s.water?'splash':'step' : '');
      if (phase - steps > 3) steps = phase;
    } else keys.clear();
    let bob = dx || dz ? Math.sin(phase) : 0;
    reach = Math.max(0, reach - dt);
    const y=s.span?deckY(s):s.library?s.storyY:elevation(s.x,s.z,zone);
    hero.position.set(s.x,y+Math.abs(bob)*.119,s.z);
    hero.visible = false;
    hands.visible = m === 'play';
    hands.position.y = 0.018 * bob + reach * 0.17;
    if(model.visible)player?.update(dt,s.settings.motion,false,m==='victory'||m==='portrait');
    model.rotation.y = -0.032 + 0.12 * Math.sin(t * 0.64);
    dust.rotation.y = t * 0.018;
    dust.position.y = 0.35 * Math.sin(t * 0.6);
    animateHall(t,s.library);

    rotor.rotation.z = t * (s.installed.length === 25 ? 1.19 : 0.11);
    items.forEach((g, j) => {
      g.children[0].position.y = 1 + 0.09 * Math.sin(t * 2 + j);
      g.children[0].rotation.y = s.library?Math.atan2(s.x-g.position.x,s.z-g.position.z):0.63 * Math.sin(t * 1.65 + j);
      g.children[0].rotation.z = 0.095 * Math.cos(t * 2 + j);
    });
    const preview = model.visible;
    model.position.y=elevation(0,11,zone);
    portraits.visible=preview;
    portraits.position.y=model.position.y+.061;
    const fp = !(m==='welcome'&&guide.visible)&&!preview && !['title', 'machine', 'puzzle', 'gate','flowerGate','bookGate','lectern','search','petals','bench','tideGate','tide', 'crew', 'confirm'].includes(m);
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
      eye.set(1.3,3.54,7.36);focus.set(2.42,2,0);
    } else if(m==='bench'||m==='petals'){
      eye.set(4.24,2.98,5.48);
      focus.set(1.86,1.54,-1.45);
    } else if (m === 'tide'||m === 'machine' || m === 'puzzle') {
      eye.set(1, 2.8, 7.4);
      focus.set(2.73, 1.93, 0);
      if(zone===0){eye.multiplyScalar(.5);focus.multiplyScalar(.5)}
    } else {
      eye.set(s.x, y+1.74 - Math.min(3.12, falling * falling * 5) + (s.settings.motion ? 0.036 * bob : 0), s.z);
      focus.set(
        s.x - Math.sin(s.yaw) * Math.cos(pitch),
        eye.y - Math.sin(pitch),
        s.z - Math.cos(s.yaw) * Math.cos(pitch),
      );
    }
    const vista=m==='title'||m==='confirm'||m==='sky';
    if(vista){
      const a=islands[zone];
      const offset=m==='sky'?0:64,dist=m==='sky'?Math.max(290,376/camera.aspect):Math.max(295,553/camera.aspect);
      focus.set(-offset,0,6);eye.set(-offset,dist*.655,dist*.756+6);
      for(const v of [eye,focus]){v.applyAxisAngle(new T.Vector3(0,1,0),-a.yaw);v.z+=a.d;v.y-=a.h}
    }
    (scene.fog as T.Fog).near=vista?570:88;(scene.fog as T.Fog).far=vista?790:330;
    const fov = vista ? 49 : fp ? 72 : 49;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    stands.visible = !vista && !preview && m!=='welcome' && m !== 'crew' && !['machine', 'gate','flowerGate','bookGate','lectern','search','petals','bench','tideGate', 'puzzle'].includes(m);
    for (const g of items.values())g.visible=stands.visible;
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
    sky.material.uniforms.time.value=t;
    sky.position.copy(camera.position);stars.position.copy(camera.position);
    if(import.meta.env.DEV && location.search==='?survey') {canvas.dataset.pose=JSON.stringify([s.x,s.z,s.yaw]);canvas.dataset.guide=JSON.stringify([actor.x,actor.z,activity]);}
    const pos=localToMoon(zone,s);
    terrains.forEach(({door,landcover,far},i)=>{
      const close=!vista&&distance(pos,shorelines[i].position)<68;
      door.visible=landcover.visible=close;far.visible=!close;
    });
    cullGarden?.(camera,renderer.shadowMap.needsUpdate,s.settings.quality);
    bounce.intensity=(s.library?2.16:1.74)-illuminate(zone,s.settings.quality,sea.uniforms.quality);
    renderer.render(scene, camera);

    if(import.meta.env.DEV && location.search==='?survey') canvas.dataset.draw=JSON.stringify(renderer.info.render);
    requestAnimationFrame(frame);
  }
  rebuild();
  reset();
  frame();
  return {
    rebuild,
    outfit,
    resize,
    goHome, knock,
    falling: () => !!falling,
    reset,
  };
}
