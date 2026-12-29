import assert from 'node:assert/strict';
import {islands,landing,localToMoon,localFromMoon,stepAcross,deckY,region,fresh,seq,restore,openTo,spots,distance,holes,houses} from '../src/data.ts';
const unlocked=()=>({...fresh(),installed:seq(25),loaded:seq(20),round:{won:true,over:true},charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),bench:seq(30),petals:{won:true,flowers:[],current:0,next:0,level:1,offset:0}});
for(const {i,d,yaw,h} of islands.slice(1)){
 const u=landing(i,1);
 assert.ok(!openTo(fresh(),i));assert.ok(!openTo({...fresh(),installed:seq(24)},i));
 for(const a of islands.slice(0,i))assert.ok(distance(localToMoon(a.i,{x:0,z:0}),localToMoon(i,{x:0,z:0}))>a.radius+islands[i].radius+10);
 let s=fresh();s.installed=seq(25);Object.assign(s,landing(i,30),{yaw});
 let prev={...s},y=0;
 for(let n=0;n<270&&!region(s);n++){
   s.x+=u.x*.53;s.z+=u.z*.53;stepAcross(s);
   if(n===23)s=restore(JSON.stringify(s));
   const p=localToMoon(region(s),s);
   assert.ok(Math.abs(distance(prev,p)-.53)<.00001);
   const v=(region(s)?h:0)+deckY(s);assert.ok(Math.abs(v-y)<.27);
   y=v;prev=p;
 }
 assert.equal(region(s),i);assert.ok(Math.abs(s.yaw)<.001);
 for(let n=0;n<270&&region(s);n++){
   s.z+=.51;stepAcross(s);const p=localToMoon(region(s),s);
   assert.ok(Math.abs(distance(prev,p)-.51)<.00001);
   prev=p;
 }
 assert.equal(region(s),0);
}
console.log('11 separated islands, 11 free round trips, continuous position, heading, height and mid-span reload passed');

const old={...unlocked(),charged:[],fitted:[0,1],portalParts:[2,3],drops:[10],slotted:[],tideWon:false,petals:null,arch:[],bench:[]};
for(const k of ['bridgeParts','span','storyY','introductions'])delete old[k];
const migrated=restore(JSON.stringify(old));
assert.deepEqual(migrated.bridgeParts,[2,3]);
assert.equal(migrated.introductions.length,5);
assert.equal(migrated.span,0);
assert.deepEqual(restore(JSON.stringify(migrated)).drops,[10]);
const islandSave=unlocked();
Object.assign(islandSave,{library:true,storyY:6,x:0,z:-22,alphabet:[0,8]});
assert.equal(restore(JSON.stringify(islandSave)).storyY,6);
assert.throws(()=>restore(JSON.stringify({...fresh(),span:4})));
console.log('Legacy cargo migration, upper gallery reload and locked deck rejection passed');

import {wanderers} from '../src/wander.ts';
const locked= wanderers(()=>false);
for(const {marker,move} of locked.visitors.slice(5,7)){
  const start={...marker};
  let moved=false;
  for(let n=0;n<1500;n++){
    move(.1);
    moved ||= distance(start,marker)>2;
    assert.equal(marker.area,0);
    assert.equal(marker.span,0);
  }
  assert.ok(moved);
}
const {visitors}=wanderers();
assert.equal(visitors.length,12);
for(const {marker,move} of visitors){
  const areas=new Set(),routes=new Set();
  for(let n=0;n<30000;n++){
    const prev={...marker};
    move(.1);
    assert.ok(distance(prev,marker)<.33&&Math.abs(prev.y-marker.y)<.13);
    areas.add(marker.area);
    routes.add(marker.span);
  }
  const allowed=new Set(marker.id===4||marker.id>=7?islands.map(a=>a.i):[0,marker.id]);
  assert.deepEqual(areas,allowed);
  assert.deepEqual(routes,allowed);
}
console.log('All twelve NPCs follow their own routes and cross at deck height');

const partial=fresh();
partial.met=[true,true,true,true,true];
partial.parts=[0];partial.cargo=[1];partial.tiles=[2];partial.benchBag=[3];
partial.alphabet=[4];
for(const flag of ['side','water','meadow','library']){
  const resumed=restore(JSON.stringify({...partial,[flag]:true}));
  for(const key of ['parts','cargo','tiles','benchBag','alphabet'])assert.deepEqual(resumed[key],partial[key]);
}
console.log('Independent mission inventories survive travel and reload');

import {conversation} from '../src/conversation.ts';
const friends=visitors.slice(0,5).map(v=>v.marker);
for(const friend of friends){
  const s=fresh();
  assert.ok(conversation(s,friend.id,friends).includes(friend.name));
  const referral=conversation(s,7,friends,'',()=>friend.id/5);
  assert.ok(referral.includes(friend.name));
  assert.ok(!s.met.some(Boolean));
  s.met[friend.id]=true;
  const tip=conversation(s,friend.id,friends,'',()=>0);
  assert.notEqual(conversation(s,friend.id,friends,tip,()=>0),tip);
  for(const progress of [{installed:seq(25)},{arch:seq(40)},{charged:seq(20),fitted:seq(10)}]){
    const joke=conversation({...s,...progress},friend.id,friends,'',()=>.99);
    assert.match(joke,/space|party|gears/);
  }
}
console.log('Random referrals, guide tips and milestone jokes passed');
