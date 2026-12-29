import assert from 'node:assert/strict';
import {islands,landing,localToMoon,localFromMoon,stepAcross,deckY,region,fresh,seq,restore,openTo,spots,distance,holes,houses} from '../src/data.ts';
const unlocked=()=>({...fresh(),installed:seq(25),loaded:seq(20),round:{won:true,over:true},charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),bench:seq(30),petals:{won:true,flowers:[],current:0,next:0,level:1,offset:0}});
for(const {i,d,yaw,h} of islands.slice(1)){
 const u=landing(i,1);
 for(const offset of [0,1.8,-1.8]){
  const locked=fresh();
  for(let n=0;n<100;n++){
   const a=localToMoon(i,{x:offset,z:d-31.6-n*.47});
   if(!n)Object.assign(locked,a);
   locked.x+=u.x*.47;locked.z+=u.z*.47;stepAcross(locked);
   assert.equal(region(locked),0);assert.ok(Math.hypot(locked.x,locked.z)<32);
  }
 }
 if(i>4){assert.ok(!openTo(unlocked(),i));continue}
 let s=unlocked();Object.assign(s,landing(i,30),{yaw});
 let prev={...s},y=0;
 for(let n=0;n<100&&!region(s);n++){
   s.x+=u.x*.53;s.z+=u.z*.53;stepAcross(s);
   if(n===23)s=restore(JSON.stringify(s));
   const p=localToMoon(region(s),s);
   assert.ok(Math.abs(distance(prev,p)-.53)<.00001);
   const v=(region(s)?h:0)+deckY(s);assert.ok(Math.abs(v-y)<.27);
   y=v;prev=p;
 }
 assert.equal(region(s),i);assert.ok(Math.abs(s.yaw)<.001);
 if(i===1)s.round={won:true,over:true};
 if(i===2)s.tideWon=true;
 if(i===3)s.petals.won=true;
 for(let n=0;n<100&&region(s);n++){
   s.z+=.51;stepAcross(s);const p=localToMoon(region(s),s);
   assert.ok(Math.abs(distance(prev,p)-.51)<.00001);
   prev=p;
 }
 assert.equal(region(s),0);
}
console.log('11 locks, 4 round trips, continuous position, heading, height and mid-span reload passed');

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
