import {garden} from '../src/petals.ts';
import {generate} from '../src/words.ts';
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
 const g=generate(10);
 const unlocked={meadow:false,bench:seq(30),petals:{...garden(1),won:true,flowers:[]}};
 await resume({...unlocked,library:true,alphabet:seq(26),search:g,x:0,z:2.6,yaw:0});
 await p.keyboard.press('e');await click(/Resume word search/);
 await p.locator('.filterWords input').check();
 const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 for(const [width,height] of [[1024,640],[1366,768],[1920,1080]]){
   await p.setViewportSize({width,height});await wait(300);
   assert.ok(await p.evaluate(()=>{
     const grid=document.querySelector('.lettersGrid').getBoundingClientRect();
     const menu=document.querySelector('.searchLayout section').getBoundingClientRect();
     return grid.bottom<=innerHeight&&grid.right<menu.left&&menu.bottom<=innerHeight;
   }),'Layout failed '+width+'x'+height);
 }
 await p.setViewportSize({width:1280,height:720});await wait(300);
 await p.locator('.wordList button').first().click();assert.equal(await p.locator('.hinted').count(),1);
 const rect=await p.locator('.lettersGrid').boundingBox();
 const pos=i=>[rect.x+rect.width*(i%30+.5)/30,rect.y+rect.height*(Math.floor(i/30)+.5)/30];
 for(const [i,e] of g.entries.entries()){
    if(i%2===0){
      await p.mouse.move(...pos(e.start));await p.mouse.down();await p.mouse.move(...pos(e.end));await p.mouse.up();
    }else{
      await p.mouse.click(...pos(e.end));await p.mouse.click(...pos(e.start));
    }
    await p.waitForFunction(([key,i])=>JSON.parse(localStorage.getItem(key)).search.found.length===i+1,[key,i]);
    if(i%25===24)console.log(i+1,'words found');
    if(i===22)await shot('story-progress');
 }
 await p.getByText('Book complete!').waitFor();
 await shot('story-complete');
 await click(/Save and return to the moon/);await wait(450);
 const result=await read();
 assert.equal(result.library,false);assert.equal(result.alphabet.length,26);assert.equal(result.search.found.length,100);
 assert.deepEqual(errors,[]);
 console.log('Production layouts, hints, filter, all 100 words, completion and return passed');
}finally{await browser.close()}
