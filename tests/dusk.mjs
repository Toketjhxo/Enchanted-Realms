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
const server=await createServer({server:{host:'127.0.0.1',port:5199,strictPort:true,watch:null,hmr:false}});
await server.listen();
let browser,p;
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 p=await browser.newPage({viewport:{width:1040,height:620}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(30000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});

 const shot=async n=>{await p.waitForTimeout(420);await p.screenshot({path:'tests/shots/dusk-'+n+'.jpg',quality:92})}
 const click=async name=>p.getByRole('button',{name}).first().click()
 const key=k=>p.keyboard.press(k)

 const state={...unlocked(),outer:8,x:0,z:16,yaw:0}
 state.dusk.seed=13579
 await p.addInitScript(([k,v])=>{if(!location.hash)localStorage.setItem(k,JSON.stringify(v))},[saveKey,state])
 await p.goto('http://127.0.0.1:5199/?survey')
 await click(/Resume/);await shot('arrival')
 const hold=async(k,fn)=>{await p.keyboard.down(k);await p.waitForFunction(fn,null,{timeout:8500});await p.keyboard.up(k)}
 await hold('w',()=>document.querySelector('.action')?.textContent.includes('Duskspire'))
 await shot('door');await key('e')
 await p.waitForSelector('canvas[data-dusk]');await shot('hall')
 await hold('w',()=>JSON.parse(document.querySelector('canvas').dataset.dusk).p.z< -4.5)
 await shot('arch')
 await hold('w',()=>JSON.parse(document.querySelector('canvas').dataset.dusk).p.z< -10.8)
 await shot('cleo')
 await key('e');await p.waitForSelector('.duskPaper');await shot('talk')
 await key('e');await key('e');await key('e')
 await hold('w',()=>JSON.parse(document.querySelector('canvas').dataset.dusk).mode==='maze')
 await shot('maze')
 await p.keyboard.down('Period')
 await p.waitForSelector('.duskMap.open')
 const pos=()=>p.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.dusk))
 const before=await pos()
 await p.keyboard.down('ArrowUp');await shot('map');await p.keyboard.up('ArrowUp')
 assert.deepEqual((await pos()).p,before.p)
 await p.keyboard.up('Period')
 await p.waitForSelector('.duskMap.open',{state:'hidden'})
 await key('Escape');await p.waitForSelector('.duskPaper')
 await click(/^Resume$/);await p.waitForSelector('.duskTimer')
 await hold('ArrowUp',()=>JSON.parse(document.querySelector('canvas').dataset.dusk).p.z< -2.35)
 await key('r');await p.waitForTimeout(300)
 assert.equal((await pos()).index,0)
 const {generateMaze,adjacent,distances,center,dx,dz}=await import('../src/labyrinth.ts')
 for(const level of [1,2]){
   const maze=generateMaze(level,state.dusk.seed),dist=distances(maze),route=[]
   let i=maze.exit
   const goal=center(maze,i)
   route.push({x:goal.x+dx[maze.face]*1.17,z:goal.z+dz[maze.face]*1.17})
   while(i){
     route.unshift(center(maze,i))
     const d=[0,1,2,3].find(d=>maze.links[i]&1<<d&&dist[adjacent(maze.size,i,d)]===dist[i]-1)
     i=adjacent(maze.size,i,d)
   }
   await p.evaluate(async route=>{
     let pressed=''
     const press=code=>{
       if(code===pressed)return
       if(pressed)window.dispatchEvent(new KeyboardEvent('keyup',{code:pressed}))
       pressed=code
       if(code)window.dispatchEvent(new KeyboardEvent('keydown',{code}))
     }
     for(const q of route){
       for(let n=0;n<250;n++){
         const {p,mode}=JSON.parse(document.querySelector('canvas').dataset.dusk)
         if(mode!=='maze')break
         if(Math.abs(p.x-q.x)>.217)press(q.x>p.x?'KeyD':'KeyA')
         else if(Math.abs(p.z-q.z)>.217)press(q.z<p.z?'KeyW':'KeyS')
         else break
         await new Promise(r=>requestAnimationFrame(r))
         if(n===249)throw Error(JSON.stringify({p,q}))
       }
       press('')
     }
   },route)
   await p.waitForSelector('.duskWin');await p.waitForTimeout(710);await shot('won')
   await p.waitForSelector('.duskPaper')
   assert.equal(await p.locator('.duskPaper button').count(),2)
   await shot('choice')
   await click(level===1?'CONTINUE':'LEAVE ISLAND')
   await p.waitForTimeout(510)
 }
 await shot('leave')
 const s=await p.evaluate(k=>JSON.parse(localStorage[k]),saveKey)
 assert.equal(s.dusk.times.length,2)
 assert.ok(s.dusk.journey>0)
 const journey=()=>p.evaluate(k=>JSON.parse(localStorage[k]).dusk.journey,saveKey)
 const progress=await journey()
 await p.waitForFunction(k=>JSON.parse(localStorage[k]).dusk.journey>.3,saveKey,{timeout:35000})
 assert.ok(await journey()>progress)
 await p.waitForFunction(k=>JSON.parse(localStorage[k]).dusk.journey===1,saveKey,{timeout:60000})
 await p.evaluate(()=>{location.hash='return'})
 await p.reload()
 await click(/Resume/)
 await p.getByText('The Shifting Labyrinth · Level 3').waitFor()
 assert.equal(await journey(),1)
 assert.deepEqual(errors,[])
 console.log('Duskspire walk, Cleo, map, restart, two exits, continue, Moon crossing and reload passed')
} catch(error){
 if(p){console.log(await p.locator('canvas').first().getAttribute('data-dusk'));await p.screenshot({path:'tests/shots/dusk-fail.jpg'})}
 throw error
} finally{await browser?.close();await server.close()}
