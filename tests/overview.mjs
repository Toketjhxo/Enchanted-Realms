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
 const sample=async()=>console.log(await p.locator('canvas').evaluate(c=>[c.dataset.pose,c.dataset.draw]),(await p.locator('body').innerText()).slice(0,200));
 const lib=(x,z,yaw=0,storyY=0)=>({...unlocked(),library:true,x,z,yaw,storyY,introductions:Array(5).fill(true)});
 await start(null);await shot('overview');await sample();
 await click(/New game/);await click(/Start mission/);await shot('hello');
 await click(/Get a hint/);await click(/Hint 2/);await click(/Hint 3/);await click(/See you/);await shot('first');await sample();
 await key('o');await shot('planets');await key('o');await key('m');await shot('chart');await key('m');
 const a=islands[4],b=landing(4,29);
 const state={...unlocked(),...b,yaw:a.yaw,introductions:[true,true,true,true,false]};
 await start(state);await shot('dock');
 await p.keyboard.down('Shift');await p.keyboard.down('w');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<-43);
 await shot('walk');
 await p.waitForSelector('.welcome');await p.keyboard.up('w');await p.keyboard.up('Shift');await sample();await click(/See you/);
 await shot('arrival');
 await p.keyboard.down('s');await p.keyboard.down('Shift');await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<0);
 await p.keyboard.up('s');await p.keyboard.up('Shift');await sample();
 assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
