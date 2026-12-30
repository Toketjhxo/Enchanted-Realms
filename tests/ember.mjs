import assert from 'node:assert/strict';
import {fresh,seq,key as saveKey,peakDragon} from '../src/data.ts';
const unlocked=()=>({...fresh(),installed:seq(25),loaded:seq(20),round:{won:true,over:true},charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),bench:seq(30),petals:{won:true,flowers:[],current:0,next:0,level:1,offset:0}});
import { chromium } from 'playwright-core';
import {existsSync} from 'node:fs'
import {createServer} from 'vite'
import {puzzle,solve,beginFlow,rotate,finishFlow} from '../src/lava.ts';
const executablePath =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
  ].find(existsSync);
const server=await createServer({plugins:[{name:'inspect-islands',enforce:'pre',transform(code,id){
 if(id.endsWith('/world.ts'))return code.replace('const animateCloud=', '(window as any).walkable=ember.canWalk; const animateCloud=')
}}],server:{host:'127.0.0.1',port:5194,strictPort:true,watch:null,hmr:false}});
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
 const key=k=>p.keyboard.press(k)
 const dragonVisit={...unlocked(),outer:7,x:peakDragon.x+1.6,z:peakDragon.z+3.1,yaw:.477}
 await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))},[saveKey,{...unlocked(),outer:7,x:0,z:23}])
 async function greetDragon(){
   await click(/Resume/);await shot('dragon')
   assert.equal(await p.evaluate(({x,z})=>window.walkable(x,z),peakDragon),false)
   await p.keyboard.down('w')
   await p.getByRole('button',{name:/Greet the dragon/}).waitFor()
   await p.keyboard.up('w')
   await key('e')
   await p.locator('.toast').filter({hasText:'dragon'}).waitFor()
   await shot('greeting')
   assert.deepEqual(errors,[])
   console.log('Dragon approach, collision and greeting passed.')
 }
 await p.goto('http://127.0.0.1:5194/?survey')
 await p.waitForSelector('canvas[data-pose]')
 await click(/Resume/);await shot('arrival')
 await key('l');await p.waitForSelector('.lavaViews')
 await shot('vista')
 await click('Crater');await shot('high')
 await click('Underside');await shot('base');await key('l')
 const terrain=await p.evaluate(()=>{
   const spots=[[0,21],[0,2],[0,-4],[-8,9],[7,9],[-9,16],[6,16],[18,-3],[-18,-3],[0,-22.3]]
   // Flood the walkable surface in half-unit steps from the landing.
   const queue=[[0,23]],visited=new Set(),reachable=new Set()
   for(const [x,z] of queue){
     const key=x+','+z
     if(visited.has(key))continue
     visited.add(key)
     if(Math.hypot(x,z)>25.5||!window.walkable(x,z))continue
     reachable.add(key)
     queue.push([x-.5,z],[x+.5,z],[x,z-.5],[x,z+.5])
   }
   return [spots.map(([x,z])=>reachable.has(x+','+Math.round(z*2)/2)),window.walkable(8.6,12),window.walkable(0,-8)]
 })
 assert.deepEqual(terrain,[Array(10).fill(true),false,false])
 
 await p.keyboard.down('Shift');await p.keyboard.down('w')
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<-3.54)
 await p.keyboard.up('w');await p.keyboard.up('Shift');await shot('cave')
 await p.waitForSelector('.action');await key('e');await p.waitForSelector('.lavaMenu');await shot('menu')
 await click(/Network 1/);await shot('game')
 await click(/Start Flow/);await p.getByText(/Blocked at/).waitFor();await shot('blocked')
 await click(/^Hint$/);await p.waitForSelector('.reveal')
 await click('Restart')
 const plan=solve(puzzle(0)).plan
 for(const [i,n] of plan.entries())for(let j=0;j<n;j++){
   await p.locator('.lavaGrid button').nth(i).click()
   await p.waitForSelector('.lavaPanel button.ignite:enabled')
 }
 await click(/Start Flow/);await shot('flow')
 await p.getByText('Network restored').waitFor()
 await shot('win')
 await click('Next network');await p.setViewportSize({width:390,height:844});await shot('phone')
 await click('Back to cave');await p.reload();await click(/Resume/)
 await p.waitForSelector('.action');await key('e');await p.waitForSelector('.lavaMenu')
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage[k]).flow.scores[0].stars,saveKey),3)
 await click(/Resume Little/)
 await key('Escape');await p.waitForSelector('.lavaMenu')
 await click('Back to cave')
 const state=await p.evaluate(k=>JSON.parse(localStorage[k]),saveKey)
 for(let i=1;i<15;i++){
   const a=beginFlow(i,0),b=puzzle(i)
   for(const [j,n] of solve(b).plan.entries())for(let k=0;k<n;k++)rotate(b,a,j)
   assert.ok(finishFlow(state.flow,a))
 }
 state.flow.attempt=beginFlow(15,1)
 await p.evaluate(([k,s])=>window.addEventListener('pagehide',()=>localStorage.setItem(k,JSON.stringify(s))),[saveKey,state])
 await p.setViewportSize({width:1280,height:720})
 await p.reload();await click(/Resume/);await p.waitForSelector('.action');await key('e')
 await click(/Resume Volcano/)
 await shot('expert')
 assert.equal(await p.locator('.lavaGrid button').count(),64)
 for(const [i,n] of solve(puzzle(15)).plan.entries())for(let j=0;j<n;j++){
   await p.locator('.lavaGrid button').nth(i).click()
   await p.waitForSelector('.lavaPanel button.ignite:enabled')
 }
 await click('Start Flow');await p.getByText('Full Eruption').waitFor()
 await click('Back to cave');await key('l');await shot('full')
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage[k]).flow.rewards.length,saveKey),4)
 await p.evaluate(([k,s])=>window.addEventListener('pagehide',()=>localStorage.setItem(k,JSON.stringify(s))),[saveKey,dragonVisit])
 await p.reload();await greetDragon()
 assert.deepEqual(errors,[])
 console.log('Ember Peak arrival, walk, cave, blocked route, hint, restart, optimal solution, stars and save reload passed.')
}finally{await browser?.close();await server.close()}
