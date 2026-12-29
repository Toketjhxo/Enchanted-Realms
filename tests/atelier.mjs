import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import {fresh,seq,key,houses,waterStart,gardenStart,libraryStart,restore} from '../src/data.ts';
import {strict as assert} from 'node:assert';
const server=await createServer({server:{host:'127.0.0.1',port:5202,strictPort:true,watch:null,hmr:false}});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--no-proxy-server']});
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const failures=[];
  page.on('pageerror',e=>{console.log(e.message);failures.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,500));failures.push(m.text())}});
  const snap=async name=>{
    await page.waitForTimeout(name.endsWith('Guide')?2050:name==='explorer'?1150:730);
    const stats=await page.evaluate(async ()=>{
      let start=performance.now(),n=0;
      do {await new Promise(requestAnimationFrame);n++}while(performance.now()-start<550);
      return [document.querySelector('canvas').dataset.draw,Math.round(1000*n/(performance.now()-start))];
    });
    console.log(name,...stats);
    await page.screenshot({path:'tests/atelier/'+name+'.jpg',quality:92});
  };
  const moon={...fresh(),introductions:Array(5).fill(true),met:[true,true,true,true]};
  const forest={...moon,installed:seq(25),side:true,x:-14,z:7.6,yaw:-1.05};
  const sea={...forest,side:false,loaded:seq(20),round:{won:true},charged:seq(20).map(i=>10+i),fitted:seq(10),water:true,...waterStart};
  const garden={...sea,water:false,slotted:seq(20),tideWon:true,arch:seq(40),meadow:true,...gardenStart};
  const story={...garden,meadow:false,library:true,bench:seq(30),petals:{won:true,level:1,flowers:[],current:1,next:2,offset:0},...libraryStart};
  const zones={moon,forest,sea,garden,story};
  const url='http://127.0.0.1:5202/?survey';
  const click=name=>page.getByRole('button',{name}).first().click();
  const only=process.argv.slice(2);
  const wants=k=>!only.length||only.includes(k);
  await page.goto(url);
  await page.waitForSelector('canvas[data-draw]',{timeout:15000});
  if(wants('rigs')){
    const tested=await page.evaluate(async avatar=>{
      const {explorer,guideFor}=await import('/src/characters/index.ts');
      const rigs=[0,1,2,3,4].map(guideFor);
      for(const gender of [0,1])for(const hair of [0,1,2]){
        rigs.push(explorer({...avatar,gender,hair,face:hair}));
      }
      return rigs.map(rig=>{
        const {root}=rig,head=root.getObjectByName('Head'),neck=head?.parent;
        if(neck?.name!=='Neck'||!neck.getObjectByName('Throat'))throw Error(root.name+' is missing its neck');
        const snapshot=()=>{
          root.updateMatrixWorld(true);
          const positions=[];
          root.traverse(o=>positions.push(...o.matrixWorld.elements));
          if(!positions.every(Number.isFinite))throw Error(root.name+' has an invalid transform');
          return positions;
        };
        const rest=snapshot(),joint=head.matrix.clone(),anchor=neck.matrix.clone();
        let moving=false;
        for(let i=0;i<100;i++){
          rig.update(1/30,true,i<56,i>=56);
          const pose=snapshot();
          if(!joint.equals(head.matrix)||!anchor.equals(neck.matrix))throw Error(root.name+' moved its head off the shoulders');
          if(i<56&&pose.some((v,j)=>v!==rest[j]))moving=true;
        }
        if(!moving)throw Error(root.name+' did not animate');
        rig.update(1/30,false,true,true);
        if(snapshot().some((v,j)=>v!==rest[j]))throw Error(root.name+' did not return to rest');
        rig.dispose();
        if(root.children.length)throw Error(root.name+' did not unload');
        return root.name;
      });
    },moon.avatar);
    console.log('Walking, greeting, head attachment, motion off and cleanup passed for',tested.length,'variants');
  }
  if(wants('title'))await snap('title');
  if(wants('explorer')){await click(/New game/);await snap('explorer')}
  for(const [i,[name,s]] of Object.entries(zones).entries()){
    for(const mode of ['','House','Guide','Pond']){
      const id=name+mode;
      if(!wants(id)||i===4&&mode&&mode!=='Guide'||mode==='Pond'&&i<1)continue;
      const save=i===4&&mode==='Guide'?{...s,x:5,z:7.95,yaw:0,storyY:0}:
        mode==='Pond'?{...s,x:i===1?-19:i===2?21:19,z:i===2?-12:-5,yaw:i===2?-.98:0}:mode?{...s,x:houses[i].x,z:houses[i].z+(mode==='Guide'?(i===2?4.7:3.75):10),yaw:0}:s;
      restore(JSON.stringify(save));
      await page.evaluate(([k,s])=>window.addEventListener('pagehide',()=>localStorage.setItem(k,JSON.stringify(s))),[key,save]);
      await page.reload();
      await click(s.round?/Resume/:/Continue/);
      if(mode==='Guide'){
        await page.keyboard.press('e');
        await page.getByRole('heading',{name:['Lotje','Foxy','Walter','Pippa','Merlin'][i]}).waitFor({timeout:9000});
      }
      if(mode==='House'){
        await page.evaluate(()=>document.dispatchEvent(new MouseEvent('mousemove',{movementY:-84})));
      }
      await snap(id);
    }
  }
  assert.deepEqual(failures,[]);
}finally{await browser.close();await server.close()}
