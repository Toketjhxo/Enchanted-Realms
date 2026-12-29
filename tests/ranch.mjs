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
const server=await createServer({server:{host:'127.0.0.1',port:5197,strictPort:true,watch:null,hmr:false}});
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
   await p.goto('http://127.0.0.1:5197/?survey');
   await p.waitForSelector('canvas[data-pose]');
   await script?.remove?.();
   if(state)await click(/Resume/);
 };
 const sample=async()=>console.log(await p.locator('canvas').evaluate(c=>[c.dataset.draw]),(await p.locator('body').innerText()).slice(0,200));

 p.on('console',msg=>{if(['warning','error'].includes(msg.type()))console.log(msg.text().slice(0,200))});

 const visit=async(outer,x,z,extra={})=>{await start({...fresh(),installed:seq(25),outer,x,z,yaw:0,...extra});await wait(400)};
 const action=async(str)=>{await p.locator('.action').filter({hasText:str}).waitFor({timeout:6000});await key('e');await wait(350)};
 await visit(6,0,14.4);await shot('mesa-view');
 await p.keyboard.down('w');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<9.12);
 await p.keyboard.up('w');await action('Cody');await shot('cody-talk');
 await click(/See you/);await shot('mesa-front');
 const walkTo=async(x,z,slack=.62)=>{
  try{
   for(let j=0;j<90;j++){
    const d=await p.evaluate(([x,z])=>{
      const [u,v,a]=JSON.parse(document.querySelector('canvas').dataset.pose);
      document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round((a-Math.atan2(u-x,v-z))/.0035)}));
      return Math.hypot(u-x,v-z)
    },[x,z]);
    if(d<slack)return;
    if(!j)await p.keyboard.down('w');
    await wait(74)
   }
   throw Error('Could not reach '+[x,z])
  }finally{await p.keyboard.up('w')}
 };
 const collectPack=async(x,z)=>{await walkTo(x,z,1.3);await action('pack of 10');console.log('Pack',x,z)};
 await walkTo(-3.31,9.3);
 await collectPack(-5.8,11.4);
 await walkTo(-6.48,7.44);await walkTo(-10.8,6.86);
 await collectPack(-11.4,4.4);await walkTo(-11.31,-2.31);
 await collectPack(-8.3,-4.3);
 await walkTo(-6.78,-8.591);await collectPack(-3.6,-10.7);
 await walkTo(4,-9.27);await walkTo(7,-6.29);await collectPack(9,-6.8);
 await walkTo(7.16,-3.04);await walkTo(8.54,.02);await collectPack(11.7,2.4);
 await walkTo(10.73,5.45);await collectPack(6.8,9.3);await collectPack(3.8,3.8);
 await walkTo(0,3.3);await action('Enter');
 await walkTo(2.94,-2.58);await action('Memory');await p.getByText('Start levels',{exact:false}).first().waitFor();
 const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
 assert.equal(state.packets.length,8);assert.ok(state.inBarn&&state.metCody);
 console.log('Walked the complete eight-pack hunt and entered Memory at the table');
 await visit(6,0,3.54,{metCody:true,packets:seq(8)});await action('Enter');await shot('home');
 await action('Leave');await shot('porch');
 await visit(6,3.18,-2.97,{metCody:true,inBarn:true,packets:seq(8)});
 await shot('cards-table');await action('Memory');await click(/Start levels/);await p.waitForSelector('.cardGrid');
 await key('Escape');await click(/Back to Amber/);await shot('back-to-table');
 const avatar={gender:1,hair:0,hairColor:3,coat:2,pants:5,face:2};
 await visit(5,0,11,{avatar});await shot('own-character');
 assert.equal(await p.locator('canvas').getAttribute('data-view'),'hands');
 assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).avatar,saveKey),avatar);
 await visit(5,-2.78,4.29);await action('Melodine');await shot('melodine-talk');await click(/See you/);
 await p.waitForSelector('canvas[data-view="hands"]');
 assert.deepEqual(errors,[]);
}catch(e){
 console.log(await p.locator('body').innerText(),await p.locator('canvas').getAttribute('data-pose'));
 await p.screenshot({path:'tests/shots/ranch-error.jpg'});throw e
}finally{await browser?.close();await server.close()}
