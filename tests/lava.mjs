import assert from 'node:assert/strict'
import {puzzle,trace,openings,rotate,linked,fixed,solve,hint,beginFlow,currentBoard,finishFlow,timeLimit,moveLimit,totalFlows} from '../src/lava.ts'
import {fresh,restore} from '../src/data.ts'
const save=fresh(),p=save.flow
for(let id=0;id<totalFlows;id++){
 const b=puzzle(id),size=[4,5,6,8][Math.floor(id/4)]
 assert.equal(b.n,size)
 assert.equal(b.tiles.length,size*size)
 assert.equal(p.unlocked,Math.floor(id/4))
 assert.equal(trace(b).win,false)
 const a=beginFlow(id,0)
 for(const t of b.tiles){
   if(a.moves+4>moveLimit(b,0))Object.assign(a,beginFlow(id,0))
   const start=openings(t),count=a.moves
   if(fixed(b,t.index)){
     assert.equal(rotate(b,a,t.index),false)
     assert.equal(a.moves,count)
   }else{
     for(let k=0;k<4;k++){
       const prior=openings(t)
       assert.ok(rotate(b,a,t.index))
       assert.equal(openings(t),((prior<<1)|(prior>>3))&15)
     }
     assert.equal(openings(t),start)
   }
 }
 assert.equal(finishFlow(p,a),0)
 const sol=solve(b)
 assert.equal(sol.plan.reduce((n,x)=>n+x),b.optimal)
 for(const mode of [0,1,2,3]){
   const attempt=beginFlow(id,mode),board=currentBoard(attempt)
   assert.ok(moveLimit(board,mode)>=b.optimal)
   if(mode===2){assert.equal(hint(board,attempt),-1);assert.equal(attempt.hints,false)}
   if(!mode)assert.ok(hint(board,attempt)>=0)
   for(let i=0;i<sol.plan.length;i++)for(let j=0;j<sol.plan[i];j++)assert.ok(rotate(board,attempt,i))
   assert.equal(attempt.moves,b.optimal)
   const {win,path}=trace(board)
   assert.ok(win)
   assert.equal(path[0],b.source);assert.equal(path.at(-1),b.goal)
   for(let i=1;i<path.length;i++){
     const d=[-size,1,size,-1].indexOf(path[i]-path[i-1])
     assert.ok(linked(board,path[i-1],d))
   }
   if(mode===1)assert.equal(rotate(board,attempt,1),false)
   if(mode===3){attempt.seconds=timeLimit(board)+1;assert.equal(finishFlow(p,attempt),0);attempt.seconds=1}
   p.attempt=attempt
   assert.equal(trace(currentBoard(restore(JSON.stringify(save)).flow.attempt)).win,true)
   assert.equal(finishFlow(p,attempt),mode?3:2)
 }
 assert.deepEqual(p.scores[id],{stars:3,moves:b.optimal,challenges:[1,2,3]})
}
assert.equal(p.restored,1)
assert.equal(p.rewards.length,4)
assert.deepEqual(restore(JSON.stringify(save)).flow,p)
const a=beginFlow(0,0),b=currentBoard(a)
for(let i=0;i<4;i++)rotate(b,a,1)
for(const [i,n] of solve(b).plan.entries())for(let j=0;j<n;j++)rotate(b,a,i)
assert.equal(finishFlow(p,a),1)
assert.equal(p.scores[0].stars,3)
const broken=puzzle(0)
broken.tiles[1]={index:1,kind:'straight',rotation:0}
assert.equal(linked(broken,0,1),false)
assert.deepEqual(trace(broken),{path:[0],side:1,win:false})
save.flow.attempt={...a,turns:[1,2]}
assert.equal(restore(JSON.stringify(save)).flow.attempt,null)
console.log('16 verified boards, 64 challenge runs, clockwise turns, limits, reciprocal connections, hints, stars, rewards and save restoration passed')
