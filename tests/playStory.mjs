import {polar,bookGate,letterPads,seq,origin,fresh,distance,key as saveKey,restore} from '../src/data.ts';
import {generate} from '../src/words.ts';
import {garden} from '../src/petals.ts';
import {begin} from '../src/rules.ts';
import assert from 'node:assert/strict';
export async function playStory({p,wait,act,walk,cross,key,click,shot,pose,enter}){
 const s={...fresh(),introductions:[true,true,true,true,false],installed:seq(25),loaded:seq(20),side:true,charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,met:[true,true,true,true]};
 s.round={...begin(s),over:true,won:true};s.side=false;
 const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 async function resume(opts){
   const state=restore(JSON.stringify({...s,...opts}));
   await p.evaluate(([key,s])=>window.addEventListener('pagehide',()=>localStorage.setItem(key,JSON.stringify(s))),[saveKey,state]);
   await p.reload();await click(/^Resume$/);await wait(600);
 }
 const pickups=()=>p.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.pickups));
 await resume({});assert.deepEqual(await pickups(),Array(40).fill('archItem'));
 await key('p');await click(/Main menu/);await click(/New game/);await shot('female');
 await click(/^Male$/);await shot('male');await click(/Start mission/);await click(/See you/);await wait(600);
 assert.deepEqual(await pickups(),Array(25).fill('part'));assert.equal((await read()).avatar.gender,1);
 await shot('new-game');console.log('New mission clears all 40 flower supplies, 25 machine parts visible');
 const unlocked={arch:seq(40),bench:seq(30),petals:{...garden(1),won:true,flowers:[]}};
 await resume({...unlocked,x:0,z:3.25,yaw:0});
 await key('m');await p.locator('.pin4').hover();await shot('library-map');await key('m');await wait(340);
 await p.evaluate(()=>document.dispatchEvent(new MouseEvent('mousemove',{movementY:95})));await shot('paving');
 let first=true;
 async function visit(){
   await cross(4,false,first);first=false;enter(true);await wait(300);
 }
 await visit();await shot('library');
 const go=async (...points)=>p.evaluate(async path=>{
   const input=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
   const pos=()=>JSON.parse(document.querySelector('canvas').dataset.pose);
   const started=performance.now();
   input('keydown','ShiftLeft');input('keydown','KeyW');
   try{
    while(path.length){
     const [x,z,yaw]=pos(),b=path[0];
     if(Math.hypot(x-b.x,z-b.z)<.55){path.shift();continue}
     const target=Math.atan2(x-b.x,z-b.z);
     document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round((yaw-target)/.0035)}));
     await new Promise(requestAnimationFrame);
     if(performance.now()-started>22000)throw Error('Stalled '+JSON.stringify([b,pos()]));
    }
   }finally{input('keyup','KeyW');input('keyup','ShiftLeft')}
 },points);
 const at=(x,z)=>({x,z});
 async function take(id){
   await go(letterPads[id]);await wait(95);assert.match(await act(),/Pick up Letter/);await key('e');await wait(100);
   assert.ok((await read()).alphabet.includes(id));
 }
 await take(23);await take(21);await go(at(-8,8),at(-2,8));await take(25);
 for(let id=15;id<=20;id++)await take(id);
 await go(at(10,6));await take(22);await take(24);await go(at(21,8));
 for(let id=14;id>=8;id--)await take(id);
 console.log('18 ground letters');
 await go(at(-20,5),at(0,6),at(15.68,5.1));
 const stair=[...Array.from({length:11},(_,i)=>polar(1.81-i*.125,16)),polar(.56,21.8)];
 await go(...stair);
 for(let id=5;id<=7;id++)await take(id);
 await go(...[6,5].map(i=>letterPads[i]));
 for(let id=4;id>=0;id--)await take(id);
 console.log('8 gallery letters');await shot('gallery-route');
 await go(...letterPads.slice(1,6),...stair.reverse(),at(15.68,5.1),at(0,5));
 const court=[at(0,7),at(0,11),at(2,14),at(5,17),at(5,22),at(0,30)];
 async function desk(){
   await walk(origin,2.77);await key('e');await click(/Start chapter|Resume word search/);
   await p.locator('.lettersGrid').waitFor();
 }
 await desk();await shot('chapter-one');
 async function solve(entry,drag=false){
   const [a,b]=await Promise.all([entry.start,entry.end].map(i=>p.locator('[data-index="'+i+'"]').boundingBox()));
   const x=o=>o.x+o.width/2,y=o=>o.y+o.height/2;
   if(drag){
     await p.mouse.move(x(a),y(a));await p.mouse.down();await p.mouse.move(x(b),y(b),{steps:5});await p.mouse.up();
   }else{
     await p.mouse.click(x(a),y(a));await p.mouse.click(x(b),y(b));
   }
   await wait(100);
   assert.ok((await read()).search.found.includes(entry.word),entry.word);
 }
 const g=(await read()).search;
 await solve(g.entries[0],true);await solve(g.entries[1]);
 await click(/Save & explore/);await go(...court);await cross(4,true);enter(false);await wait(550);
 assert.equal((await read()).library,false);
 await p.reload();await click(/^Resume$/);await wait(500);await visit();await go(...court.reverse());
 assert.deepEqual(await pickups(),[]);
 await desk();assert.equal((await read()).search.cells,g.cells);
 assert.equal((await read()).search.found.length,2);
 for(const entry of g.entries.slice(2))await solve(entry);
 await click(/Next chapter/);assert.equal((await read()).search.entries.length,20);
 await shot('chapter-two');console.log('Solved chapter 1 with a return to the moon, reload and resume');
 await resume({...unlocked,library:true,introductions:Array(5).fill(true),alphabet:seq(26),search:generate(10),x:0,z:2.6,yaw:0});
 await desk();await shot('chapter-ten');
 const big=(await read()).search;await solve(big.entries[99],true);await solve(big.entries[0]);
 assert.equal(big.entries.length,100);
 console.log('100-word grid interactive');
}
