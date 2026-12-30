import {ranchSpots,canStand,packets} from './ranch.ts';
import {valid as validMemory} from './memory.ts';
import {storyFloor,entranceBook} from './stairs.ts';
import {garden} from './petals.ts';
import {alphabet,complete,lastLevel,validSearch,type Search} from './words.ts';
import type {GardenGame} from './petals';
import type { Tide } from './tide';
import type { Round } from './rules';
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export const shapes = [
  [
    [1, 0, 0],
    [1, 1, 1],
  ],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
  [[1, 1, 1, 1]],
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
  [
    [0, 0, 1],
    [1, 1, 1],
  ],
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
];
export const tint = ['#8cdecb', '#ffb391', '#ceb2f8', '#8cccf1', '#e9d47e', '#ef9fbc', '#b8d990'];
export const letters = ['L', 'O', 'T', 'I', 'S', 'J', 'Z'];
export const partNames = ['Footing', 'Coil', 'Battery', 'Gear', 'Lens'];
export const modules = ['Frame', 'Rails', 'Power', 'Drive', 'Core'];
export const hairColors = ['#c46839', '#f4c578', '#754131', '#292431', '#a26945', '#dfad67'];
export const hairNames = ['Ginger', 'Blonde', 'Brown', 'Black', 'Chestnut', 'Honey'];
export const blocks = [0, 1, 2, 3, 4, 5, 6, 1, 2, 0, 3, 6, 4, 5, 1, 3, 0, 2, 5, 3];
export const key = 'enchanted-moon-grove';
export const settings = {
  master: 70,
  music: 45,
  nature: 60,
  effects: 75,
  scale: 100,
  sensitivity: 100,
  motion: true,
  quality: true,
  slow: false,
};
import {freshDusk,readDusk} from './labyrinth.ts'
import {emptyFlow,readFlow} from './lava.ts'
export function fresh() {
  return {
    x: 0,
    z: 7,
    yaw: 0,
    side: false,
    parts: [] as number[],
    installed: [] as number[],
    cargo: [] as number[],
    loaded: [] as number[],
    round: null as Round | null,
    name: 'Mila',
    fallen: 0,
    met: [false, false, false, false, false],
    metMelodine:false,metCody:false,inBarn:false,packets:[] as number[],
    outer:0,worldVersion:3,span:0,storyY:0,introductions:[false,false,false,false,false],
    library:false,
    alphabet:[] as number[],
    search:null as Search|null,
    meadow:false,
    wreath:[] as number[],
    arch:[] as number[],
    benchBag:[] as number[],
    bench:[] as number[],
    flow:emptyFlow(),dusk:freshDusk(),
    memory:null as import("./memory").Round|null,
    petals:null as GardenGame|null,
    water: false,
    bridgeParts: [] as number[],
    fitted: [] as number[],
    tiles: [] as number[],
    slotted: [] as number[],
    drops: [] as number[],
    charged: [] as number[],
    tide: null as Tide | null,
    tideBest: 0,
    tideWon: false,
    tideLevel: 1,
    locations: {} as Record<number, number>,
    level: 0,
    avatar: { gender:0, face: 0, hair: 1, hairColor: hairColors.length, coat: palette.length, pants: palette.length },
    wins: 0,
    best: 0,
    settings: { ...settings },
  };
}
export type Save = ReturnType<typeof fresh>;

export const capacity = 10;
export const total = (s: { level: number }) => 20 + 10 * s.level;
export const blockType = (id: number) => blocks[id % blocks.length];
export const waterBuild = (s:Save) => s.installed.length===25 && (!!s.round?.won||s.level>0);
export const powered = (s:Save) => waterBuild(s) && s.charged.length===20 && s.fitted.length===10;
export const tideTarget = (level:number) => 250*level;
export const tileCount = (level:number) => 10+10*level;
export const upcomingWater = (s:Save) => s.tideLevel+Number(s.tideWon);
export const upcomingForest = (s:Save) => s.level+1+Number(!!s.round?.won);
export const tableReady = (s:Save) => s.water && s.slotted.length===tileCount(s.tideLevel);
export function checkTideWin(s:Save){
  if(!tableReady(s)||!s.tide||s.tideWon||s.tide.score<tideTarget(s.tideLevel))return false;
  s.tideWon=true;
  return true;
}
export const springReady=(s:Save)=>powered(s)&&(s.tideWon||s.tideLevel>1);
export const bloomOpen=(_:Save)=>true;
export const bookOpen=(_:Save)=>true;
export const bloomLevel=(s:Save)=>(s.petals?.level??1)+Number(!!s.petals?.won);
export const size = (s:Save) => s.library||s.outer?0:s.meadow?s.benchBag.length:s.water?s.tiles.length:s.side?s.cargo.length:s.parts.length;
export const isPickup = (p:Spot) => ['letter','archItem','benchItem','tile','part','drop','bridgePart','block'].includes(p.kind);
export const palette = [
  '#a2dccd',
  '#ffbfac',
  '#bdb3ee',
  '#f0cd94',
  '#a7cae8',
  '#f2aec8',
  '#e1e9b0',
  '#ebe1f2',
];

// The final swatch is the illustrated outfit. Older save indices stay unchanged.
export function explorerColors(gender:number) {
  return {
    hairColor:[...hairColors,gender?'#3c211f':'#b76c37'],
    coat:[...palette,gender?'#ffe6bc':'#bd4e45'],
    pants:[...palette,gender?'#739588':'#e4a266']
  };
}

export type Point = { x: number; z: number };
export type Spot = Point & { y?:number; kind: 'castle' | 'dragon' | 'ranchDoor' | 'cards' | 'letter' | 'part' | 'block' | 'machine' | 'gate' | 'crew' | 'door' | 'bookGate' | 'flowerGate' | 'archItem' | 'benchItem' | 'tile' | 'bridgePart' | 'drop' | 'tideGate'; id: number; name: string };
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const origin = { x: 0, z: 0 };
export const rim=31.85;
export const islands=[
  {id:'moon',name:'THE MOON',yaw:0,radius:32.7,h:0,color:'#ffe3a6'},
  {id:'whisperwood',name:'Whisperwood',yaw:-1.064,radius:32.7,h:4,color:'#8ecb9d'},
  {id:'waterexpress',name:'WaterExpress',yaw:-.341,radius:32.7,h:-3,color:'#82ccea'},
  {id:'daisyvale',name:'Daisyvale',yaw:1.266,radius:32.7,h:7,color:'#efa4bb'},
  {id:'storybook',name:'STORYBOOK',yaw:.685,radius:32.7,h:10,color:'#b69adc'},
  {id:'rainbow',name:'Cloudsong',yaw:.16,radius:17,h:19,color:'#efbfd7'},
  {id:'desert',name:'Amber Mesa',yaw:-1.613,radius:18,h:-5,color:'#e6ab74'},
  {id:'volcano',name:'Ember Peak',yaw:-2.17,radius:26,h:2,color:'#ec8477'},
  {id:'castle',name:'Duskspire',yaw:-2.788,radius:18,h:9,color:'#ac88cd'},
  {id:'beach',name:'Coral Bay',yaw:2.907,radius:17,h:-6,color:'#7accde'},
  {id:'crystal',name:'Prism Vale',yaw:2.35,radius:18,h:3,color:'#65d8ed'},
  {id:'observatory',name:'Stargazer',yaw:1.82,radius:16,h:11,color:'#ffce69'}
].map((v,i)=>({...v,i,d:i===0?0:i<5?138:146}));
export function localToMoon(zone:number,p:Point){
  const {yaw,d}=islands[zone],c=Math.cos(yaw),b=Math.sin(yaw);
  return {x:c*p.x+b*(p.z-d),z:-b*p.x+c*(p.z-d)};
}
export function localFromMoon(zone:number,p:Point){
  const {yaw,d}=islands[zone],c=Math.cos(yaw),b=Math.sin(yaw);
  return {x:c*p.x-b*p.z,z:b*p.x+c*p.z+d};
}
export function landing(i:number,r=31.6){
  return localToMoon(i,{x:0,z:islands[i].d-r});
}
export const edge=(i:number)=>i>4?islands[i].radius-1:rim;
export const rainbow=['#ff8b89','#ffc279','#ffe594','#9fd9cd','#8cccf5','#ae94f1'];
export const names=['Lotje','Foxy','Walter','Pippa','Merlin','Melodine','Cody'];
export function bridgeHeight(i:number,along:number){
  const a=islands[i],u=Math.max(0,Math.min(1,(along-rim)/(a.d-rim-(i<5?rim:a.radius-1))));
  return a.h*u*u*(3-2*u)+Math.sin(u*Math.PI)*1.56;
}
const mooring=(i:number,kind:Spot['kind']):Spot=>({...landing(i),id:i,kind,name:islands[i].name+' bridge'});
export const forestBridge=mooring(1,'gate'),waterGate=mooring(2,'tideGate'),flowerGate=mooring(3,'flowerGate'),bookGate=mooring(4,'bookGate');
export const bridges=[forestBridge,waterGate,flowerGate,bookGate,...islands.slice(5).map(a=>mooring(a.i,'gate'))];
export const groveGate:Spot={x:0,z:31.6,name:'Moon bridge',kind:'gate',id:0};
export const shore=groveGate,gardenExit=groveGate,libraryExit=groveGate;
export const polar=(a:number,r:number)=>({x:r*Math.sin(a),z:-r*Math.cos(a)});
export const letterPads=[
 ...seq(8).map(i=>({...polar(-1.45+i*.41,22),y:6})),
 ...seq(7).map(i=>({...polar(-1.43+i*.47,21),y:0})),
 ...seq(6).map(i=>({...polar(-1.8+i*.72,9),y:0})),
 ...[[-12,14],[12,14],[-9,23],[9,23],[0,9]].map(([x,z])=>({x,z,y:0}))
];
export const libraryStart={x:0,z:29,yaw:0};
export const storyLevel=(s:Save)=>s.search?Math.min(lastLevel,s.search.level+Number(complete(s.search))):1;
export const woven=(s:Save)=>s.installed.length===25;
export const openTo=(s:Save,i:number)=>woven(s)&&i>0&&i<islands.length;
export const canReturn=(s:Save)=>region(s)!==0;

function route(...points:Point[]){
  for(let n=0;n<3;n++){
    const rounded=[points[0]];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      for(const t of [.25,.75])rounded.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
    }
    rounded.push(points[points.length-1]);points=rounded;
  }
  return points;
}
export const bookPath=route(origin,{x:-3,z:-3.84},{x:-3.6,z:-10},{x:-9,z:-13},{x:-15,z:-16},bookGate);
export const gardenStart={x:10,z:9,yaw:.84};
export const waterStart = {x:-10,z:9,yaw:-.84};
export const region = (s:Save) => s.outer|| (s.library?4:s.meadow?3:s.water?2:+s.side);
export const machine: Spot = { ...origin, id: 0, kind: 'machine', name: 'Moonweaver' };
export const loom: Spot = { ...machine, name: 'Woodland loom' };
export const fountain: Spot = {...machine,name:'Tide table'};
export const crew: Spot = { x: -3, z: 2, id: 0, kind: 'crew', name: 'Lotje' };
export const fox: Spot = { ...crew, x: -9, z: 9, name: 'Foxy' };
export const walter: Spot = {...crew,name:'Walter'};
export const pippa:Spot={...crew,name:'Pippa'};
export const typeOf = (id: number) => (id + Math.floor(id / 5)) % 5;
export const holes:{x:number,z:number,r:number}[][]=[[],[]];
export const pitAt=(_:Point,_side:boolean,_clearance=0)=>undefined;
export const start = (side: boolean) => (side ? { x: -14, z: 7.6, yaw: -1.05 } : { x: 0, z: 7, yaw: 0 });
export const homeSpawn={x:0,z:3.25,yaw:0};
export const forestPath=route(origin,{x:4,z:1},{x:10,z:-3.6},{x:16,z:-8},forestBridge);
export const waterPath=route(origin,{x:2.33,z:-3.25},{x:4.7,z:-7},{x:4.25,z:-14},{x:6.4,z:-21},waterGate);
export const flowerPath=route(origin,{x:-2.45,z:2.6},{x:-3,z:6.3},{x:-12,z:5},{x:-20,z:0},{x:-27,z:-3},flowerGate);
export const houses = [{x:-6,z:1,r:2.72},{x:13,z:-13,r:2.95},{x:11,z:-10,r:3.3},{x:-12,z:-12,r:3.1}];
// Keep the existing clearings and item locations stable for earlier saves.
const clearings = [[13,-11.4],[13,-9],[9,-5],[11,1],[15,4]].map(([x,z])=>({x,z}));
export function housePath(i:number){
  const h=houses[0],end=landing(i,31.6),d=distance(h,end);
  return route({x:h.x+(end.x-h.x)*4.5/d,z:h.z+(end.z-h.z)*4.5/d},landing(i,26),end);
}
export const doors: Spot[] = houses.map(({x,z},i)=>({x,z:z+(i===2?3.3:2),kind:'door',id:i,name:i===3?"Pippa's cottage":i===2?"Walter's igloo":i?"Foxy's door":"Lotje's door"}));
export const trees = seq(115)
  .map((i) => {
    const a = 2.39996 * i,
      r = 5 + Math.sqrt(i / 115) * 29;
    return { x: r * Math.cos(a), z: r * Math.sin(a), r: 0.37 + 0.16 * (i % 3) };
  })
  .filter(
    (t) =>
      Math.hypot(t.x,t.z)<31.5 && !(Math.abs(t.x)<4&&t.z>23)&&distance(t,houses[1])>5 && clearings.every(p=>distance(p,t)>4.4) &&
      [groveGate, fox, origin, start(true), { x: 0, z: 11 }].every((p) => distance(p, t) > 4) &&
      !(Math.abs(t.x) < 4 && t.z > 0 && t.z < 16),
  );
function pads(side: boolean) {
  const list: Point[] = [];
  function free(p: Point) {
    return (
      distance(p,houses[+side])>5.4 &&
      [origin, ...(side ? [fox, groveGate] : [crew, forestBridge, waterGate,homeSpawn])].every((o) => distance(p, o) > 3.6) &&
      (!side || trees.every((t) => distance(p, t) > t.r + 1.6)) &&
      list.every((o) => distance(p, o) > 3.7)
    );
  }
  for (let i = 0; i < 2000 && list.length < 56; i++) {
    const j = i % 40,
      b = Math.floor(j / 5),
      a = (j % 5) * Math.PI * 0.4 + b * 0.56 - 0.27 + Math.floor(i / 40) * 1.31;
    const r = i < 40 ? 5.7 + b * 3.48 : 5 + ((i * 19.381) % 24);
    const p = { x: r * Math.sin(a), z: r * Math.cos(a) };
    if (free(p)) list.push(p);
  }
  // Distribute the first batch across the whole terrain.
  return seq(56).map((i) => list[(i * 17) % 56]);
}
export const fields = [pads(false), pads(true)];
export function position(id: number, side: boolean, locations: Record<number, number> = {}) {
  return fields[+side][locations[id % 40] ?? id % 40];
}
export const tilePads = fields[1].filter(p=>distance(p,houses[2])>5.6 &&
  distance(p,shore)>4 && distance(p,waterStart)>2.6).slice(0,40);
export const benchPads=fields[1].filter(p=>distance(p,houses[3])>5.3&&distance(p,gardenExit)>4&&distance(p,gardenStart)>3).slice(0,30);
export const material=(id:number,table:boolean)=>table?['Daisy','Wood','Screw'][id%3]:id<25?'Daisy':'Machine part';
export const supplies=(ids:number[],table:boolean)=>(table?['Daisy','Wood','Screw']:['Daisy','Machine part']).map((name,i)=>({
  name,count:ids.filter(id=>material(id,table)===name).length,max:table?10:i===0?25:15
}));
export const peakDragon:Spot={kind:'dragon',name:'the dragon',id:0,x:-3.32,z:6.96};
export function spots(s: Save): Spot[] {
  const area=region(s);
  if(area===5)return [
    {...machine,name:"Melodine's Secret Symphony"},
    {...machine,id:1,name:'Garden harp',x:-9,z:-7},
    {...machine,id:2,name:'Stage bass',x:9,z:-7},
    {...machine,id:3,name:'Music box',x:9,z:7}
  ];
  if(area===6)return ranchSpots(s);
  if(area===8)return [{kind:'castle',id:0,x:0,z:2.08,name:'Duskspire Castle'}];
  if(area===7)return [peakDragon,{...machine,z:-8,name:'Lava Flow'}];
  if(area>4)return [];
  return missionSpots(s).filter(p=>p.kind==='machine'||isPickup(p)&&(area===4||s.met[area]));
}
function missionSpots(s:Save):Spot[]{
  if(s.library){
    const pages:Spot[]=letterPads.flatMap((p,id)=>s.alphabet.includes(id)?[]:
      [{...p,id,kind:'letter',name:'Letter '+alphabet[id]}]);
    return [...pages,{...machine,...entranceBook,name:'Storybook entrance book'},libraryExit];
  }
  if(s.meadow){
    const materials:Spot[]=benchPads.flatMap((p,id)=>s.bench.includes(id)||s.benchBag.includes(id)?[]:
      [{...p,id,kind:'benchItem',name:material(id,true)}]);
    return [...materials,{...machine,name:'Flower table'},gardenExit,doors[3]];
  }
  if(s.water){
    const taken=new Set([...s.tiles,...s.slotted]);
    const tiles:Spot[]=seq(tileCount(s.tideLevel)).flatMap(id=>
      taken.has(id)||(id>=tilePads.length&&!taken.has(id-tilePads.length))?[]:
      [{...tilePads[id%tilePads.length],id,kind:'tile',name:'Ice tile'}]);
    return [...tiles,fountain,shore,doors[2]];
  }
  const side = s.side,
    taken = new Set(side ? [...s.cargo, ...s.loaded] : [...s.parts, ...s.installed]);
  const items: Spot[] = seq(side ? total(s) : 25)
    .filter((j) => !taken.has(j) && (!side || j < 40 || taken.has(j - 40)))
    .map((id) => ({
      ...position(id, side, s.locations),
      kind: side ? 'block' : 'part',
      id,
      name: side ? letters[blockType(id)] + ' block' : partNames[typeOf(id)],
    }));
  return [...items, ...(side ? [loom, groveGate, doors[1]] : [...(s.installed.length===25?[]:[machine]), ...bridges,doors[0]])];
}
export function collect(s: Save, p: Spot) {
  if (
    size(s) >= capacity ||
    (s.library&&Math.abs((p.y??0)-s.storyY)>1)||distance(s, p) > 2.25 ||
    !spots(s).some((v) => v.kind === p.kind && v.id === p.id && distance(v, p) < 0.01)
  )
    return false;
  if(p.kind==='letter')s.alphabet.push(p.id);
  else if (p.kind === 'part') s.parts.push(p.id);
  else if(p.kind==='archItem')s.wreath.push(p.id);
  else if(p.kind==='benchItem')s.benchBag.push(p.id);
  else if(p.kind==='bridgePart')s.bridgeParts.push(p.id);
  else if(p.kind==='tile')s.tiles.push(p.id);
  else if (p.kind === 'drop') s.drops.push(p.id);
  else if (p.kind === 'block') s.cargo.push(p.id);
  else return false;
  return true;
}
export function transfer(s: Save, one = false) {
  if(s.outer||s.library||distance(s, origin) > 3.4) return;
  if(s.meadow){s.bench.push(...s.benchBag.splice(0,one?1:s.benchBag.length));return}
  if(s.water){
    s.slotted.push(...s.tiles.splice(0,one?1:s.tiles.length));
    return;
  }
  const src = s.side ? s.cargo : s.parts,
    dst = s.side ? s.loaded : s.installed;
  dst.push(...src.splice(0, one ? 1 : src.length));
}
export function buildArch(s:Save){
  if(region(s)!==0||!springReady(s)||distance(s,flowerGate)>3.4)return;
  s.arch.push(...s.wreath.splice(0));
}
export function charge(s:Save){
  if(s.side||s.library||s.meadow||!waterBuild(s)||s.water||distance(s,waterGate)>3.4)return;
  s.fitted.push(...s.bridgeParts.splice(0));
  s.charged.push(...s.drops.splice(0));
}
export function nextTide(s:Save){
  if(!s.water||!s.tideWon)return false;
  s.tideLevel++;s.tideWon=false;s.tide=null;s.slotted=[];s.tiles=[];return true;
}
export function advance(s:Save){
  if(!s.side||!s.round?.won)return false;
  s.level++;s.loaded=[];s.round=null;return true;
}
// The scene and controller share a rigid transform. A change of local coordinates
// at the far end of the deck leaves the global position and heading unchanged.
export function stepAcross(s:Save){
  const area=region(s),r=Math.hypot(s.x,s.z);
  const limit=edge(area);
  if(!s.span&&r<=limit)return false;
  const i=s.span||area||islands.slice(1).find(v=>{
    const p=localFromMoon(v.i,s);
    return p.z<v.d-31.6&&Math.abs(p.x)<1.99;
  })?.i;
  const near=area?s:i?localFromMoon(i,s):origin;
  if(!i||!s.span&&(Math.abs(near.x)>1.99||area&&(near.z<limit-.3||!canReturn(s))||!area&&!openTo(s,i))){
    if(r>limit){s.x*=limit/r;s.z*=limit/r}
    return false;
  }
  const a=islands[i],side=Math.max(-1.88,Math.min(1.88,near.x));
  const along=area?s.z:a.d-near.z;
  if(along<=limit){
    s.span=0;return false;
  }
  s.span=i;
  if(!area&&i===8&&s.dusk.journey>0)s.dusk.returning=true;
  if(area)s.x=side;
  else Object.assign(s,localToMoon(i,{x:side,z:a.d-along}));
  if(along<a.d-edge(area?0:i)+.08)return false;
  s.span=0;
  if(area){
    Object.assign(s,localToMoon(i,s));
    s.yaw+=a.yaw;
    s.outer=0;s.side=s.water=s.meadow=s.library=false;
  }else{
    Object.assign(s,localFromMoon(i,s));
    s.yaw-=a.yaw;
    s.outer=i>4?i:0;s.side=i===1;s.water=i===2;s.meadow=i===3;s.library=i===4;
    if(s.side&&s.round?.won)advance(s);
    if(s.water&&s.tideWon)nextTide(s);
    if(s.meadow&&s.petals?.won)s.petals=garden(bloomLevel(s));
  }
  return true;
}
export function deckY(s:Save){
  const i=s.span;
  if(!i)return 0;
  return region(s)?bridgeHeight(i,islands[i].d-s.z)-islands[i].h:bridgeHeight(i,islands[i].d-localFromMoon(i,s).z);
}

export function goal(s: Save) {
  const area=region(s);
  if(area>4)return 'Explore '+islands[area].name;
  if(area<4&&!s.met[area])return 'Talk to '+names[area]+' for supplies';
  if(s.library)return s.alphabet.length<26?'Collect the golden letters':s.search&&complete(s.search)&&s.search.level===lastLevel?'All chapters complete':'Read the book at the entrance';
  if(s.meadow){
    if(s.petals?.won)return 'Mission complete';
    if(s.bench.length===30)return 'Play Petal Pop at the table';
    return size(s)===capacity||size(s)+s.bench.length===30?'Build the central flower table':'Find daisies, wood and screws';
  }
  if(s.water){
    if(s.tideWon)return 'Mission complete';
    if(tableReady(s))return 'Score '+tideTarget(s.tideLevel)+' at the tide table';
    return size(s)===capacity||size(s)+s.slotted.length===tileCount(s.tideLevel)?'Load the central tide table':'Find ice tiles on the water';
  }
  if (!s.side)
    return s.installed.length === 25
      ? 'Follow the paths from Lotje’s house'
      : size(s) >= capacity || s.parts.length + s.installed.length === 25
        ? 'Fit parts at the Moonweaver'
        : 'Find the machine parts';
  if (s.round?.won) return 'Mission complete';
  if (s.loaded.length === total(s)) return 'Play at the woodland loom';
  return size(s) >= capacity || s.cargo.length + s.loaded.length === total(s)
    ? 'Load the woodland loom'
    : 'Find blocks in the forest';
}
export function restore(raw: string): Save {
  const data=JSON.parse(raw);
  // Retain cargo from earlier local saves without retaining their travel code.
  if(!('bridgeParts' in data)&&Array.isArray(data.portalParts))data.bridgeParts=data.portalParts;
  delete data.portalParts;
  const s:Save={...fresh(),...data};
  s.flow=readFlow(s.flow);s.dusk=readDusk(s.dusk);
  if(s.memory&&!validMemory(s.memory))s.memory=null;
  if((data.worldVersion??1)<3&&!woven(s)&&(s.span||region(s))){
    Object.assign(s,start(false),{outer:0,span:0,storyY:0,side:false,water:false,library:false,meadow:false});
  }
  s.worldVersion=3;
  if(s.outer&&(!Number.isInteger(s.outer)||s.outer<5||s.outer>=islands.length))throw Error('Island');
  if(!data.worldVersion){
    if(s.span){
      const i=s.span,p=region(s)?s:localFromMoon(i,s);
      const along=region(s)?p.z:islands[i].d-p.z;
      const d=rim+(along-rim)*(islands[i].d-2*rim)/(108-2*rim);
      Object.assign(s,region(s)?{z:d}:localToMoon(i,{x:p.x,z:islands[i].d-d}));
    }
    s.wreath=[];s.bridgeParts=[];s.drops=[];
  }
  ;[s.parts.length+s.installed.length,s.loaded.length+s.cargo.length+s.level,
    s.slotted.length+s.tiles.length+s.tideLevel-1,s.bench.length+s.benchBag.length]
    .forEach((progress,i)=>{if(progress)s.met[i]=true});
  s.avatar.gender??=0;
  if(!('fitted' in data)){
    // Earlier builds opened a different bridge before Whisperwood.
    // Keep the puzzle and score for when the new machine is ready.
    s.drops=[];s.charged=[];
    if(s.water){s.water=false;Object.assign(s,start(false))}
    s.tideWon=false;
    if(!s.side)for(const id of Object.keys(s.locations))if(+id>=25)delete s.locations[+id];
  }
  if(!Number.isSafeInteger(s.tideLevel)||s.tideLevel<1)throw Error('Level');
  const drops=[...s.drops,...s.charged];
  if(drops.some(k=>k<10)||s.parts.length+s.drops.length+s.bridgeParts.length>capacity||
    (s.tideWon&&s.slotted.length!==tileCount(s.tideLevel))||(s.tide&&s.tide.cells.length!==16))throw Error('WaterExpress');
  if (!Number.isInteger(s.level) || s.level < 0 || size(s) > capacity) throw Error('Inventory');
  for (const [a, n] of [
    [s.alphabet,26],
    [[...s.wreath,...s.arch],40],
    [[...s.benchBag,...s.bench],30],
    [drops,30],
    [[...s.bridgeParts,...s.fitted],10],
    [[...s.tiles,...s.slotted],tileCount(s.tideLevel)],
    [[...s.parts, ...s.installed], 25],
    [[...s.cargo, ...s.loaded], total(s)],
  ] as [number[], number][]) {
    if (new Set(a).size !== a.length || a.some((k) => !Number.isInteger(k) || k < 0 || k >= n))
      throw Error('Inventory');
  }
  if (
    (s.round && s.loaded.length !== total(s)) ||
    ![s.x, s.z, s.yaw].every(Number.isFinite) ||
    (!s.span&&Math.hypot(s.x,s.z)>33)
  )
    throw Error('Location');
  if(s.span){
    const i=s.span,area=region(s);
    if(!Number.isInteger(i)||i<1||i>=islands.length||!openTo(s,i)||(area&&(area!==i||!canReturn(s))))throw Error('Bridge');
    const p=area?s:localFromMoon(i,s);
    if(Math.abs(p.x)>1.9||p.z<edge(i)-.3||p.z>islands[i].d-31.55)throw Error('Off deck');
  }
  if(s.search&&(s.alphabet.length!==26||!validSearch(s.search)))throw Error('Word search');
  // Apply shared migrations before any island-specific return.
  s.settings={...settings,...s.settings};
  if(!Array.isArray(s.packets))s.packets=[];
  s.packets=[...new Set(s.packets.filter(i=>Number.isInteger(i)&&i>=0&&i<packets.length))];
  if(s.memory&&!('packets' in data)){s.metCody=true;s.packets=seq(packets.length)}
  if(s.outer!==6||s.span)s.inBarn=false;
  if(s.library){
    if(!s.span&&(!('storyY' in data)||storyFloor(s.x,s.z,s.storyY)===null))Object.assign(s,libraryStart,{storyY:0});
    if(s.meadow||s.water||s.side)throw Error('Storybook');
    return s;
  }
  s.met[3]??=false;s.met[4]??=false;
  if(s.petals){
    const g=s.petals;
    if(s.bench.length!==30||!Number.isSafeInteger(g.level)||g.level<1||
      !Array.isArray(g.flowers)||g.won!==(g.flowers.length===0)||
      ![0,1].includes(g.offset)||![g.next,g.current,...g.flowers.map(b=>b.color)].every(
        c=>Number.isInteger(c)&&c>=0&&c<6
      ))throw Error('Petal Pop');
  }
  if(s.meadow){
    if(s.water)throw Error('Daisyvale');
    return s;
  }
  if(s.water){
    if(distance(s,houses[2])<3.55)Object.assign(s,waterStart);
    return s;
  }
  if(s.outer===6&&!s.span&&!canStand(s.x,s.z,s.inBarn))Object.assign(s,s.inBarn?{x:0,z:0}:{x:0,z:13});
  if(s.outer)return s;
  if(distance(s,houses[+s.side])<houses[+s.side].r+.25 || (s.side && trees.some(t=>distance(s,t)<t.r+.25))) Object.assign(s,start(s.side));
  return s;
}
export function read() {
  try {
    const raw = localStorage.getItem(key);
    return raw ? restore(raw) : null;
  } catch {
    return null;
  }
}
