import assert from 'node:assert/strict';
import {storyFloor,head,foot} from '../src/stairs.ts';
import {polar,letterPads} from '../src/data.ts';
let y=0;
function walk(a,r){
 const {x,z}=polar(a,r);
 y=storyFloor(x,z,y);
 assert.notEqual(y,null,JSON.stringify({x,z,a,r}));
}
for(let n=0;n<=150;n++)walk(1.81-n*.0085,16);
assert.equal(y,6);
for(let n=0;n<=60;n++)walk(.535,16+n*.1);
for(let n=0;n<800;n++)walk(1.6*Math.sin(n/100+.341),22);
for(let n=60;n>=0;n--)walk(.535,16+n*.1);
for(let n=150;n>=0;n--)walk(1.81-n*.0085,16);
assert.equal(y,0);
for(const p of letterPads)assert.equal(storyFloor(p.x,p.z,p.y),p.y);
assert.equal(storyFloor(0,-17,6),null);
assert.equal(storyFloor(0,-21,0),0);
console.log('Stair both directions, upper rail, both levels and all 26 letters OK');
