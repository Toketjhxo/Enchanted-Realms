import {navigation} from '../src/roam.ts';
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
 const scenery=mode=>p.waitForFunction(expected=>document.querySelector('canvas').dataset.islands===expected,mode==='full'?'full,overview,overview,overview':'overview,overview,overview,overview');
 await start(null);await scenery('overview');await shot('overview');await sample();
 await click(/New game/);await click(/Start mission/);await shot('hello');
 assert.equal(await p.getByRole('button',{name:/hint/i}).count(),0);await shot('first');await sample();
 await key('h');await wait(120);assert.equal(await p.locator('.hint').count(),0);
 assert.equal(await p.locator('canvas').evaluate(c=>JSON.parse(c.dataset.crowd).length),12);
 await scenery('full');await key('o');await scenery('overview');await shot('planets');
 await key('o');await scenery('full');await key('m');await shot('chart');
 assert.equal(await p.locator('.friendRow').count(),7);
 await p.locator('.friendRow').nth(3).click();
 await wait(300);await shot('following');
 // Walk to live markers. Villagers no longer have assigned starting coordinates.
 async function talk(id,area=0){
  const grid=navigation(area);
  for(let n=0;n<160;n++){
   const [[x,z,a],friend]=await p.locator('canvas').evaluate((c,id)=>[JSON.parse(c.dataset.pose),JSON.parse(c.dataset.crowd)[id]],id);
   const target=localFromMoon(area,friend),here={x,z},d=Math.hypot(target.x-x,target.z-z);
   if(d<1.42)break;
   const dest=grid.clear(here,target)?target:grid.points.reduce((u,v)=>Math.hypot(u.x-target.x,u.z-target.z)<Math.hypot(v.x-target.x,v.z-target.z)?u:v);
   const next=dest===target?dest:grid.route(here,dest).find(v=>Math.hypot(v.x-x,v.z-z)>.66)??dest;
   const turn=a-Math.atan2(x-next.x,z-next.z);
   await p.evaluate(dx=>document.dispatchEvent(new MouseEvent('mousemove',{movementX:dx})),Math.round(turn/.0035));
   await p.keyboard.down('w');await wait(108);
  }
  await p.keyboard.up('w');await wait(150);await key('e');await p.waitForSelector('.crew');
  assert.equal(await p.locator('.crew h2').innerText(),['Lotje','Foxy','Walter','Pippa','Merlin','Melodine','Cody','Visitor'][id])
 }
 for(const id of [5,6]){
   await p.keyboard.press('m');
   await p.locator('.friendRow').nth(id).click();
   await talk(id);
   await shot(id===5?'moon-melodine':'moon-cody');
   await click(/See you/);
   const save=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
   assert.ok(id===5?save.metMelodine:save.metCody);
   assert.equal(save.outer,0);
 }
 await talk(0);await click(/See you/);
 assert.equal(await p.locator('canvas').evaluate(c=>JSON.parse(c.dataset.pickups).length),25);
 for(const id of [3,2,1,4]){
   await start(fresh());await talk(id);await click(/See you/);
   const counts=await p.locator('canvas').evaluate(c=>JSON.parse(c.dataset.supplies));
   assert.deepEqual(counts,[0,id===1?20:0,id===2?20:0,id===3?30:0,26]);
 }
 await start({...fresh(),meadow:true,x:8,z:-4.6});
 await talk(7,3);
 await p.locator('.crew p').click();
 assert.match(await p.locator('.crew p').innerText(),/Lotje|Foxy|Walter|Pippa|Merlin|Melodine|Cody/);
 await shot('traveller');await click(/See you/);
 assert.equal(await p.locator('canvas').evaluate(c=>JSON.parse(c.dataset.pickups).length),0);
 await start({...fresh(),x:0,z:2.6,met:[true,false,false,false,false],installed:seq(24),parts:[24]});
 await p.waitForSelector('.action');await key('e');await click(/Install all/);await scenery('full');
 await p.getByText(/All eleven routes are open/).waitFor();
 await shot('woven');
 assert.equal(await p.locator('.action').filter({hasText:'Moonweaver'}).count(),0);
 const a=islands[4],b=landing(4,29);
 const state={...fresh(),installed:seq(25),...b,yaw:a.yaw,introductions:[true,true,true,true,false]};
 await start(state);await shot('dock');
 await p.keyboard.down('Shift');await p.keyboard.down('w');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<-43);
 await shot('walk');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]>20);await p.keyboard.up('w');await p.keyboard.up('Shift');await sample();
 await scenery('overview');await shot('arrival');
 await p.keyboard.down('s');await p.keyboard.down('Shift');await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<0);
 await p.keyboard.up('s');await p.keyboard.up('Shift');await sample();
 assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
