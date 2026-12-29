import {score} from '../src/notes.ts';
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
const server=await createServer({server:{host:'127.0.0.1',port:5199,strictPort:true,watch:null,hmr:false}});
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
   await p.goto('http://127.0.0.1:5199/?survey');
   await p.waitForSelector('canvas[data-pose]');
   await script?.remove?.();
   if(state)await click(/Resume/);
 };
 const sample=async()=>console.log(await p.locator('canvas').evaluate(c=>[c.dataset.draw]),(await p.locator('body').innerText()).slice(0,200));

 p.on('console',msg=>{if(['warning','error'].includes(msg.type()))console.log(msg.text().slice(0,200))});
 const enter=async(outer,z)=>{await start({...fresh(),installed:seq(25),outer,x:0,z,yaw:0});await wait(700);await key('e');await wait(500);await sample()};

 await start({...fresh(),installed:seq(25),outer:5,x:0,z:11,yaw:0});await shot('cloud');
 await p.keyboard.down('w');await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<3.1);await p.keyboard.up('w');await shot('piano');await key('e');await shot('notes');
 await click(/^C$/);await click(/^D$/);await click(/Slot 1/);await click(/Remove/);await click(/^Restart$/);
 for(let i=0;i<8;i++){
  for(const n of 'CDEF')await key(n);
  await click(/Submit guess/);
  if(await p.getByText('✦ Symphony solved!').count())break;
 }
 await shot('endnotes');await click(/Play again/);
 await p.setViewportSize({width:390,height:844});
 // Solve using only the two counts shown for each proposal.
 let possible=Array.from({length:6**4},(_,i)=>[216,36,6,1].map(n=>Math.floor(i/n)%6));
 for(let turn=0;turn<8;turn++){
   const guess=turn===0?[0,0,1,1]:possible.reduce((best,row)=>{
    const groups=new Map();
    for(const answer of possible){
      const {exact,other}=score(answer,row),bucket=5*exact+other;
      groups.set(bucket,(groups.get(bucket)||0)+1)
    }
    const size=Math.max(...groups.values());return size<best.size?{size,row}:best
   },{size:Infinity}).row;
   for(const n of guess)await click(new RegExp('^'+'CDEFGA'[n]+String.fromCharCode(36)));
   await click(/Submit guess/);
   const item=p.locator('.attempt').nth(turn);
   const exact=parseInt(await item.locator('b').last().innerText()),other=parseInt(await item.locator('span').last().innerText());
   if(exact===4)break;
   possible=possible.filter(code=>{const s=score(code,guess);return s.exact===exact&&s.other===other});
 }
 await p.getByText(/Symphony solved/).waitFor();await shot('solved');await click(/Play again/);await click(/Back to garden/);
 for(const [x,z,title] of [[-9,-4.5,'Garden harp'],[9,-4.5,'Stage bass'],[9,9.5,'Music box']]){
  await p.setViewportSize({width:980,height:600});
  await start({...fresh(),installed:seq(25),outer:5,x,z,yaw:0});
  await p.waitForSelector('.action');await key('e');
  await p.getByRole('heading',{name:title}).waitFor();await click(/^D$/);await shot(title.replace(' ',''));
  await key('Escape');await p.waitForSelector('.action');
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
