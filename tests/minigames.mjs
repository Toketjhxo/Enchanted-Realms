import assert from 'node:assert/strict';
import {advanceCards,choose,deal,designs,face,shape,valid} from '../src/memory.ts';
import {score,secret} from '../src/notes.ts';
import {fresh,restore,landing,stepAcross,spots,seq,transfer} from '../src/data.ts';
assert.equal(new Set(designs).size,40);
assert.deepEqual(shape(1),[4,3]);assert.deepEqual(shape(5),[4,3]);assert.deepEqual(shape(6),[4,4]);
for(let level=0;level<=61;level++){
 const r=deal(level);
 assert.ok(valid(r));
 assert.notDeepEqual(deal(level).deck,r.deck);
 if(!level||level>=56)assert.deepEqual([...r.deck].sort((a,b)=>a-b),seq(80));
 const [first,second]=r.deck.filter(id=>id%2===0);
 assert.ok(choose(r,first));assert.ok(!choose(r,second));advanceCards(r,.3);
 assert.ok(!choose(r,first));assert.equal(r.moves,0);assert.ok(choose(r,second));assert.equal(r.moves,1);
 advanceCards(r,.54);assert.equal(face(r,second),1);
 r.paused=true;const snapshot=structuredClone(r);advanceCards(r,2);assert.deepEqual(r,snapshot);
 assert.deepEqual(restore(JSON.stringify({...fresh(),memory:r})).memory,snapshot);
 r.paused=false;advanceCards(r,.47);assert.equal(r.phase,'return');
 assert.ok(!choose(r,first^1));advanceCards(r,.3);assert.equal(face(r,first),0);
 for(const id of r.deck.filter(n=>n%2===0)){
  assert.equal(r.phase,'playing');assert.ok(choose(r,id));advanceCards(r,.31);
  assert.ok(choose(r,id^1));assert.ok(!choose(r,id));advanceCards(r,.7);
  assert.ok(!choose(r,id));assert.ok(valid(r))
 }
 assert.equal(r.phase,'won');assert.equal(r.moves,r.deck.length/2+1);
 assert.ok(!valid({...r,deck:r.deck.map(()=>0)}))
}
assert.deepEqual(score([1,1,2,3],[1,2,1,1]),{exact:1,other:2});
assert.deepEqual(score([3,3,3,3],[3,3,1,1]),{exact:2,other:0});
const code=secret();assert.equal(score(code,code).exact,4);assert.notDeepEqual(secret(code),code);
for(let i=1;i<=11;i++){
 const s={...fresh(),installed:seq(24),parts:[24],...landing(i,33)};
 s.met[0]=true;
 stepAcross(s);assert.equal(s.span,0);assert.ok(spots(s).some(p=>p.kind==='machine'));
 s.x=0;s.z=2;transfer(s,true);assert.ok(!spots(s).some(p=>p.kind==='machine'));
 Object.assign(s,landing(i,33));stepAcross(s);assert.equal(s.span,i)
}
console.log('62 Memory boards, pause, reload, invalid moves, duplicate notes and all eleven Moonweaver gates passed');

import {packets,ready,useDoor} from '../src/ranch.ts';
const ranch={...fresh(),installed:seq(25),outer:6,x:0,z:13};
assert.equal(spots(ranch).some(p=>p.kind==='machine'||p.kind==='cards'),false);
ranch.metCody=true;
assert.equal(spots(ranch).filter(p=>p.kind==='cards').length,8);
ranch.packets=[0,3,6];
const partial=restore(JSON.stringify(ranch));
assert.equal(spots(partial).filter(p=>p.kind==='cards').length,5);
useDoor(partial);assert.ok(partial.inBarn&&!ready(partial));
assert.equal(spots(partial).some(p=>p.kind==='cards'),false);
useDoor(partial);assert.ok(!partial.inBarn);
const oldGame={...ranch,memory:deal(0)};
delete oldGame.packets;delete oldGame.metCody;
const resumed=restore(JSON.stringify(oldGame));
assert.ok(resumed.metCody&&ready(resumed));
assert.deepEqual(resumed.packets,seq(packets.length));
assert.deepEqual(resumed.memory,oldGame.memory);
console.log('Ranch quest visibility, partial save and previous Memory round migration passed');

for(const location of [{library:true},{water:true},{meadow:true},{outer:8},{outer:7}]){
 const legacy={...oldGame,outer:0,...location,settings:{quality:false}}
 const loaded=restore(JSON.stringify(legacy))
 assert.equal(loaded.settings.sensitivity,fresh().settings.sensitivity)
 assert.equal(loaded.settings.quality,false)
 assert.ok(loaded.metCody&&ready(loaded))
 assert.deepEqual(loaded.memory,legacy.memory)
}
