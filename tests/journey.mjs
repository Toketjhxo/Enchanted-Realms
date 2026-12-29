import {landing,islands,libraryExit,bookGate,gardenExit,flowerGate} from '../src/data.ts';
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const executablePath =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
  ].find(existsSync);
import {createServer} from 'vite';
import {tilePads,fields,trees,houses,holes,forestBridge,groveGate,origin,waterGate,shore,letters,blocks,distance} from '../src/data.ts';
import {begin,move} from '../src/rules.ts';
import {best} from './rules.mjs';
const port=process.argv.includes('--story')?5197:5198;
const server=await createServer({server:{host:'127.0.0.1',port,strictPort:true,watch:null,hmr:false}});
await server.listen();
let browser,p;
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 p=await browser.newPage({viewport:{width:1024,height:640}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(14500);
 const wait=n=>p.waitForTimeout(n),key=k=>p.keyboard.press(k),click=name=>p.getByRole('button',{name}).first().click(),
 shot=async n=>{await wait(520);await p.screenshot({path:'tests/shots/'+n+'.jpg',quality:88})};
 await p.goto('http://127.0.0.1:'+port+'/?survey');
 await click(/New game/);await click(/Start mission/);await click(/See you/);await wait(500);
 const pose=()=>p.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.pose));
 const act=()=>p.locator('.action').allTextContents().then(a=>a.join(''));
 let side=false,water=false,meadow=false,library=false;
 async function walk(goal,radius=1.05,stop=''){
   const obs=library?[{...origin,r:2.08},{x:0,z:19,r:3.24}]:[...(water||meadow?[]:holes[+side]),houses[meadow?3:water?2:+side],{...origin,r:2.08},...(side?trees:[])];
   await p.evaluate(async ({goal,radius,obs,stop})=>{
    const pose=()=>JSON.parse(document.querySelector('canvas').dataset.pose);
    let [x,z]=pose();
    const path=[], queue=[{x,z}], seen=new Set(), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
    for(const a of queue){
     if(dist(a,goal)<=radius){for(let b=a;b.prev;b=b.prev)path.unshift(b);break}
     for(const i of [-.5,0,.5])for(const j of [-.5,0,.5]){
       const b={x:a.x+i,z:a.z+j,prev:a},k=Math.round(b.x*2)*1000+Math.round(b.z*2);
       if(seen.has(k))continue;seen.add(k);
       if(Math.hypot(b.x,b.z)>31.72||obs.some(o=>dist(b,o)<o.r+.49))continue;
       queue.push(b);
     }
    }
    const input=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
    const start=performance.now();
    input('keydown','ShiftLeft');input('keydown','KeyW');
    try{
     while(path.length){
       const [x,z,yaw]=pose(),a={x,z};
       if(stop&&document.querySelector('.action')?.innerText.includes(stop))break;
       while(path.length&&dist(path[0],a)<(path.length===1?.43:.69))path.shift();
       if(!path.length)break;
       const b=path[Math.min(1,path.length-1)];
       const target=Math.atan2(x-b.x,z-b.z);
       document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round((yaw-target)/.0035)}));
       await new Promise(requestAnimationFrame);
       if(performance.now()-start>12000)throw Error('Walk stalled '+JSON.stringify([goal,pose()]));
     }
    }finally{input('keyup','KeyW');input('keyup','ShiftLeft')}
   },{goal,obs,radius,stop});
   await wait(85);
 }
 async function cross(i,back=false,intro=false){
   const target=back?{x:0,z:30.3}:landing(i,30);
   await walk(target,.44);
   await p.evaluate(async ({i,back,heading})=>{
     const pose=()=>JSON.parse(document.querySelector('canvas').dataset.pose);
     const input=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
     const [x,z,yaw]=pose(),start=performance.now();
     document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round((yaw-heading)/.0035)}));
     input('keydown','ShiftLeft');input('keydown','KeyW');
     try{
       while(true){
         await new Promise(requestAnimationFrame);
         const [u,v]=pose();
         if(back?v<0:v>0)break;
         if(performance.now()-start>20000)throw Error('Bridge '+i+' '+JSON.stringify([x,z,yaw,pose()]));
       }
     }finally{input('keyup','KeyW');input('keyup','ShiftLeft')}
   },{i,back,heading:back?Math.PI:islands[i].yaw});
   if(intro)await click(/See you/);
   await wait(240);
 }
 async function visit(name){
   for(let j=0;j<12 && !(await act()).includes('Talk');j++){
     const [x,z]=await p.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.guide));
     await walk({x,z},1.15,'Talk');
   }
   assert.match(await act(),/Talk/);await key('e');await shot(name.toLowerCase());await click(/See you/);
   const house=houses[meadow?3:water?2:+side];
   await walk({...house,z:house.z+(water?11:side?10:14)});
   await p.evaluate(side=>{const yaw=JSON.parse(document.querySelector('canvas').dataset.pose)[2];document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round(yaw/.0035),movementY:side?-72:-103}))},side);
   await shot(name+'-house');
   await p.evaluate(side=>document.dispatchEvent(new MouseEvent('mousemove',{movementY:side?72:103})),side);
   await walk({...house,z:house.z+(water?4.7:3.68)},.65);
   await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.guide)[2]==='inside',null,{timeout:30000});
   assert.match(await act(),/Knock/);await key('e');
   await p.getByRole('heading',{name}).waitFor();await click(/See you/);await wait(1300);
   console.log(name,'found, visited and knocked');
 }
 const flowerRun=process.argv.includes('--flowers');
 const waterRun=flowerRun||process.argv.includes('--water');
 async function gather(n){
   const todo=waterRun?fields[+side].slice(0,n):[...fields[+side]];
   let count=0;
   while(todo.length && count<n){
     const [x,z]=await pose(),a={x,z};
     todo.sort((b,c)=>distance(a,b)-distance(a,c));
     const b=todo.shift();
     await walk(b,.68);
     if(!(await act()).includes('Pick up') || (await act()).includes('Water drop'))continue;await key('e');await wait(125);
     count++;
     if(count%10===0||count===n){
       await walk(origin,2.93);assert.match(await act(),side?/Use Woodland loom/:/Use Moonweaver/);await key('e');
       await click(side?/Load all/:/Install all/);
       await p.getByText(new RegExp(count+' / '+n+' (parts installed|blocks loaded)')).waitFor();
       console.log(count,'of',n,'deposited');
       if(count===n)await shot(side?'loom':'built');
       if(!side||count<n)await click(/^Back/);
     }
   }
   assert.equal(count,n);
 }
 if(process.argv.includes('--story')){
   const {playStory}=await import('./playStory.mjs');
   await playStory({p,wait,act,walk,cross,key,click,shot,pose,enter:v=>library=v});
   assert.deepEqual(errors,[]);
 }else{
 if(waterRun){
   await walk(waterGate,2.7);await key('e');
   await p.getByText(/Bridge closed|Bridge locked/).waitFor();
   await shot('water-locked');await click(/^Back/);
 }
 await visit('Lotje');await gather(25);await cross(1,false,true);side=true;
 await shot('forest');await visit('Foxy');
 await walk(groveGate,2.63);await key('e');await p.getByText(/Bridge closed|Bridge locked/).waitFor();await click(/^Back/);
 await gather(20);
 const order=await p.locator('.cargo .shape').evaluateAll(nodes=>nodes.map(e=>e.title));
 assert.equal(order.length,20);
 let r=begin({side:true,level:0,installed:Array(25),loaded:order.map(l=>blocks.indexOf(letters.indexOf(l)))});
 await click(/Play Moon Blocks/);await click(/Start puzzle/);
 for(let j=0;j<20;j++){
   for(const k of best(r)){
     await key({'\u21bb':'ArrowUp','\u2190':'ArrowLeft','\u2192':'ArrowRight','\u2913':'Space'}[k]);r=move(r,k);
   }
   if(j===8)await shot('blocks');
 }
 await p.locator('.victory').waitFor();await shot('victory');console.log(await p.locator('.victory').innerText());
 await click(/Walk to the moon/);await cross(1,true);side=false;await wait(500);
 if(waterRun){
   for(const pads of [fields[0].slice(0,30),tilePads.slice(0,20)]){
     const n=pads.length;
     while(pads.length){
       const [x,z]=await pose();
       pads.sort((a,b)=>distance(a,{x,z})-distance(b,{x,z}));
       await walk(pads.shift(),.8);
       assert.match(await act(),water?/Ice tile/:/Water drop|Bridge /);
       if(water&&pads.length===19)await shot('ice-tile');
       await key('e');await wait(150);
       if(!pads.length||(n-pads.length)%10===0){
         await walk(water?origin:waterGate,water?2.93:2.7);await key('e');
         await click(water?/Load all tiles/:/Deliver supplies/);
         console.log(water?'Tiles':'Bridge supplies',n-pads.length);
         if(pads.length){
           assert.equal(await p.getByRole('button',{name:water?/Play Tidal/:/Enter WaterExpress/}).count(),0);
           if(n-pads.length===10)await shot(water?'tile-delivery':'forestBridge-delivery');
           await click(/^Back/);
         }
       }
     }
     if(!water){
       await shot('waterGate');await click(/^Back/);await cross(2,false,true);water=true;
       await shot('lagoon');await visit('Walter');
       await walk(shore,2.68);await key('e');await p.getByText(/Bridge closed|Bridge locked/).waitFor();await click(/^Back/);
       await walk(origin,2.92);await key('e');await p.getByText(/0 \/ 20 tiles loaded/).waitFor();await click(/^Back/);
     }
   }
   await click(/Play Tidal Twins/);await shot('tide');
   assert.equal(await p.locator('.iceGrid b').count(),2);
   for(const k of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'])await key(k);
   await wait(300);const board=await p.locator('.tideStats').innerText();
   await click(/Save & leave/);await wait(220);await key('e');
   assert.equal(await p.locator('.tideStats').innerText(),board);
   console.log('Board resumed',board);
   for(let attempt=0;attempt<4;attempt++){
     const result=await p.evaluate(async ()=>{
       const {solver}=await import('/tests/solve.mjs');
       const pick=solver(),keys=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
       for(let turn=0;turn<1500;turn++){
         const cells=document.querySelector('.iceGrid').ariaLabel.split(': ')[1].split(' ').map(Number);
         if(+document.querySelector('.tideStats b').innerText>=250)return true;
         const key=keys[pick(cells)];
         if(!key)return false;
         window.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,cancelable:true}));
         await new Promise(requestAnimationFrame);
       }
       return false;
     });
     if(result)break;
     await click('New board');
   }
   await p.getByText('Level 1 complete!',{exact:true}).waitFor();
   console.log('Victory',await p.locator('.tideStats').innerText());
   await shot('water-level-one');await click(/Keep playing/);
   await key('ArrowRight');await wait(250);await click(/Save & leave/);
   await cross(2,true);
   await p.locator('aside').getByText(/Moon base/).waitFor();
   water=false;
   await wait(300);assert.ok(Math.hypot(...(await pose()).slice(0,2))<32);
   await key('m');await p.locator('.pin2').hover();await shot('map');
   assert.match(await p.locator('#islandInfo').innerText(),/500 points/);
   if(flowerRun){
      const {playMeadow}=await import('./playMeadow.mjs');
      await playMeadow({p,wait,act,walk,cross,visit,key,click,shot,pose,enter:v=>meadow=v});
      assert.deepEqual(errors,[]);
   }else{
   await key('m');await wait(300);await walk(waterGate,2.7);await key('e');
   await click(/^Back/);await cross(2);water=true;
   await p.getByText(/WaterExpress.*0\/30/).waitFor();
   const pads=tilePads.slice(0,30);
   while(pads.length){
     const [x,z]=await pose();
     pads.sort((a,b)=>distance(a,{x,z})-distance(b,{x,z}));
     await walk(pads.shift(),.8);assert.match(await act(),/Ice tile/);
     await key('e');await wait(130);
     if(pads.length%10===0){
       await walk(origin,2.92);await key('e');await click(/Load all tiles/);
       console.log('Level 2 tiles',30-pads.length);
       if(pads.length)await click(/^Back/);
     }
   }
   await click(/Play Tidal Twins/);
   for(let attempt=0;attempt<4;attempt++){
     const result=await p.evaluate(async ()=>{
       const {solver}=await import('/tests/solve.mjs');
       const pick=solver(),keys=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
       for(let turn=0;turn<1500;turn++){
         const cells=document.querySelector('.iceGrid').ariaLabel.split(': ')[1].split(' ').map(Number);
         if(+document.querySelector('.tideStats b').innerText>=500)return true;
         const key=keys[pick(cells)];if(!key)return false;
         window.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,cancelable:true}));
         await new Promise(requestAnimationFrame);
       }
       return false;
     });
     if(result)break;
     await click('New board');
   }
   await p.getByText('Level 2 complete!',{exact:true}).waitFor();await shot('water-level-two');
   console.log('Level 2',await p.locator('.tideStats').innerText());
   await click(/Level 3 .*40 tiles/);
   await p.getByText(/WaterExpress.*0\/40/).waitFor();
   assert.deepEqual(errors,[]);console.log('WaterExpress passed through level 3 entry');
   }
 }else{
 await walk(forestBridge,2.64);await key('e');await shot('continue');await click(/^Back/);await wait(300);await cross(1);
 await p.getByText(/Whisperwood.*0\/30/).waitFor();
 await key('p');assert.equal(await p.getByRole('button',{name:/Main menu/}).count(),0);
 assert.deepEqual(errors,[]);console.log('Fresh journey passed through round 2 entry');
 }
 }
}catch(e){
 if(p){console.log((await p.locator('body').innerText()).slice(0,400),await p.locator('canvas').getAttribute('data-pose'));await p.screenshot({path:'tests/shots/problem.jpg'})}
 throw e;
}finally{await browser?.close();await server.close()}
