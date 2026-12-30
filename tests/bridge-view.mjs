import assert from 'node:assert/strict';
import {fresh,seq,key as saveKey} from '../src/data.ts';
const unlocked=()=>({...fresh(),installed:seq(25),loaded:seq(20),round:{won:true,over:true},charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),bench:seq(30),petals:{won:true,flowers:[],current:0,next:0,level:1,offset:0}});
import { chromium } from 'playwright-core';
import {existsSync} from 'node:fs'
import {createServer} from 'vite'
const executablePath =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
  ].find(existsSync);
const server=await createServer({server:{host:'127.0.0.1',port:5198,strictPort:true,watch:null,hmr:false}});
await server.listen();
let browser,p;
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 p=await browser.newPage({viewport:{width:1040,height:620}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(30000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});

 const shot=async n=>{await p.waitForTimeout(420);await p.screenshot({path:'tests/shots/ember-'+n+'.jpg',quality:92})}
 const click=async name=>p.getByRole('button',{name}).first().click()

 await p.addInitScript(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[saveKey,{...unlocked(),outer:7,span:7,z:56,x:0,yaw:Math.PI}])
 await p.goto('http://127.0.0.1:5198/?survey')
 await click(/Resume/)
 await shot('bridge-fixed')
 console.log(await p.evaluate(async()=>{
  const canvas=document.querySelector('canvas'), start=performance.now()
  for(let i=0;i<20;i++)await new Promise(r=>requestAnimationFrame(r))
  return [canvas.dataset.draw,canvas.dataset.islands,canvas.dataset.pose,(performance.now()-start)/20]
 }))
 assert.ok((await p.locator('canvas').getAttribute('data-islands')).startsWith('full,'))
 const draw=JSON.parse(await p.locator('canvas').getAttribute('data-draw'))
 assert.ok(draw.calls<650&&draw.triangles<1200000,'Bridge rendering budget exceeded')
 await p.keyboard.down('Shift');await p.keyboard.down('w')
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]>89)
 await shot('bridge-near')
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<40)
 await p.keyboard.up('w');await p.keyboard.up('Shift')
 await shot('bridge-landed')
 assert.ok((await p.locator('canvas').getAttribute('data-islands')).startsWith('full,'))
 assert.deepEqual(errors,[])
}finally{await browser?.close();await server.close()}
