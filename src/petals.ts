export type Bloom={row:number;col:number;color:number};
export type GardenGame={
  flowers:Bloom[];offset:number;current:number;next:number;level:number;
  score:number;misses:number;shots:number;won:boolean;lost:boolean;
};
export const launch={x:180,y:486};
export const colors=['#ed829e','#6fc6bb','#f6c659','#b194e8','#72aeee','#ef9861'];
export const patience=(level:number)=>Math.max(3,7-level);
const choose=<T>(list:T[])=>list[Math.floor(Math.random()*list.length)];
const palette=(level:number)=>colors.slice(0,Math.min(6,3+Math.floor(level/2))).map((_,i)=>i);
function rowOf(row:number,offset:number,level:number){
  const pool=palette(level);
  let color=choose(pool);
  return Array.from({length:10-((row+offset)%2)},(_,col)=>{
    if(col%2===0||Math.random()<.18)color=choose(pool);
    return {row,col,color};
  });
}
export function garden(level:number):GardenGame{
  const flowers=Array.from({length:Math.min(7,4+Math.floor((level-1)/2))},(_,j)=>rowOf(j,0,level)).flat();
  return {flowers,level,offset:0,current:choose(flowers).color,next:choose(flowers).color,
    score:0,misses:0,shots:0,won:false,lost:false};
}
export function centre(b:Pick<Bloom,'row'|'col'>,offset:number){
  return {x:18+36*b.col+18*((b.row+offset)%2),y:18+Math.sqrt(972)*b.row};
}
const id=(b:Bloom)=>b.row*10+b.col;
function neighbors(b:Bloom,offset:number){
  const k=(b.row+offset)%2;
  return [[0,-1],[0,1],[-1,k-1],[-1,k],[1,k-1],[1,k]].map(([r,c])=>({
    row:b.row+r,col:b.col+c,color:b.color
  })).filter(p=>p.row>=0&&p.col>=0&&p.col<10-((p.row+offset)%2));
}
function cluster(all:Bloom[],seeds:Bloom[],offset:number){
  const cells=new Map(all.map(b=>[id(b),b]));
  const found=new Set(seeds);
  for(const b of found)for(const n of neighbors(b,offset)){
    const item=cells.get(id(n));
    if(item)found.add(item);
  }
  return found;
}
// Trace the centre of a moving flower against walls and stationary petals.
export function aim(game:GardenGame,angle:number){
  const a=Math.max(-1.22,Math.min(1.22,angle));
  let dx=Math.sin(a),dy=-Math.cos(a),x=launch.x,y=launch.y;
  const path=[launch], {offset,flowers}=game;
  const occupied=new Set(flowers.map(id));
  for(;;){
    const wall=dx>0?(342-x)/dx:dx<0?(18-x)/dx:Infinity;
    const ceiling=(18-y)/dy;
    let length=Math.min(wall,ceiling), hit:Bloom|undefined;
    for(const f of flowers){
      const p=centre(f,offset), rx=p.x-x,ry=p.y-y;
      const along=rx*dx+ry*dy,disc=35.6**2-(rx*dy-ry*dx)**2;
      if(disc<0||along<=0)continue;
      const t=along-Math.sqrt(disc);
      if(t>=0&&t<length){length=t;hit=f}
    }
    x+=dx*length;y+=dy*length;
    path.push({x,y});
    if(!hit&&wall<ceiling){dx=-dx;continue}
    const options=hit?neighbors(hit,offset):Array.from({length:10-offset},(_,col)=>({row:0,col,color:0}));
    const dist=(b:Bloom)=>{const p=centre(b,offset);return Math.hypot(p.x-x,p.y-y)};
    const slot=options.filter(b=>!occupied.has(id(b))).sort((a,b)=>dist(a)-dist(b))[0];
    if(!slot) return {path,flower:null};
    return {path,flower:{...slot,color:game.current}};
  }
}
export function shoot(game:GardenGame,angle:number){
  const {path,flower}=aim(game,angle);
  const removed:Bloom[]=[];
  if(game.won||game.lost)return {game,removed,path};
  if(!flower)return {game:{...game,lost:true},removed,path};
  const g={...game,shots:game.shots+1,flowers:[...game.flowers,flower]};
  const match=cluster(g.flowers.filter(b=>b.color===flower.color),[flower],g.offset);
  if(match.size>=3){
    const rest=g.flowers.filter(f=>!match.has(f));
    const fixed=cluster(rest,rest.filter(b=>b.row===0),g.offset);
    removed.push(...g.flowers.filter(b=>!fixed.has(b)));
    g.flowers=rest.filter(b=>fixed.has(b));
    g.score+=10*match.size+20*(removed.length-match.size);
  }else if(++g.misses===patience(g.level)){
    g.misses=0;
    g.offset=1-g.offset;
    g.flowers=[...rowOf(0,g.offset,g.level),...g.flowers.map(b=>({...b,row:b.row+1}))];
  }
  g.won=!g.flowers.length;
  g.lost=g.flowers.some(f=>f.row>=13);
  if(!g.won){
    g.current=g.flowers.some(f=>f.color===g.next)?g.next:choose(g.flowers).color;
    g.next=choose(g.flowers).color;
  }
  return {game:g,removed,path};
}
