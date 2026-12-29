import {cross} from './cross.mjs';
import {storyFloor} from '../src/stairs.ts';
import assert from 'node:assert/strict';
import {
  fresh,
  restore,
  seq,
  collect,
  transfer,
  spots,
  
  forestBridge,
  groveGate,
  blocks,
  pitAt,
  fields,
  trees,
  holes,
  houses,
  doors,
  waterGate, forestPath, waterPath,homeSpawn,
  distance,
  origin,
  advance,
  total,
} from '../src/data.ts';
import { begin, move, goalLines, fallTime } from '../src/rules.ts';
import { pathToFileURL } from 'node:url';
export function best(s, l) {
  let score = -Infinity,
    keys = [];
  for (let r = 0; r < 4; r++)
    for (let x = 0; x < 8; x++) {
      let a = s,
        k = Array(r).fill('↻');
      for (let key of k) a = move(a, key, l);
      let d = x - a.x;
      for (let i = 0; i < Math.abs(d); i++) {
        k.push(d < 0 ? '←' : '→');
        a = move(a, k.at(-1), l);
      }
      a = move(a, '⤓', l);
      let holes = 0,
        rough = 0,
        height = 0,
        prev;
      for (let j = 0; j < 8; j++) {
        let h = 0;
        for (let i = 0; i < 14; i++) {
          if (a.b[i][j] >= 0) h = h || 14 - i;
          else if (h) holes++;
        }
        if (prev !== undefined) rough += Math.abs(h - prev);
        prev = h;
        height += h;
      }
      let v = 10 * a.lines - 8 * holes - rough - height * 0.7;
      if (v > score) {
        score = v;
        keys = [...k, '⤓'];
      }
    }
  return keys;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  assert.equal(holes[1].length,0);
  for(const path of [forestPath,waterPath])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    for(let j=0;j<=100;j++){
      const v={x:a.x+(b.x-a.x)*j/100,z:a.z+(b.z-a.z)*j/100};
      assert.ok(!pitAt(v,false,1)&&distance(v,houses[0])>3.8);
    }
  }
  // Flood the walkable area on a half-metre grid with extra clearance for the player.
  for (const side of [false,true]) {
    const gate=side?groveGate:forestBridge, house=houses[+side]
    const queue=[side?{x:-14,z:7.5}:{x:0,z:7}], visited=new Set()
    for(const p of queue) for(const [x,z] of [[p.x-.5,p.z],[p.x+.5,p.z],[p.x,p.z-.5],[p.x,p.z+.5]]){
      const k=x+':'+z,q={x,z}
      if(visited.has(k))continue
      visited.add(k)
      if((!side&&distance(q,waterGate)<1.9)||distance(q,house)<house.r+.3||Math.hypot(x,z)>31.75||distance(q,origin)<2.1||distance(q,gate)<1.9||pitAt(q,side,.24))continue
      if(side&&trees.some(t=>distance(q,t)<t.r+.47))continue
      queue.push(q)
    }
    assert.ok(queue.some(q=>distance(q,doors[+side])<2.1))
    for(const p of fields[+side])assert.ok(queue.some(q=>distance(p,q)<1.3),'Unreachable pickup')
    for(const p of [origin,gate])assert.ok(queue.some(q=>distance(p,q)<3.15),'Unreachable landmark')
    console.log(side?'Forest':'Moon','all spawn points and landmarks reachable')
  }
  let s = fresh();s.met[0]=s.met[1]=true;
  for (const side of [false, true])
    for (const p of fields[+side]) {
      assert.ok(p && !pitAt(p, side, 1.65));
      assert.ok(Math.hypot(p.x, p.z) < 31);
      if (side) assert.ok(trees.every((t) => distance(t, p) > t.r + 1.5));
    }
  const grab = (kind, n) => {
    for (let j of seq(n)) {
      const p = spots(s).find((p) => p.kind === kind);
      s.x = p.x;
      s.z = p.z;
      assert.ok(collect(s, p));
      assert.ok(!collect(s, p));
    }
  };
  assert.equal(holes[0].length,0);
  assert.equal(begin({...fresh(),side:true,loaded:seq(20)}).q.length,20);
  assert.equal(spots(s).filter((p) => p.kind === 'part').length, 25);
  for (let j of seq(3)) {
    grab('part', 8);
    Object.assign(s, origin);
    transfer(s);
  }
  s.x = forestBridge.x;
  s.z = forestBridge.z;
  assert.ok(!cross(structuredClone(s),1));
  grab('part', 1);
  s.x = s.z = 0;
  transfer(s);
  s.x = forestBridge.x;
  s.z = forestBridge.z;
  assert.ok(cross(s,1));
  for (let l of seq(5)) {
    assert.equal(total(s), 20 + l * 10);
    assert.ok(fallTime(l + 1, 0) < fallTime(l, 0));
    while (s.loaded.length < total(s)) {
      grab('block', Math.min(8, total(s) - s.loaded.length));
      s.x = groveGate.x;
      s.z = groveGate.z;
      assert.ok(cross(structuredClone(s),1));
      Object.assign(s, origin);
      transfer(s);
      s = restore(JSON.stringify(s));
    }
    s.x = groveGate.x;
    s.z = groveGate.z;
    assert.ok(cross(structuredClone(s),1));
    if (!l) assert.deepEqual(begin(s).q, blocks);
    assert.throws(() => restore(JSON.stringify({ ...s, parts: [0] })));
    let a = begin(s);
    a = move(a, 'C');
    assert.equal(a.q.length, total(s) - 1);
    assert.equal(a.held, blocks[0]);
    for (let j of seq(total(s))) a = move(a, '⤓');
    assert.ok(a.over && !a.won);
    s.round = a;
    assert.ok(cross(structuredClone(s),1));
    a = begin(s);
    for (let j of seq(total(s))) for (let k of best(a)) a = move(a, k);
    console.log('Round', l + 1, 'lines', a.lines, 'target', goalLines(l));
    assert.ok(a.won && a.lines >= goalLines(l));
    s.round = a;

    if(l%2){
      assert.ok(advance(s));
    }else{
      assert.ok(cross(s,1));assert.ok(!s.side);
      assert.ok(distance(s,forestBridge)<1);Object.assign(s,origin);
      assert.ok(!spots(s).some(p=>p.kind==='machine'));
      assert.ok(!cross(s,1));
      Object.assign(s,{x:forestBridge.x,z:forestBridge.z});
      assert.ok(cross(s,1));
      assert.ok(s.side && !s.round && !s.loaded.length);
    }
    assert.ok(!advance(s));
  }
}
