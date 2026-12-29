import {cross} from './cross.mjs';
import {storyFloor} from '../src/stairs.ts';
import assert from 'node:assert/strict';
import {arrows,completed,newTide,slide,stuck} from '../src/tide.ts';
import {tideTarget,tileCount,nextTide,tableReady,checkTideWin,groveGate,collect,charge,fall,fresh,goal,restore,shore,size,spots,waterGate,distance,origin,transfer,forestBridge,seq} from '../src/data.ts';
import {begin} from '../src/rules.ts';
import {navigation} from '../src/roam.ts';

const board=(...v)=>({...newTide(),cells:v.concat(Array(16-v.length).fill(0))});
for(let i=0;i<100;i++){
  const start=newTide();
  assert.equal(start.cells.filter(v=>v===2||v===4).length,2);
}
const still=board(2,4,8,16);
assert.equal(slide(still,arrows[0],()=>assert.fail()),still);
const four=slide(board(2,2,2,2),arrows[0],()=>.99);
assert.deepEqual(four.cells.slice(0,4),[4,4,0,0]);
assert.equal(four.cells[15],4);
assert.equal(four.score,8);
const pair=slide(board(2,2,4),arrows[0],()=>.99);
assert.deepEqual(pair.cells.slice(0,4),[4,4,0,0]);
assert.deepEqual(slide(board(0,2,2,2),arrows[2],()=>.99).cells.slice(0,4),[0,0,2,4]);
assert.equal(slide(board(4,0,0,0,4),arrows[3]).cells[12],8);
assert.equal(slide(board(4,0,0,0,4),arrows[1]).cells[0],8);
const win=slide(board(1024,1024),arrows[0]);
assert.ok(completed(win));
assert.equal(slide(win,arrows[2]),win);
assert.equal(slide({...win,endless:true},arrows[2]).turns,2);
assert.ok(stuck([2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2]));
assert.ok(!stuck([2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,4]));
assert.ok(slide(board(0,2,4,2,4,2,4,2,2,4,2,4,4,2,4,2),arrows[0],()=>.99).over);

let s=fresh();
const pickup=kind=>{
  const p=spots(s).find(t=>t.kind===kind);
  Object.assign(s,{x:p.x,z:p.z});
  assert.ok(collect(s,p));
};
function at(p){s.x=p.x;s.z=p.z}
function sync(){s=restore(JSON.stringify(s))}
const resources=()=>spots(s).filter(p=>p.kind==='bridgePart'||p.kind==='drop');
at(waterGate);
assert.equal(resources().length,0);
assert.ok(!cross(s,2));
s.installed=seq(25);
assert.equal(resources().length,0);
at(forestBridge);assert.ok(cross(s,1));
at(groveGate);assert.ok(!cross(s,1));
s.loaded=seq(20);
s.round={...begin(s),over:true,won:true};s.wins++;
assert.equal(resources().length,0);
assert.ok(cross(s,1));
assert.equal(resources().length,30);
assert.equal(new Set(resources().map(p=>p.x+':'+p.z)).size,30);
pickup('bridgePart');pickup('drop');pickup('drop');
at({x:0,z:0});transfer(s);charge(s);
assert.equal(size(s),3);
assert.equal(s.installed.length,25);
at(waterGate);charge(s);
assert.equal(s.charged.length,2);
assert.equal(s.fitted.length,1);
assert.ok(!cross(s,2));
for(let j=0;j<4;j++)pickup('bridgePart');
for(let j=0;j<4;j++)pickup('drop');
assert.equal(size(s),8);
assert.equal(fall(s),8);sync();
assert.equal(resources().length,27);
assert.equal(new Set(resources().map(p=>p.x+':'+p.z)).size,27);
while(s.charged.length<20){
  for(let j=0;j<Math.min(8,20-s.charged.length);j++)pickup('drop');
  at(waterGate);charge(s);sync();assert.ok(!cross(s,2));
}
for(let j=0;j<8;j++)pickup('bridgePart');
at(waterGate);charge(s);assert.ok(!cross(s,2));
pickup('bridgePart');at(waterGate);charge(s);sync();
assert.ok(cross(s,2));sync();
assert.match(goal(s),/ice tiles/);
assert.equal(spots(s).filter(p=>p.kind==='tile').length,20);
assert.equal(size(s),0);
at(shore);assert.ok(!cross(s,2));
for(const n of [8,8,3,1]){
  for(let j=0;j<n;j++)pickup('tile');
  assert.ok(!tableReady(s));at(shore);transfer(s);assert.equal(size(s),n);
  at({x:0,z:0});transfer(s);sync();
}
assert.ok(tableReady(s));
s.tide={...board(2,2),score:248};
assert.ok(!checkTideWin(s));
at(shore);assert.ok(!cross(s,2));
s.tide=slide(s.tide,arrows[0]);
assert.equal(s.tide.score,252);
assert.ok(checkTideWin(s));sync();
assert.ok(cross(s,2));
assert.equal(resources().length,0);
at(waterGate);assert.ok(cross(s,2));
for(let level=2;level<=7;level++){
  assert.equal(s.tideLevel,level);
  assert.ok(!s.tide&&!s.tideWon&&!tableReady(s));
  assert.equal(tileCount(level),level*10+10);
  assert.equal(tideTarget(level),level*250);
  at(shore);assert.ok(!cross(s,2));
  for(let batch=0;batch<=level;batch++){
    for(let i=0;i<10;i++)pickup('tile');
    assert.equal(size(s),10);
    if(batch<level){
      const another=spots(s).find(t=>t.kind==='tile');
      at(another);assert.ok(!collect(s,another));
    }
    at(origin);transfer(s);sync();
  }
  assert.ok(tableReady(s));
  assert.equal(spots(s).filter(p=>p.kind==='tile').length,0);
  s.tide={...board(2,2),score:level*250-2};
  assert.ok(!checkTideWin(s));s.tide=slide(s.tide,arrows[0]);assert.ok(checkTideWin(s));
  sync();assert.ok(nextTide(s));
}
const previous=restore(JSON.stringify({...fresh(),water:true,fitted:undefined,charged:seq(8).map(i=>i+25),installed:seq(12)}));
assert.equal(previous.installed.length,12);
assert.ok(!previous.water&&!previous.charged.length);
for(let zone=0;zone<3;zone++){
  const nav=navigation(zone);
  assert.ok(nav.points.length>2000);
  for(let i=0;i<100;i++){
    let from=nav.destination(origin);
    const to=nav.destination(from);
    for(const point of [...nav.route(from,to),...nav.route(to)]){
      assert.ok(nav.clear(from,point));
      from=point;
    }
    assert.equal(distance(from,nav.entry),0);
  }
  console.log('Free roaming and return OK in zone',zone);
}
console.log('Drop delivery, mixed bag, crater, save, bridge and all tile rules passed');
