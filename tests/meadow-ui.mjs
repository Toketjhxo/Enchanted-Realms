import {garden} from '../src/petals.ts';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {fresh,seq,key,restore,gardenStart,bookGate,flowerGate} from '../src/data.ts';
import {begin} from '../src/rules.ts';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--no-proxy-server']});
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 p.setDefaultTimeout(7500);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const click=name=>p.getByRole('button',{name}).first().click(), wait=n=>p.waitForTimeout(n);
 const shot=async n=>{await wait(800);await p.screenshot({path:'tests/shots/'+n+'.jpg',quality:90})};
 const s={...fresh(),introductions:Array(5).fill(true),installed:seq(25),loaded:seq(20),side:true,charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),met:[true,true,true,false]};
 s.round={...begin(s),over:true,won:true};s.side=false;s.meadow=true;
 const resume=async opts=>{
   const saved=restore(JSON.stringify({...s,...opts}));
   await p.evaluate(([key,s])=>window.addEventListener('pagehide',()=>localStorage.setItem(key,JSON.stringify(s))),[key,saved]);
   await p.reload();await click(/^Resume$/);await wait(500);
 };
 await p.goto('http://127.0.0.1:4173/');
 const press=k=>p.keyboard.press(k);
 const book={...bookGate,meadow:false};
 await resume({meadow:false,x:0,z:3.25,arch:[]});
 await press('m');await p.locator('.pin3').hover();await shot('atlas');
 await p.locator('.pin4').hover();await shot('book-locked');
 assert.match(await p.locator('#islandInfo').innerText(),/Petal Pop level 1/);
 await resume(book);await press('e');await p.getByText(/Bridge locked|Bridge closed/).waitFor();
 const petals={...garden(1),current:0,flowers:[{row:0,col:4,color:0},{row:0,col:5,color:0}]};
 await resume({x:0,z:2.6,yaw:0,bench:seq(30),petals});
 await press('e');await click(/Play Petal Pop/);await press('Space');
 await p.getByText(/STORYBOOK bridge unlocked!/).waitFor();
 const won=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).petals,key);
 await resume({...book,bench:seq(30),petals:won});
 await press('e');await p.getByText('Bridge unlocked').waitFor();await shot('storybook');
 await resume({...book,x:0,z:3.25,bench:seq(30),petals:garden(2)});
 await press('m');await p.locator('.pin4').hover();await shot('book-unlocked');
 assert.match(await p.locator('#islandInfo').innerText(),/Unlocked/i);
 console.log('Atlas and Storybook passed before and after the first Petal Pop victory, including level 2');
 await resume({meadow:false,...flowerGate,arch:[],tideWon:false});
 await p.keyboard.press('e');await p.getByText('Bridge locked').waitFor();
 await p.getByText(/Complete level 1 in WaterExpress/).waitFor();
 await resume({meadow:false,...flowerGate});await p.keyboard.press('e');await shot('flower-portal-review');
 await resume(gardenStart);await shot('field-review');
 await resume({x:-12,z:-.5,yaw:0});
 await p.evaluate(()=>document.dispatchEvent(new MouseEvent('mousemove',{movementY:-84})));await shot('hut-review');
 await resume({x:0,z:2.6,yaw:0,bench:seq(30)});await p.keyboard.press('e');await shot('table-review');
 await click(/Play Petal Pop/);await shot('pop-review');
 await p.keyboard.press('ArrowLeft');await p.keyboard.press('Space');await wait(580);
 const state=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).petals,key);
 const g=await state();assert.equal(g.shots,1);
 await p.reload();await click(/^Resume$/);await wait(400);await p.keyboard.press('e');await click(/Resume Petal Pop/);
 assert.deepEqual(await state(),g);
 await p.keyboard.press('c');assert.equal((await state()).current,g.next);
 await p.locator('.petalBoard>svg').click({position:{x:12,y:300}});await wait(620);
 assert.equal((await state()).shots,2);
 for(const [width,height] of [[1366,768],[1024,640],[1920,1080]]){
   await p.setViewportSize({width,height});await wait(300);
   assert.ok(await p.evaluate(()=>{
     const board=document.querySelector('.petalBoard').getBoundingClientRect();
     const menu=document.querySelector('.petalLayout section').getBoundingClientRect();
     return board.bottom<innerHeight&&board.right<menu.left&&menu.bottom<=innerHeight;
   }));
 }
 assert.deepEqual(errors,[]);console.log('Production UI and shooter reload passed');
}finally{await browser.close()}
