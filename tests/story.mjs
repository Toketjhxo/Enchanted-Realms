import {cross} from './cross.mjs';
import {storyFloor} from '../src/stairs.ts';
import assert from 'node:assert/strict';
import {generate,validSearch,selectWord,complete} from '../src/words.ts';
import {forestPath,waterPath,flowerPath,bookPath,holes,houses,origin,distance,fresh,
  libraryExit,letterPads,bookGate,spots,collect,region,restore,storyLevel} from '../src/data.ts';
const previous=[];
for(const route of [forestPath,waterPath,flowerPath,bookPath]){
  const path=[];
  for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i];
    for(let j=0;j<=16;j++){
      const p={x:a.x+(b.x-a.x)*j/16,z:a.z+(b.z-a.z)*j/16};
      if(distance(p,origin)<1.62)continue;
      for(const h of [...holes[0],houses[0]])assert.ok(distance(p,h)>h.r+1.23);
      for(const q of previous)assert.ok(distance(p,q)>1.8);
      path.push(p);
    }
  }
  previous.push(...path);
}
assert.equal(letterPads.length,26);
for(const pad of letterPads){
  assert.equal(storyFloor(pad.x,pad.z,pad.y),pad.y);
  assert.ok(distance(pad,libraryExit)>4);
}
const old=fresh();delete old.avatar.gender;delete old.search;delete old.alphabet;delete old.library;
const original=restore(JSON.stringify(old));
assert.equal(original.avatar.gender,0);assert.equal(region(original),0);
assert.equal(spots(original).filter(p=>p.kind==='part').length,0);original.met[0]=true;
assert.equal(spots(original).filter(p=>p.kind==='part').length,25);
original.installed=Array.from({length:25},(_,i)=>i);original.x=bookGate.x;original.z=bookGate.z;assert.ok(cross(original,4));
assert.equal(original.library,true);
const test=fresh();test.library=true;
for(const p of spots(test).filter(p=>p.kind==='letter')){
  test.x=p.x;test.z=p.z;test.storyY=p.y;assert.ok(collect(test,p));assert.ok(!collect(test,p));
}
assert.equal(test.alphabet.length,26);Object.assign(test,{x:0,z:31.6,storyY:0});assert.ok(cross(test,4));
for(let chapter=1;chapter<=10;chapter++){
  for(let attempt=0;attempt<10;attempt++){
    const g=generate(chapter);test.search=g;
    assert.equal(g.entries.length,chapter*10);
    assert.ok(validSearch(g));
    assert.equal(storyLevel(test),chapter);
    for(const [j,{start,end}] of g.entries.entries()){
      assert.equal(selectWord(g,start,start),false);
      assert.ok(j%2?selectWord(g,start,end):selectWord(g,end,start));
      assert.ok(!selectWord(g,start,end));
    }
    assert.ok(complete(g));assert.ok(validSearch(g));
    assert.equal(storyLevel(test),Math.min(10,chapter+1));
  }
}
assert.throws(()=>generate(11));
console.log('Four separate routes, safe letters, save defaults, all 100 boards and 5500 word selections passed');
