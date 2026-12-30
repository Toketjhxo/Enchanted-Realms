// Cell exits run north, east, south, west. North points toward negative world Z.
export const cellSize=3.8
export const dx=[0,1,0,-1], dz=[-1,0,1,0]
export type Pos={x:number,z:number}
export type Maze={size:number,links:Uint8Array,exit:number,face:number,level:number}
export function random(seed:number){
 return (n:number)=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   return Math.floor(n*seed/4294967296)
 }
}
export function adjacent(n:number,i:number,d:number){
 const x=i%n+dx[d],y=Math.floor(i/n)-dz[d]
 return x<0||x>=n||y<0||y>=n?-1:y*n+x
}
export function distances(m:Maze){
 const dist=new Int32Array(m.links.length).fill(-1),q=[0]
 dist[0]=0
 for(const i of q)for(let d=0;d<4;d++)if(m.links[i]&1<<d){
   const j=adjacent(m.size,i,d)
   if(j<0||!(m.links[j]&1<<(d^2)))throw Error('Broken wall')
   if(dist[j]<0){dist[j]=dist[i]+1;q.push(j)}
 }
 return dist
}
// Each 2x2 square starts as a loop. Join adjacent loops along a random
// spanning tree, replacing the facing edges with two cross-connections.
// The resulting cycle supplies a long varied spine even at high levels.
function windingPath(n:number,length:number,roll:(limit:number)=>number){
 const size=n-n%2,edges=new Uint8Array(n*n)
 for(let y=0;y<size;y+=2)for(let x=0;x<size;x+=2){
   const i=y*n+x
   edges[i]=3;edges[i+1]=9;edges[i+n]=6;edges[i+n+1]=12
   if(x&&(!y||roll(2))){
     edges[i-1]^=3;edges[i]^=9;edges[i+n-1]^=6;edges[i+n]^=12
   }else if(y){
     edges[i-n]^=3;edges[i-n+1]^=9;edges[i]^=6;edges[i+1]^=12
   }
 }
 const path=[0,n]
 while(path.length<=length){
   const i=path[path.length-1]
   for(let d=0;d<4;d++)if(edges[i]&1<<d){
     const next=adjacent(n,i,d)
     if(next!==path[path.length-2]){path.push(next);break}
   }
 }
 return path
}
export function generateMaze(level:number,seed:number):Maze{
 if(!Number.isSafeInteger(level)||level<1)throw Error('Invalid level')
 const length=level+6,n=Math.ceil(Math.sqrt(15+length*2.35)),roll=random(seed^Math.imul(level,0x9e3779b1))
 // Bound the search so even long routes can be built in linear time.
 const used=new Uint8Array(n*n),path=[0,n],tried=[15,4]
 used[0]=used[n]=1
 for(let work=0;work<6*n*n&&path.length<=length;work++){
   const k=path.length-1,i=path[k],options=[]
   for(let d=0;d<4;d++){
     const j=adjacent(n,i,d)
     if(j>=0&&!used[j]&&!(tried[k]&1<<d))options.push(d)
   }
   if(!options.length){
     if(k===1)break
     used[path.pop()!]=0;tried.pop();continue
   }
   const d=options[roll(options.length)],j=adjacent(n,i,d)
   tried[k]|=1<<d;used[j]=1;path.push(j);tried.push(0)
 }
 if(path.length<=length){
   path.length=0;used.fill(0)
   for(const i of windingPath(n,length,roll)){path.push(i);used[i]=1}
 }
 const links=new Uint8Array(n*n),exit=path[length]
 function join(i:number,j:number){
   const d=[n,1,-n,-1].indexOf(j-i)
   links[i]|=1<<d;links[j]|=1<<(d^2)
   return d
 }
 let face=0
 for(let k=1;k<=length;k++)face=join(path[k-1],path[k])
 // Grow branches onto the spine. Every new cell adds exactly one edge.
 const fringe:number[]=[]
 function offer(i:number){
   for(let d=0;d<4;d++){
     const j=adjacent(n,i,d)
     if(j>=0&&!used[j])fringe.push(4*i+d)
   }
 }
 for(const i of path)if(i!==exit)offer(i)
 while(fringe.length){
   const k=roll(fringe.length),e=fringe[k],i=Math.floor(e/4),j=adjacent(n,i,e%4)
   fringe[k]=fringe[fringe.length-1];fringe.pop()
   if(!used[j]){used[j]=1;join(i,j);offer(j)}
 }
 const maze={size:n,links,exit,face,level}
 const dist=distances(maze)
 if(dist.includes(-1)||dist[exit]!==length)throw Error('Invalid labyrinth')
 return maze
}
export function center(m:Maze,i:number){return {x:i%m.size*cellSize,z:-Math.floor(i/m.size)*cellSize}}
export function cell(m:Maze,p:Pos){return Math.round(p.x/cellSize)-Math.round(p.z/cellSize)*m.size}
export function free(m:Maze,x:number,z:number){
 const a=Math.round(x/cellSize),b=Math.round(-z/cellSize)
 if(a<0||a>=m.size||b<0||b>=m.size)return false
 const mask=m.links[b*m.size+a],u=x-a*cellSize,v=z+b*cellSize,edge=cellSize/2-.686
 // Solid piers at every grid corner, even at a four-way junction.
 const side=Math.abs(u)>edge,end=Math.abs(v)>edge
 return !(side&&end)&&(!side||!!(mask&(u>0?2:8)))&&(!end||!!(mask&(v>0?4:1)))
}
export function advance(p:Pos,x:number,z:number,allowed:(x:number,z:number)=>boolean){
 const steps=Math.ceil(Math.hypot(x,z)/.095)
 let hit=false
 for(let k=0;k<steps;k++){
   if(allowed(p.x+x/steps,p.z))p.x+=x/steps;else hit=true
   if(allowed(p.x,p.z+z/steps))p.z+=z/steps;else hit=true
 }
 return hit
}
export const freshDusk=()=>({seed:Math.floor(Math.random()*4294967296),times:[] as number[],journey:0,returning:false})
export type DuskSave=ReturnType<typeof freshDusk>
export function readDusk(d:DuskSave){
 if(!d||!Number.isInteger(d.seed)||!Array.isArray(d.times)||!d.times.every(t=>Number.isFinite(t)&&t>=0))return freshDusk()
 return {seed:d.seed,times:d.times,returning:!!d.returning,journey:Number.isFinite(d.journey)?Math.max(0,Math.min(1,d.journey)):0}
}
