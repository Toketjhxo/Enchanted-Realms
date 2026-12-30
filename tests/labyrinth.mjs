import assert from 'node:assert/strict'
import {generateMaze, distances, adjacent, center, cellSize, dx, dz, free, advance, readDusk, freshDusk} from '../src/labyrinth.ts'

let tested=0
for(const seed of [0,1,13579,4294967295,63742,981,323817]){
 let previous
 for(const level of [...Array.from({length:100},(_,i)=>i+1),150,300,500,1000,2500]){
   const maze=generateMaze(level,seed),dist=distances(maze)
   assert.ok(!dist.includes(-1))
   assert.equal(dist[maze.exit],level+6)
   assert.equal(maze.links[maze.exit],1<<(maze.face^2))
   assert.ok(maze.links[0]&1)
   if(previous){
     assert.ok(maze.size>=previous.size)
     assert.notDeepEqual(maze.links,previous.links)
   }
   assert.deepEqual(maze,generateMaze(level,seed))
   previous=maze;tested++
   if(level>12)continue
   const walk=(x,z)=>free(maze,x,z)
   for(let i=0;i<maze.links.length;i++){
     const start=center(maze,i)
     assert.ok(walk(start.x,start.z))
     for(let d=0;d<4;d++){
       const p={...start},open=!!(maze.links[i]&1<<d)
       const hit=advance(p,dx[d]*cellSize,dz[d]*cellSize,walk)
       assert.equal(hit,!open)
       const end=open?center(maze,adjacent(maze.size,i,d)):start
       assert.ok(Math.hypot(p.x-end.x,p.z-end.z)<(open?1e-6:cellSize/2))
     }
   }
   for(const speed of [1.75,4.15,7.45]){
     const p={x:0,z:0}
     for(let i=0;i<100;i++)advance(p,-speed/25,speed/25,walk)
     assert.ok(walk(p.x,p.z)&&p.x> -1.3&&p.z<1.3)
   }
 }
}
const progress={...freshDusk(),times:[12.53,35],journey:.6,returning:true}
assert.deepEqual(readDusk(JSON.parse(JSON.stringify(progress))),progress)
assert.deepEqual(readDusk(null).times,[])
console.log(tested,'Duskspire layouts passed reachability, progression, replay and collision checks')
