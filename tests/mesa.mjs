import assert from 'node:assert/strict';
import {islands,landing,localToMoon,localFromMoon,stepAcross,deckY,region,fresh,seq,restore,openTo,spots,polar,letterPads,collect,key as saveKey} from '../src/data.ts';
const unlocked=()=>({...fresh(),installed:seq(25),loaded:seq(20),round:{won:true,over:true},charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),bench:seq(30),petals:{won:true,flowers:[],current:0,next:0,level:1,offset:0}});
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const executablePath =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
  ].find(existsSync);
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5198,strictPort:true,watch:null,hmr:false}});
await server.listen();
let browser,p;
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 p=await browser.newPage({viewport:{width:980,height:600},hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(30000);
 const wait=n=>p.waitForTimeout(n),key=k=>p.keyboard.press(k),click=name=>p.getByRole('button',{name}).first().click(),
 shot=async n=>{await wait(520);await p.screenshot({path:'tests/shots/'+n+'.jpg',quality:88})};

 const start=async state=>{
   const script=await p.addInitScript(([k,v])=>v?localStorage.setItem(k,JSON.stringify(v)):localStorage.clear(),[saveKey,state]);
   await p.goto('http://127.0.0.1:5198/?survey');
   await p.waitForSelector('canvas[data-pose]');
   await script?.remove?.();
   if(state)await click(/Resume/);
 };
 const sample=async()=>console.log(await p.locator('canvas').evaluate(c=>[c.dataset.draw]),(await p.locator('body').innerText()).slice(0,200));

 p.on('console',msg=>{if(['warning','error'].includes(msg.type()))console.log(msg.text().slice(0,200))});
 const enter=async(outer,z)=>{await start({...fresh(),installed:seq(25),outer,x:3.26,z,yaw:0,inBarn:true,metCody:true,packets:seq(8)});await wait(700);await key('e');await wait(500);await sample()};
 await enter(6,-3.02);
 await shot('ranch');
 await click(/Play all/);
 const cards=p.locator('.cardGrid button'),state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).memory,saveKey);
 await cards.first().waitFor();
 const deck=(await state()).deck;assert.equal(deck.length,80);
 for(const [width,height] of [[390,844],[844,390],[1120,700]]){
 await p.setViewportSize({width,height});await shot('cards'+width);
 assert.ok(await cards.evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.width>28})));
 }
 const pick=i=>cards.nth(i).evaluate(b=>b.click());
 const ready=()=>p.waitForFunction(k=>['playing','won'].includes(JSON.parse(localStorage.getItem(k)).memory.phase),saveKey);
 await pick(0);await ready();await pick(0);assert.equal((await state()).moves,0);
 await pick(deck.findIndex(i=>Math.floor(i/2)!==Math.floor(deck[0]/2)));await pick(3);
 await click(/^Pause$/);assert.ok((await state()).paused);await click(/Resume/);await ready();assert.equal((await state()).selected.length,0);
 await click(/^Restart$/);await click(/Cancel/);await click(/Resume/);
 for(let id=0;id<80;id++){
   await pick(deck.indexOf(id));await ready();
   if(id%10===9)console.log(id+1,'flips');
 }
 await shot('champion');assert.equal((await state()).moves,41);await click(/Play again/);assert.notDeepEqual((await state()).deck,deck);
 await click(/^Restart$/);await click(/Confirm restart/);assert.equal((await state()).moves,0);
 await key('Escape');await click(/Start levels/);await click(/Confirm restart/);
 await p.setViewportSize({width:390,height:844});await wait(300);assert.equal(await cards.count(),12);
 await cards.first().tap();await ready();const selected=(await state()).selected;
 assert.equal(selected.length,1);await shot('level');
 await key('Escape');await click(/Back to Amber/);await key('e');await click(/Resume/);await ready();
 assert.deepEqual((await state()).selected,selected);await cards.first().focus();await key('ArrowRight');await key('Enter');await ready();
 assert.equal((await state()).moves,1);
 await key('Escape');await click(/Back to Amber/);assert.deepEqual(errors,[]);
 await p.route('**/mesa.png',route=>route.fulfill({contentType:'image/png',body:'invalid'}));
 await key('e');await p.getByRole('alert').waitFor();
 assert.equal(await cards.count(),0);await p.unroute('**/mesa.png');await click(/Try again/);await click(/Resume/);
 assert.equal(await cards.count(),12);

}finally{await browser?.close();await server.close()}
