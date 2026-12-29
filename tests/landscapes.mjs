import assert from 'node:assert/strict';
import {islands,fresh,seq,key as saveKey} from '../src/data.ts';
const unlocked=()=>({...fresh(),installed:seq(25),loaded:seq(20),round:{won:true,over:true},charged:seq(20).map(i=>10+i),fitted:seq(10),slotted:seq(20),tideWon:true,arch:seq(40),bench:seq(30),petals:{won:true,flowers:[],current:0,next:0,level:1,offset:0}});
import { chromium } from 'playwright-core';
import { roundGround,moonSteps,lunarShell } from '../src/terrain.ts';
import { existsSync, mkdirSync } from 'node:fs';
import {createServer} from 'vite';

mkdirSync('tests/shots',{recursive:true});
for(const [radius,steps] of [[32.7,moonSteps],[32.7,144],[17.521,100]]){
 const mesh=roundGround(radius,steps);
 const pos=mesh.attributes.position;
 const faces=mesh.index.array;
 const rim=new Set();
 const key=(x,z)=>Math.round(x*1000)+','+Math.round(z*1000);
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z);
   assert.ok(r<=radius+.00001);
   if(Math.abs(r-radius)<.00001)rim.add(key(x,z));
 }
 assert.equal(rim.size,4*steps);
 for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2];
   const area=(pos.getZ(b)-pos.getZ(a))*(pos.getX(c)-pos.getX(a))
     -(pos.getX(b)-pos.getX(a))*(pos.getZ(c)-pos.getZ(a));
   assert.ok(area>0,'Folded or collapsed terrain triangle');
 }
 if(steps===moonSteps){
   const shell=lunarShell(radius).geometry.attributes.position;
   for(let j=0;j<4*steps;j++){
     assert.ok(Math.abs(shell.getY(j))<.00001);
     assert.ok(rim.has(key(shell.getX(j),shell.getZ(j))),'Gap at lunar rim');
   }
 }
}


const executablePath =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
  ].find(existsSync);
const server=await createServer({plugins:[{name:'inspect-islands',enforce:'pre',transform(code,id){
 if(id.endsWith('/world.ts'))return code.replace("camera.lookAt(look);", `camera.lookAt(look);
 const survey=(window as any).survey;
 if(survey){
   const land=shorelines[survey.i];
   camera.position.copy(land.localToWorld(new T.Vector3(...survey.eye)));
   camera.lookAt(land.localToWorld(new T.Vector3(...survey.focus)));
   camera.fov=survey.fov;camera.updateProjectionMatrix();hands.visible=false;
   canvas.dataset.seen=survey.id;
 }`)
}}],server:{host:'127.0.0.1',port:5195,strictPort:true,watch:null,hmr:false}});
await server.listen();
let browser,p;
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 p=await browser.newPage({viewport:{width:516,height:336}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(30000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(([k,v])=>{
   const state=location.hash==='#geode'?{...v,outer:10,x:0,z:-15.3}:v;
   localStorage.setItem(k,JSON.stringify(state));
 },[saveKey,{...unlocked(),x:0,z:7}]);
 await p.goto('http://127.0.0.1:5195/?survey');
 await p.waitForSelector('canvas[data-pose]');
 await p.getByRole('button',{name:/Resume/}).first().click();
 await p.addStyleTag({content:'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}'});
 async function view(i,id,eye,focus,fov=46){
   await p.evaluate(s=>window.survey=s,{i,id,eye,focus,fov});
   await p.waitForSelector('canvas[data-seen="'+id+'"]');
   await p.screenshot({path:'tests/shots/'+id+'.jpg',quality:92});
 }
 for(const {i,radius:r} of islands){
   await view(i,'top'+i,[r*.9,r*.98,r*2.15],[0,2,0]);
   await view(i,'side'+i,[r*1.35,-r*.91,r*2.31],[0,-r*.34,0]);
 }
 await view(0,'lunar',[0,-117,2],[0,-18,0],50);
 await view(2,'tide-rear',[5.3,2.56,-4.8],[0,2.15,0],40);
 // Load an old save inside the northern geode, then walk into it and back.
 await p.evaluate(()=>{location.hash='geode'});
 await p.reload();
 await p.waitForSelector('canvas[data-pose]');
 await p.getByRole('button',{name:/Resume/}).first().click();
 await p.waitForSelector('canvas[data-view="hands"]');
 const pose=()=>p.locator('canvas').evaluate(c=>JSON.parse(c.dataset.pose));
 const [x,z]=await pose();
 assert.ok(Math.hypot(x,z)<=17 && Math.hypot(x,z+15.3)>=1.56,'Save inside a geode');
 await p.keyboard.down('w');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]<-13.72);
 await p.keyboard.up('w');
 assert.ok((await pose())[1]>=-13.741,'Clipped through a geode');
 await p.keyboard.down('s');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose)[1]>-12);
 await p.keyboard.up('s');
 assert.deepEqual(errors,[]);
 console.log('Terrain winding, Moon seam, 26 views and Prism Vale save recovery and collisions passed');
}finally{await browser?.close();await server.close()}
