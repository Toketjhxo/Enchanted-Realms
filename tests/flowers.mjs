import {cross} from './cross.mjs';
import {storyFloor} from '../src/stairs.ts';
import assert from 'node:assert/strict';
import {bookGate,bookOpen,bookPath,fields,fresh,collect,restore,transfer,seq,fall,spots,origin,size,flowerGate,gardenExit,
  buildArch,bloomLevel,bloomOpen,supplies,springReady,flowerPath,holes,distance,region,checkTideWin,
  shore,homeSpawn,benchPads,nextTide} from '../src/data.ts';
import {begin} from '../src/rules.ts';
import {newTide} from '../src/tide.ts';
import {garden,shoot,aim,patience} from '../src/petals.ts';
import {navigation} from '../src/roam.ts';

let s=fresh();
const near=p=>Object.assign(s,{x:p.x,z:p.z});
const reload=()=>s=restore(JSON.stringify(s));
const items=()=>spots(s).filter(p=>p.kind==='archItem'||p.kind==='benchItem');
function take(n){
  for(let i=0;i<n;i++){
    const p=items()[0];
    Object.assign(s,{x:p.x,z:p.z});
    assert.ok(collect(s,p));
    assert.ok(!collect(s,p));
  }
}
near(flowerGate);assert.ok(!cross(s,3));assert.equal(items().length,0);
assert.ok(spots(s).includes(bookGate));assert.ok(!bookOpen(s));
assert.ok(fields[0].every(p=>distance(p,bookGate)>3.4));
s.installed=seq(25);s.loaded=seq(20);s.side=true;
s.round={...begin(s),won:true,over:true};s.side=false;
s.charged=seq(20).map(i=>10+i);s.fitted=seq(10);
assert.ok(!springReady(s));assert.equal(items().length,0);
s.water=true;s.slotted=seq(20);s.tide={...newTide(),score:248};
assert.ok(!checkTideWin(s));
s.tide.score=252;assert.ok(checkTideWin(s));
assert.equal(items().length,0);near(shore);assert.ok(cross(s,2));
const old=JSON.parse(JSON.stringify(s));
for(const k of ['meadow','arch','wreath','bench','benchBag','petals'])delete old[k];
old.met.length=3;s=restore(JSON.stringify(old));
assert.ok(springReady(s));assert.equal(items().length,40);
const unique=()=>new Set(items().map(p=>p.x+','+p.z)).size;
take(10);assert.equal(size(s),10);assert.equal(fall(s),10);reload();
assert.equal(unique(),40);
for(let i=0;i<4;i++){
  take(10);near(origin);buildArch(s);assert.equal(size(s),10);
  near(flowerGate);assert.ok(!cross(s,3));buildArch(s);reload();
  assert.equal(s.arch.length,10*(i+1));assert.equal(bloomOpen(s),i===3);
}
assert.deepEqual(supplies(s.arch,false).map(i=>i.count),[25,15]);
for(const path of [flowerPath,bookPath])for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];
  for(let j=0;j<=100;j++)for(const h of holes[0]){
    assert.ok(distance(h,{x:a.x+(b.x-a.x)*j/100,z:a.z+(b.z-a.z)*j/100})>h.r+1);
  }
}
assert.ok(cross(s,3));reload();assert.equal(region(s),3);
assert.equal(benchPads.length,30);assert.equal(unique(),30);
assert.ok(!cross(s,1)&&!nextTide(s)&&!cross(s,2));
near(gardenExit);assert.ok(!cross(s,3));
for(let i=0;i<3;i++){
  take(10);assert.equal(fall(s),0);assert.equal(size(s),10);
  near(gardenExit);transfer(s);assert.equal(size(s),10);
  near(origin);transfer(s);reload();assert.equal(s.bench.length,10*(i+1));
}
assert.deepEqual(supplies(s.bench,true).map(i=>i.count),[10,10,10]);
const nav=navigation(3);
assert.ok(nav.points.length>2300);
for(const p of nav.points.slice(0,100))assert.deepEqual(nav.route(p).at(-1),nav.entry);
const tile=(row,col,color)=>({row,col,color});
const g={...garden(1),current:0,next:1,flowers:[tile(0,4,0),tile(0,5,0)]};
assert.ok(aim(g,1.1).path.length>2);
s.petals=g;assert.ok(!bookOpen(s));near(gardenExit);assert.ok(!cross(s,3));
const win=shoot(g,0);assert.equal(win.removed.length,3);assert.ok(win.game.won);
assert.equal(win.game.score,30);assert.equal(g.shots,0);
const hanging=shoot({...g,flowers:[...g.flowers,tile(1,3,1),tile(2,3,2)]},0);
assert.ok(hanging.game.won);assert.equal(hanging.game.score,70);
const miss=shoot({...g,current:1,misses:patience(1)-1},0);
assert.equal(miss.game.offset,1);assert.equal(miss.game.flowers.length,12);
const low=shoot({...g,flowers:seq(13).map(row=>tile(row,4,1))},0);
assert.ok(low.game.lost);assert.equal(shoot(low.game,0).game,low.game);
s.petals=win.game;reload();assert.ok(bookOpen(s));assert.ok(cross(s,3));
assert.equal(region(s),0);assert.ok(distance(s,flowerGate)<1);assert.equal(bloomLevel(s),2);
assert.ok(bloomOpen(s));assert.equal(s.bench.length,30);
assert.ok(bookOpen(s));s.petals=garden(2);reload();assert.ok(bookOpen(s));
console.log('Storybook unlock and persistence, Daisyvale gates, old saves, crater, recipes, route, Pippa, bounce, groups, falling flowers, defeat and victory passed.');
