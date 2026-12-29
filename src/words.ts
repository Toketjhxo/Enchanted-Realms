export type Entry={word:string;start:number;end:number};
export type Search={level:number;width:number;cells:string;entries:Entry[];found:string[]};
export const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const lastLevel=10;
const vocabulary=`ACORN ANCHOR APPLE APRIL ARCH ARTIST AUTUMN BADGER BAKERY BALLET
BASKET BEACON BEAR BELL BERRY BIRCH BLANKET BLOOM BLUEBELL BOAT BONNET BOOK
BOOTS BREEZE BRIDGE BROOK BUTTON CANDLE CASTLE CHERRY CHEST CLOUD CLOVER
COMET COOKIE CORAL COTTAGE CRICKET CROWN CRYSTAL DAISY DANCE DAWN DEER
DIAMOND DOLPHIN DRAGON DREAM DRESS DRUM DUSK EAGLE EARTH ECHO EMBER
FAIRY FEATHER FERN FIELD FLOWER FLUTE FOREST FROST GARDEN GLOW GOLD
GRAPE GRASS HAMMER HARP HAZEL HEART HEDGE HONEY HORSE HOUSE ISLAND
JASMINE JEWEL KITE KITTEN LAKE LANTERN LEAF LEGEND LETTER LIBRARY
LIGHT LILAC LILY LION LUCK LUNAR MAGIC MAPLE MEADOW MELODY MIRROR MIST
MOON MOSS MUSIC OCEAN OLIVE ORANGE ORCHID OTTER PAINT PAPER PEACH
PEARL PENCIL PENGUIN PETAL PLANET PLUM POCKET POEM POND POPPY PORTAL
PRINCE QUILL RABBIT RAINBOW READER RIBBON RIVER ROBIN ROCKET ROSE
SAILOR SAND SHELL SHINE SILVER SKY SNOW SONG SPARK SPRING STAR STORY
SUMMER SUNSET SWAN TABLE TEAPOT TIGER TOWER TRAIN TREE TULIP TURTLE
VELVET VIOLET WATER WHALE WHISPER WILLOW WINDOW WING WINTER WISH
WIZARD WOOD WREN ZEBRA`.split(/\s+/);
const int=(n:number)=>Math.floor(Math.random()*n);
export function line(start:number,end:number,width:number){
  const dx=end%width-start%width,dy=Math.floor(end/width)-Math.floor(start/width);
  if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return [];
  const step=Math.sign(dx)+width*Math.sign(dy);
  return Array.from({length:Math.max(Math.abs(dx),Math.abs(dy))+1},(_,i)=>start+i*step);
}
export function generate(level:number):Search{
  if(!Number.isInteger(level)||level<1||level>lastLevel)throw Error('Storybook level');
  const width=10+2*level;
  const pool=[...vocabulary];
  const words=Array.from({length:level*10},()=>pool.splice(int(pool.length),1)[0])
    .sort((a,b)=>b.length-a.length);
  const vectors=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]];
  // Place longer words first. Only equal letters may share a square.
  for(let attempt=0;;attempt++){
    const cells=Array<string>(width*width).fill('');
    const entries:Entry[]=[];
    for(const word of words){
      const len=word.length-1;
      const place=(start:number,step:number)=>{
        if([...word].some((c,i)=>cells[start+i*step]&&cells[start+i*step]!==c))return false;
        [...word].forEach((c,i)=>cells[start+i*step]=c);
        entries.push({word,start,end:start+len*step});return true;
      };
      let placed=false;
      for(let j=0;j<320&&!placed;j++){
        const [dx,dy]=vectors[int(level<3?3:level<5?5:8)];
        const x=int(width-Math.abs(dx)*len)+(dx<0?len:0);
        const y=int(width-Math.abs(dy)*len)+(dy<0?len:0);
        placed=place(x+y*width,dx+width*dy);
      }
      if(!placed){
        // Exhaustive search also handles a very unlucky sequence of random choices.
        for(let i=0;i<cells.length&&!placed;i++){
          if(i%width+len<width)placed=place(i,1);
          if(!placed&&Math.floor(i/width)+len<width)placed=place(i,width);
        }
      }
      if(!placed)break;
    }
    if(entries.length===words.length)return {level,width,cells:cells.map(c=>c||alphabet[int(26)]).join(''),
      entries:entries.sort((a,b)=>a.word.localeCompare(b.word)),found:[]};
    if(attempt===8)throw Error('Unable to fit words');
  }
}
export const complete=(g:Search)=>g.found.length===g.entries.length;
export function selectWord(g:Search,a:number,b:number){
  const path=line(a,b,g.width);
  if(!path.length||path.some(i=>i<0||i>=g.cells.length))return false;
  const text=path.map(i=>g.cells[i]).join(''),reverse=[...text].reverse().join('');
  const entry=g.entries.find(e=>(e.word===text||e.word===reverse)&&!g.found.includes(e.word));
  if(!entry)return false;
  entry.start=entry.word===text?a:b;entry.end=entry.word===text?b:a;
  g.found.push(entry.word);return true;
}
export function validSearch(g:Search){
  return Number.isInteger(g.level)&&g.level>=1&&g.level<=lastLevel&&g.width===10+2*g.level&&
    /^[A-Z]+$/.test(g.cells)&&g.cells.length===g.width**2&&g.entries.length===10*g.level&&
    new Set(g.entries.map(e=>e.word)).size===g.entries.length&&new Set(g.found).size===g.found.length&&
    g.found.every(w=>g.entries.some(e=>e.word===w))&&g.entries.every(e=>
      [e.start,e.end].every(i=>Number.isInteger(i)&&i>=0&&i<g.cells.length)&&
      line(e.start,e.end,g.width).map(i=>g.cells[i]).join('')===e.word);
}
