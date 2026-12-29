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
const server=await createServer({server:{host:'127.0.0.1',port:5196,strictPort:true,watch:null,hmr:false}});
await server.listen();
let browser,p;
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 p=await browser.newPage({viewport:{width:980,height:600}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(30000);
 const wait=n=>p.waitForTimeout(n),key=k=>p.keyboard.press(k),click=name=>p.getByRole('button',{name}).first().click(),
 shot=async n=>{await wait(520);await p.screenshot({path:'tests/shots/'+n+'.jpg',quality:88})};

 const start=async state=>{
   const script=await p.addInitScript(([k,v])=>v?localStorage.setItem(k,JSON.stringify(v)):localStorage.clear(),[saveKey,state]);
   await p.goto('http://127.0.0.1:5196/?survey');
   await p.waitForSelector('canvas[data-pose]');
   await script?.remove?.();
   if(state)await click(/Resume/);
 };
 const sample=async()=>console.log(await p.locator('canvas').evaluate(c=>[c.dataset.draw]),(await p.locator('body').innerText()).slice(0,200));
 const lib=(x,z,yaw=0,storyY=0)=>({...unlocked(),library:true,x,z,yaw,storyY,introductions:Array(5).fill(true)});
 await start(lib(0,29));await shot('court');await key('l');await p.waitForSelector('.skyview');await p.setViewportSize({width:1672,height:941});await shot('library-view');await p.setViewportSize({width:980,height:600});await key('l');
 await start(lib(5,8));await shot('keeper');
 await start(lib(0,7));
 await shot("hall");await sample();
 await start(lib(0,3));await key('e');await wait(250);assert.equal(await p.locator('.lectern').count(),0);
 await start({...lib(0,23),alphabet:seq(26)});await key('e');await click(/Start chapter 1/);await p.waitForSelector('.lettersGrid');
 await start(lib(0,23));await key('e');await wait(250);assert.match(await p.locator('body').innerText(),/Bind the alphabet/);
 const b=polar(-1.45,22);await start(lib(b.x,b.z,-1.56,6));await key("e");await wait(280);assert.match(await p.locator('body').innerText(),/1\/26/);await shot('upper');
 await start(lib(16,6));await shot('stair');await p.keyboard.down('w');await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<1);await p.keyboard.up('w');await key('p');
 const y=await p.evaluate(k=>JSON.parse(localStorage[k]).storyY,saveKey);console.log('Walked up',y);assert(y>0);
 assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
