// Directions run clockwise from north. A bit is an open edge.
export const tiers=['Little Sparks','Flow Master','Magma Master','Volcano Legend']
export const modes=['Classic','Perfect Flow','No Help Needed','Speed of Magma'] as const
export const perTier=4, totalFlows=perTier*tiers.length
const widths=[4,5,6,8]
const shapes={source:2,goal:8,straight:5,bend:3,tee:11,cross:15}
export type Tile={index:number,kind:keyof typeof shapes,rotation:number}
export type Board={id:number,n:number,tiles:Tile[],source:number,goal:number,optimal:number}
export type Attempt={id:number,mode:number,turns:number[],moves:number,hints:boolean,seconds:number}
export type RecordFlow={stars:number,moves:number,challenges:number[]}
export type Progress={scores:Record<number,RecordFlow>,attempt:Attempt|null,unlocked:number,rewards:string[],restored:number}
export const emptyFlow=():Progress=>({scores:{},attempt:null,unlocked:0,rewards:[],restored:0})
export const tierOf=(id:number)=>Math.floor(id/perTier)
export const timeLimit=(b:Board)=>45+5*b.optimal
export const moveLimit=(b:Board,mode:number)=>mode===1?b.optimal:b.n===8?b.optimal+Math.ceil(b.optimal*.4):Infinity
export function openings(tile:Tile,extra=0){
 const m=shapes[tile.kind],r=(tile.rotation+extra)%4
 return ((m<<r)|(m>>(4-r)))&15
}
export function neighbor(b:Board,i:number,d:number){
 if((d===1&&i%b.n===b.n-1)||(d===3&&i%b.n===0))return -1
 const j=i+[-b.n,1,b.n,-1][d]
 return j<0||j>=b.tiles.length?-1:j
}
export const fixed=(b:Board,i:number)=>i===b.source||i===b.goal
export function linked(b:Board,i:number,d:number){
 const j=neighbor(b,i,d)
 return j>=0 && !!(openings(b.tiles[i])&1<<d) && !!(openings(b.tiles[j])&1<<(d^2))
}
export function trace(b:Board){
 const queue=[b.source],parent=new Map([[b.source,-1]])
 let block=-1,side=-1
 for(const i of queue){
   if(i===b.goal)break
   for(let d=0;d<4;d++){
     if(!(openings(b.tiles[i])&1<<d))continue
     if(!linked(b,i,d)){
       if(block<0){block=i;side=d}
       continue
     }
     const next=neighbor(b,i,d)
     if(!parent.has(next)){parent.set(next,i);queue.push(next)}
   }
 }
 const win=parent.has(b.goal),path:number[]=[]
 for(let i=win?b.goal:block>=0?block:queue.at(-1)!;i!==-1;i=parent.get(i)!)path.unshift(i)
 return {win,path,side:win?-1:side}
}

// Shortest rotation cost for each directed entry, ignoring revisits, is a
// lower bound. Search only simple paths to avoid counting a tile twice.
export function solve(b:Board){
 const count=b.tiles.length,lower=new Float64Array(4*count).fill(Infinity)
 const edges=Array.from({length:4*count},(_,state)=>{
   const i=state>>2,enter=state%4,out:{next:number,cost:number}[]=[]
   if(i===b.goal&&enter===3)lower[state]=0
   if(fixed(b,i))return out
   for(let d=0;d<4;d++){
     const j=neighbor(b,i,d)
     if(j<0||j===b.source||d===enter)continue
     const pair=(1<<d)|(1<<enter)
     for(let r=0;r<4;r++)if((openings(b.tiles[i],r)&pair)===pair){
       out.push({next:4*j+(d^2),cost:r});break
     }
   }
   return out
 })
 for(let pass=0;pass<count*4;pass++){
   let change=false
   edges.forEach((list,i)=>{for(const e of list)if(e.cost+lower[e.next]<lower[i]){
     lower[i]=e.cost+lower[e.next];change=true
   }})
   if(!change)break
 }
 for(const list of edges)list.sort((a,c)=>a.cost+lower[a.next]-c.cost-lower[c.next])
 const seen=new Set([b.source]),turns=new Array(count).fill(0)
 let cost=Infinity,plan:number[]=[]
 function visit(state:number,spent:number){
   const i=state>>2
   if(seen.has(i)||spent+lower[state]>=cost)return
   if(i===b.goal){cost=spent;plan=turns.slice();return}
   seen.add(i)
   for(const e of edges[state]){
     turns[i]=e.cost;visit(e.next,spent+e.cost)
   }
   turns[i]=0;seen.delete(i)
 }
 visit((b.source+1)*4+3,0)
 return {cost,plan}
}
const boards=new Map<number,Board>()
export function puzzle(id:number):Board{
 if(!Number.isInteger(id)||id<0||id>=totalFlows)throw Error('Unknown network')
 const cached=boards.get(id)
 if(cached)return {...cached,tiles:cached.tiles.map(t=>({...t}))}
 const tier=tierOf(id),n=widths[tier]
 let seed=(id+1)*96571
 const roll=(max:number)=>Math.floor(max*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))
 for(let trial=0;trial<500;trial++){
   const source=(id%2?n-1:0)*n,goal=n*n-1-source
   const tiles=Array.from({length:n*n},(_,index):Tile=>({index,rotation:roll(4),kind:roll(3)?'bend':'straight'}))
   const b={id,n,tiles,source,goal,optimal:0}
   tiles[source]={index:source,kind:'source',rotation:0}
   tiles[goal]={index:goal,kind:'goal',rotation:0}
   // Carve a guaranteed route between the two outward columns.
   let x=1,y=source/n
   const route=[source,source+1]
   for(;x<n-1;x++){
     const nextY=x===n-2?Math.floor(goal/n):tier===0?roll(n):roll(2)?roll(Math.ceil(n/2)):n-1-roll(Math.ceil(n/2))
     while(y!==nextY){y+=Math.sign(nextY-y);route.push(y*n+x)}
     route.push(y*n+x+1)
   }
   for(let k=1;k<route.length-1;k++){
     const i=route[k]
     tiles[i].kind=route[k+1]+route[k-1]===2*i?'straight':'bend'
   }
   const pool=tiles.filter(t=>!fixed(b,t.index))
   for(let k=0;k<[0,4,9,17][tier];k++){
     const t=pool.splice(roll(pool.length),1)[0]
     t.kind=k<[0,1,2,4][tier]?'cross':'tee'
   }
   const {cost,plan}=solve(b)
   if(!isFinite(cost)||cost<[3,6,9,13][tier]+id%4)continue
   const solved={...b,tiles:tiles.map(t=>({...t,rotation:(t.rotation+plan[t.index])%4}))}
   const check=trace(solved)
   if(!check.win||trace(b).win||check.path.length<[7,9,12,17][tier])continue
   b.optimal=cost;boards.set(id,b);return puzzle(id)
 }
 throw Error('Could not verify this network')
}
export function beginFlow(id:number,mode:number):Attempt{
 const b=puzzle(id)
 return {id,mode,turns:b.tiles.map(()=>0),moves:0,hints:false,seconds:0}
}
export function currentBoard(a:Attempt){
 const b=puzzle(a.id)
 for(const t of b.tiles)t.rotation=(t.rotation+a.turns[t.index])%4
 return b
}
export function rotate(b:Board,a:Attempt,i:number){
 if(a.id!==b.id||!b.tiles[i]||fixed(b,i)||a.moves>=moveLimit(b,a.mode)||a.mode===3&&a.seconds>=timeLimit(b))return false
 b.tiles[i].rotation=(b.tiles[i].rotation+1)%4
 a.turns[i]++;a.moves++;return true
}
export function hint(b:Board,a:Attempt){
 if(a.mode===2)return -1
 const {plan}=solve(b)
 const solved={...b,tiles:b.tiles.map(t=>({...t,rotation:(t.rotation+plan[t.index])%4}))}
 const i=trace(solved).path.find(index=>plan[index]>0)??-1
 if(i>=0)a.hints=true
 return i
}
function progress(p:Progress){
 const count=Object.keys(p.scores).length
 p.unlocked=0
 while(p.unlocked<3&&Array.from({length:4},(_,i)=>p.scores[p.unlocked*4+i]).every(Boolean))p.unlocked++
 p.restored=count/totalFlows
 p.rewards=['Ember lanterns','Fire lilies','Basalt bench','Sunstone cuff'].filter((_,i)=>count>=[1,4,8,16][i])
}
export function finishFlow(p:Progress,a:Attempt){
 const b=currentBoard(a)
 if(tierOf(a.id)>p.unlocked||!trace(b).win||a.moves>moveLimit(b,a.mode)||a.mode===3&&a.seconds>timeLimit(b)||a.mode===2&&a.hints)return 0
 const stars=a.moves<=b.optimal?(a.hints?2:3):1
 const prev=p.scores[a.id],challenges=new Set(prev?.challenges)
 if(a.mode)challenges.add(a.mode)
 p.scores[a.id]={stars:Math.max(prev?.stars??0,stars),moves:Math.min(prev?.moves??Infinity,a.moves),challenges:[...challenges]}
 p.attempt=null;progress(p);return stars
}
export function readFlow(raw:Progress|undefined){
 const p=emptyFlow()
 for(let id=0;id<totalFlows;id++){
   const s=raw?.scores?.[id]
   if(s&&[1,2,3].includes(s.stars)&&Number.isSafeInteger(s.moves)&&s.moves>=puzzle(id).optimal)
     p.scores[id]={stars:s.stars,moves:s.moves,challenges:[1,2,3].filter(c=>Array.isArray(s.challenges)&&s.challenges.includes(c))}
 }
 progress(p)
 const a=raw?.attempt
 if(a&&Number.isInteger(a.id)&&a.id>=0&&tierOf(a.id)<=p.unlocked&&[0,1,2,3].includes(a.mode)){
   const b=puzzle(a.id)
   if(Array.isArray(a.turns)&&a.turns.length===b.tiles.length&&a.turns.every((t,i)=>Number.isSafeInteger(t)&&t>=0&&(!fixed(b,i)||!t))&&
      a.turns.reduce((x,y)=>x+y,0)===a.moves&&a.moves<=moveLimit(b,a.mode)&&Number.isFinite(a.seconds)&&a.seconds>=0&&typeof a.hints==='boolean')p.attempt=a
 }
 return p
}
